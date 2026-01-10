"use client"

import { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Upload, Coins, Info, CheckCircle2, Loader2, ArrowRight, Zap, AlertCircle, X, Image as ImageIcon, Shield } from "lucide-react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import { createInfluenceToken } from "@/lib/web3/tokenFactory"
import { deployAMMViaFactory, getAMMForToken } from "@/lib/web3/ammService"
import { checkLocalZKPStatus, formatZKPId, ZKPStatus } from "@/lib/web3/zkpService"
import { useWallet } from "@/lib/wallet-context"
import Image from "next/image"
import Link from "next/link"

const categories = ["Creator", "Influencer", "Brand", "Community"]

const steps = [
  { id: 1, title: "Token Details", description: "Basic information" },
  { id: 2, title: "Economics", description: "Supply & pricing" },
  { id: 3, title: "Review", description: "Confirm & deploy" },
]

export default function CreateTokenPage() {
  const { isConnected, walletAddress, formatWalletAddress } = useWallet()
  const [currentStep, setCurrentStep] = useState(1)
  const [deploying, setDeploying] = useState(false)
  const [deployingAMM, setDeployingAMM] = useState(false)
  const [deployed, setDeployed] = useState(false)
  const [ammDeployed, setAmmDeployed] = useState(false)
  const [tokenAddress, setTokenAddress] = useState("")
  const [ammAddress, setAmmAddress] = useState("")
  const [deploymentStatus, setDeploymentStatus] = useState("")
  const [logoPreview, setLogoPreview] = useState<string | null>(null)
  const [dragActive, setDragActive] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  // ZKP verification state
  const [zkpStatus, setZkpStatus] = useState<ZKPStatus | null>(null)
  const [checkingZkp, setCheckingZkp] = useState(true)
  
  const [formData, setFormData] = useState({
    name: "",
    symbol: "",
    description: "",
    category: "",
    logo: null as File | null,
    totalSupply: "10000000",
    initialPrice: "0.00001", // Default: 0.00001 ETH per token
    liquidityPercent: "50",
  })

  // Check ZKP verification status on mount and wallet change
  useEffect(() => {
    if (walletAddress) {
      setCheckingZkp(true)
      const status = checkLocalZKPStatus(walletAddress)
      setZkpStatus(status)
      setCheckingZkp(false)
    } else {
      setZkpStatus(null)
      setCheckingZkp(false)
    }
  }, [walletAddress])

  const handleFileChange = (file: File | null) => {
    if (file) {
      // Validate file type
      if (!file.type.startsWith("image/")) {
        alert("Please upload an image file (PNG, JPG, etc.)")
        return
      }
      // Validate file size (2MB max)
      if (file.size > 2 * 1024 * 1024) {
        alert("File size must be less than 2MB")
        return
      }
      setFormData({ ...formData, logo: file })
      // Create preview URL
      const reader = new FileReader()
      reader.onloadend = () => {
        setLogoPreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0])
    }
  }

  const removeLogo = () => {
    setFormData({ ...formData, logo: null })
    setLogoPreview(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const handleDeploy = async () => {
    setDeploying(true)
    setDeploymentStatus("Creating token contract...")
    
    try {
      const metadata = JSON.stringify({
        name: formData.name,
        symbol: formData.symbol,
        description: formData.description,
        category: formData.category,
      })

      // Step 1: Deploy the token
      const result = await createInfluenceToken({
        name: formData.name,
        symbol: formData.symbol,
        supply: formData.totalSupply,
        metadata,
      })

      console.log("Deployed Token:", result.tokenAddress)
      setTokenAddress(result.tokenAddress)
      setDeployed(true)
      
      // Step 2: Deploy AMM for the token
      setDeployingAMM(true)
      setDeploymentStatus("Deploying AMM for trading...")
      
      // Bonding curve settings:
      // - Base price: 0.00001 ETH (starting price)
      // - Max price target: 0.001 ETH (100x growth potential)
      // - k (slope): Calculated so price reaches max when ~50% of supply is sold
      // Formula: maxPrice = basePrice + k * tokensInCirculation
      // k = (maxPrice - basePrice) / expectedTokensSold
      
      const basePrice = formData.initialPrice || "0.00001"
      const totalSupply = Number(formData.totalSupply) || 10000000
      const maxPrice = 0.001 // Max price cap: 0.001 ETH
      const basePriceNum = Number(basePrice)
      
      // Calculate k so that when 50% of liquidity is bought, price approaches maxPrice
      // k = (maxPrice - basePrice) / (liquidityTokens * 0.5)
      const liquidityPercent = parseInt(formData.liquidityPercent) || 50
      const liquidityTokens = totalSupply * (liquidityPercent / 100)
      const expectedSales = liquidityTokens * 0.5 // Price hits ~max when 50% of liquidity sold
      const k = ((maxPrice - basePriceNum) / expectedSales).toFixed(15)
      
      console.log("Deploying AMM with:")
      console.log("Base Price:", basePrice, "ETH")
      console.log("Max Price Target:", maxPrice, "ETH")
      console.log("K (slope):", k)
      console.log("Liquidity %:", liquidityPercent)
      
      const ammResult = await deployAMMViaFactory(
        result.tokenAddress,
        basePrice,
        k,
        liquidityPercent
      )
      
      if (ammResult.success && ammResult.ammAddress) {
        console.log("AMM Deployed:", ammResult.ammAddress)
        setAmmAddress(ammResult.ammAddress)
        setAmmDeployed(true)
        setDeploymentStatus("Token and AMM deployed successfully!")
      } else {
        console.warn("AMM deployment failed:", ammResult.error)
        setDeploymentStatus(`Token deployed! AMM deployment failed: ${ammResult.error}`)
      }
      
    } catch (err: any) {
      console.error(err)
      alert("Deployment failed: " + (err.message || err))
      setDeploymentStatus("")
    }

    setDeploying(false)
    setDeployingAMM(false)
  }

  const gasEstimate = "0.0045 ETH (~$12.50)"

  // Loading state while checking ZKP
  if (checkingZkp) {
    return (
      <DashboardLayout>
        <div className="max-w-3xl mx-auto flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <Loader2 className="w-10 h-10 animate-spin mx-auto mb-4 text-primary" />
            <p className="text-muted-foreground">Checking verification status...</p>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  // Not connected state
  if (!isConnected) {
    return (
      <DashboardLayout>
        <div className="max-w-3xl mx-auto">
          <Card className="p-8 glass gradient-border text-center">
            <AlertCircle className="w-16 h-16 mx-auto mb-4 text-amber-500" />
            <h2 className="font-heading text-2xl font-bold mb-2">Wallet Not Connected</h2>
            <p className="text-muted-foreground mb-6">
              Please connect your wallet to create tokens.
            </p>
            <Link href="/connect">
              <Button className="bg-gradient-to-r from-primary to-accent glow-primary">
                Connect Wallet
              </Button>
            </Link>
          </Card>
        </div>
      </DashboardLayout>
    )
  }

  // ZKP verification required state
  if (!zkpStatus?.isVerified) {
    return (
      <DashboardLayout>
        <div className="max-w-3xl mx-auto">
          <Card className="p-8 glass gradient-border">
            <div className="text-center">
              <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-amber-500/20 flex items-center justify-center">
                <Shield className="w-10 h-10 text-amber-500" />
              </div>
              <h2 className="font-heading text-2xl font-bold mb-2">ZKP Verification Required</h2>
              <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                To create tokens on InfluenceX, you need to verify your identity using Zero-Knowledge Proof. 
                This ensures platform security without revealing your personal data.
              </p>

              <div className="p-4 rounded-lg bg-muted/30 mb-6 max-w-sm mx-auto">
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-muted-foreground">Connected Wallet:</span>
                  <span className="font-mono">{formatWalletAddress(walletAddress)}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">ZKP Status:</span>
                  <span className="text-amber-500">Not Verified</span>
                </div>
              </div>

              <div className="space-y-3 max-w-sm mx-auto">
                <Link href="/zkp-verify?returnTo=/create" className="block">
                  <Button className="w-full bg-gradient-to-r from-primary to-accent glow-primary">
                    <Shield className="w-4 h-4 mr-2" />
                    Verify Identity with ZKP
                  </Button>
                </Link>
                <p className="text-xs text-muted-foreground">
                  Verification takes less than 30 seconds and only needs to be done once.
                </p>
              </div>
            </div>
          </Card>

          {/* Benefits of ZKP */}
          <div className="mt-8 grid sm:grid-cols-3 gap-4">
            <Card className="p-4 glass">
              <Shield className="w-8 h-8 text-primary mb-2" />
              <h3 className="font-semibold mb-1">Privacy First</h3>
              <p className="text-sm text-muted-foreground">Your personal data never leaves your device</p>
            </Card>
            <Card className="p-4 glass">
              <CheckCircle2 className="w-8 h-8 text-secondary mb-2" />
              <h3 className="font-semibold mb-1">One-Time Setup</h3>
              <p className="text-sm text-muted-foreground">Verify once, create unlimited tokens</p>
            </Card>
            <Card className="p-4 glass">
              <Zap className="w-8 h-8 text-accent mb-2" />
              <h3 className="font-semibold mb-1">Instant Verification</h3>
              <p className="text-sm text-muted-foreground">Cryptographic proof in seconds</p>
            </Card>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="font-heading text-3xl font-bold mb-2">Create Your Token</h1>
          <p className="text-muted-foreground">Launch your influence token on the InfluenceX platform</p>
          {/* ZKP Verified Badge */}
          <div className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary/20 text-secondary text-sm">
            <Shield className="w-4 h-4" />
            <span>ZKP Verified: {formatZKPId(zkpStatus.zkpId || "")}</span>
          </div>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center justify-between">
          {steps.map((step, i) => (
            <div key={step.id} className="flex items-center">
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all",
                    currentStep >= step.id ? "bg-primary text-white glow-primary" : "bg-muted text-muted-foreground",
                  )}
                >
                  {currentStep > step.id ? <CheckCircle2 className="w-5 h-5" /> : step.id}
                </div>
                <div className="hidden sm:block">
                  <p
                    className={cn("font-medium", currentStep >= step.id ? "text-foreground" : "text-muted-foreground")}
                  >
                    {step.title}
                  </p>
                  <p className="text-xs text-muted-foreground">{step.description}</p>
                </div>
              </div>
              {i < steps.length - 1 && (
                <div className={cn("w-12 sm:w-24 h-0.5 mx-4", currentStep > step.id ? "bg-primary" : "bg-muted")} />
              )}
            </div>
          ))}
        </div>

        {/* Form */}
        <Card className="p-8 glass gradient-border">
          <AnimatePresence mode="wait">
            {currentStep === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="space-y-2">
                  <Label htmlFor="name">Token Name</Label>
                  <Input
                    id="name"
                    placeholder="e.g., Alex Token"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="bg-muted/30 border-border"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="symbol">Token Symbol</Label>
                  <Input
                    id="symbol"
                    placeholder="e.g., ALEX"
                    value={formData.symbol}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        symbol: e.target.value.toUpperCase(),
                      })
                    }
                    className="bg-muted/30 border-border"
                    maxLength={6}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Tell people about your token..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="bg-muted/30 border-border min-h-24"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select
                    value={formData.category}
                    onValueChange={(value) => setFormData({ ...formData, category: value })}
                  >
                    <SelectTrigger className="bg-muted/30 border-border">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent className="glass-strong border-border">
                      {categories.map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Token Logo</Label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/jpg,image/webp"
                    onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
                    className="hidden"
                    id="logo-upload"
                  />
                  {logoPreview ? (
                    <div className="relative border-2 border-primary/50 rounded-lg p-4 flex items-center gap-4">
                      <div className="relative w-20 h-20 rounded-lg overflow-hidden bg-muted">
                        <Image
                          src={logoPreview}
                          alt="Token logo preview"
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-sm">{formData.logo?.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {formData.logo && (formData.logo.size / 1024).toFixed(1)} KB
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={removeLogo}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <X className="w-5 h-5" />
                      </Button>
                    </div>
                  ) : (
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      onDragEnter={handleDrag}
                      onDragLeave={handleDrag}
                      onDragOver={handleDrag}
                      onDrop={handleDrop}
                      className={cn(
                        "border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer",
                        dragActive
                          ? "border-primary bg-primary/10"
                          : "border-border hover:border-primary/50"
                      )}
                    >
                      <Upload className={cn("w-10 h-10 mx-auto mb-3", dragActive ? "text-primary" : "text-muted-foreground")} />
                      <p className="text-sm text-muted-foreground">
                        {dragActive ? "Drop your image here" : "Drag & drop or click to upload"}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">PNG, JPG up to 2MB (will be stored on IPFS)</p>
                    </div>
                  )}
                </div>

                <Button
                  onClick={() => setCurrentStep(2)}
                  className="w-full bg-gradient-to-r from-primary to-accent glow-primary"
                  disabled={!formData.name || !formData.symbol}
                >
                  Continue
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </motion.div>
            )}

            {currentStep === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="space-y-2">
                  <Label htmlFor="supply">Total Supply</Label>
                  <Input
                    id="supply"
                    type="number"
                    value={formData.totalSupply}
                    onChange={(e) => setFormData({ ...formData, totalSupply: e.target.value })}
                    className="bg-muted/30 border-border font-mono"
                  />
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <Info className="w-3 h-3" />
                    This is the maximum number of tokens that can ever exist
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="price">Initial Price (ETH)</Label>
                  <Input
                    id="price"
                    type="number"
                    step="0.00001"
                    min="0.000001"
                    max="0.001"
                    value={formData.initialPrice}
                    onChange={(e) => setFormData({ ...formData, initialPrice: e.target.value })}
                    className="bg-muted/30 border-border font-mono"
                    placeholder="0.00001"
                  />
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <Info className="w-3 h-3" />
                    Starting price: 0.00001 ETH → Max: 0.001 ETH (100x growth via bonding curve)
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="liquidity">AMM Liquidity (%)</Label>
                  <Input
                    id="liquidity"
                    type="number"
                    min="10"
                    max="90"
                    value={formData.liquidityPercent}
                    onChange={(e) => setFormData({ ...formData, liquidityPercent: e.target.value })}
                    className="bg-muted/30 border-border font-mono"
                  />
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <Info className="w-3 h-3" />
                    Percentage of tokens to deposit in AMM for trading (recommended: 50%)
                  </p>
                </div>

                <Card className="p-4 bg-muted/30 border-border">
                  <h4 className="font-semibold mb-3">Bonding Curve Preview</h4>
                  <div className="h-32 bg-gradient-to-t from-primary/20 to-transparent rounded-lg flex items-end justify-center">
                    <div className="w-full h-full relative">
                      <svg viewBox="0 0 100 50" className="w-full h-full" preserveAspectRatio="none">
                        <path d="M 0 50 Q 25 45 50 30 T 100 5" fill="none" stroke="#6c5ce7" strokeWidth="2" />
                      </svg>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2 text-center">
                    Price increases as more tokens are purchased
                  </p>
                </Card>

                <div className="flex gap-3">
                  <Button variant="outline" onClick={() => setCurrentStep(1)} className="flex-1 neon-border">
                    Back
                  </Button>
                  <Button
                    onClick={() => setCurrentStep(3)}
                    className="flex-1 bg-gradient-to-r from-primary to-accent glow-primary"
                  >
                    Continue
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </motion.div>
            )}

            {currentStep === 3 && !deployed && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="text-center mb-6">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center glow-primary">
                    <Coins className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="font-heading text-xl font-semibold">Review Your Token</h3>
                </div>

                <Card className="p-4 bg-muted/30 border-border space-y-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Name</span>
                    <span className="font-semibold">{formData.name || "My Token"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Symbol</span>
                    <span className="font-mono">{formData.symbol || "TOKEN"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Category</span>
                    <span>{formData.category || "Creator"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Total Supply</span>
                    <span className="font-mono">{Number.parseInt(formData.totalSupply).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Initial Price</span>
                    <span className="font-mono">{formData.initialPrice} ETH</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">AMM Liquidity</span>
                    <span className="font-mono">{formData.liquidityPercent}%</span>
                  </div>
                </Card>

                <Card className="p-4 bg-primary/10 border-primary/30">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Zap className="w-5 h-5 text-primary" />
                      <span>Estimated Gas Fee</span>
                    </div>
                    <span className="font-mono">{gasEstimate}</span>
                  </div>
                </Card>

                <div className="flex items-start gap-2 p-4 rounded-lg bg-chart-5/10 border border-chart-5/30">
                  <AlertCircle className="w-5 h-5 text-chart-5 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-chart-5">
                    Once deployed, token parameters cannot be changed. Please review carefully before proceeding.
                  </p>
                </div>

                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    onClick={() => setCurrentStep(2)}
                    className="flex-1 neon-border"
                    disabled={deploying || deployingAMM}
                  >
                    Back
                  </Button>
                  <Button
                    onClick={handleDeploy}
                    disabled={deploying || deployingAMM}
                    className="flex-1 bg-gradient-to-r from-primary to-accent glow-primary"
                  >
                    {deploying || deployingAMM ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        {deployingAMM ? "Deploying AMM..." : "Deploying Token..."}
                      </>
                    ) : (
                      <>
                        Deploy Token & AMM
                        <Zap className="w-4 h-4 ml-2" />
                      </>
                    )}
                  </Button>
                </div>

                {(deploying || deployingAMM) && (
                  <div className="space-y-2">
                    <Progress value={deployingAMM ? 80 : 40} className="h-2" />
                    <p className="text-sm text-center text-muted-foreground">
                      {deploymentStatus || "Deploying to blockchain..."}
                    </p>
                  </div>
                )}
              </motion.div>
            )}

            {deployed && (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-8"
              >
                <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-secondary/20 flex items-center justify-center glow-secondary">
                  <CheckCircle2 className="w-10 h-10 text-secondary" />
                </div>
                <h2 className="font-heading text-2xl font-bold mb-2">
                  {ammDeployed ? "Token & AMM Deployed!" : "Token Deployed!"}
                </h2>
                <p className="text-muted-foreground mb-6">
                  {ammDeployed 
                    ? "Your token is live and ready for trading"
                    : "Your token is now live on the blockchain"}
                </p>

                <Card className="p-4 bg-muted/30 border-border mb-4">
                  <p className="text-sm text-muted-foreground mb-2">Token Contract Address</p>
                  <p className="font-mono text-sm break-all">{tokenAddress}</p>
                </Card>

                {ammDeployed && ammAddress && (
                  <Card className="p-4 bg-muted/30 border-border mb-6">
                    <p className="text-sm text-muted-foreground mb-2">AMM Contract Address</p>
                    <p className="font-mono text-sm break-all">{ammAddress}</p>
                    <p className="text-xs text-secondary mt-2">
                      ✓ Trading is now enabled for this token
                    </p>
                  </Card>
                )}

                {!ammDeployed && deploymentStatus && (
                  <Card className="p-4 bg-yellow-500/10 border-yellow-500/30 mb-6">
                    <p className="text-sm text-yellow-500">{deploymentStatus}</p>
                  </Card>
                )}

                <div className="flex gap-3">
                  <a 
                    href={`https://sepolia.etherscan.io/address/${tokenAddress}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1"
                  >
                    <Button variant="outline" className="w-full neon-border bg-transparent">
                      View on Explorer
                    </Button>
                  </a>
                  <a href={`/token/${tokenAddress}`} className="flex-1">
                    <Button className="w-full bg-gradient-to-r from-primary to-accent glow-primary">
                      Go to Token Page
                    </Button>
                  </a>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </Card>
      </div>
    </DashboardLayout>
  )
}
