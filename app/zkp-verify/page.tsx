"use client"

import { useState, useEffect, useCallback, Suspense } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useRouter, useSearchParams } from "next/navigation"
import { Shield, Zap, CheckCircle2, Loader2, ArrowRight, Fingerprint, Lock, Key, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { useWallet } from "@/lib/wallet-context"
import { 
  completeZKPVerification, 
  checkLocalZKPStatus, 
  formatZKPId,
  ZKPStatus 
} from "@/lib/web3/zkpService"
import Link from "next/link"

const steps = [
  {
    id: 1,
    title: "Generate ZKP Proof",
    description: "Creating cryptographic proof of your identity",
    icon: Fingerprint,
    duration: 2000,
  },
  {
    id: 2,
    title: "Verify Proof",
    description: "Validating proof without revealing personal data",
    icon: Shield,
    duration: 1500,
  },
  {
    id: 3,
    title: "Link Wallet to ZKP ID",
    description: "Connecting your wallet to your zero-knowledge identity",
    icon: Key,
    duration: 1000,
  },
]

// Main page wrapper with Suspense
export default function ZKPVerifyPage() {
  return (
    <Suspense fallback={<ZKPLoadingFallback />}>
      <ZKPVerifyContent />
    </Suspense>
  )
}

// Loading fallback component
function ZKPLoadingFallback() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 flex items-center justify-center">
      <div className="text-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-4" />
        <p className="text-muted-foreground">Loading verification...</p>
      </div>
    </div>
  )
}

// Content component that uses useSearchParams
function ZKPVerifyContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { isConnected, walletAddress, formatWalletAddress } = useWallet()
  
  const [currentStep, setCurrentStep] = useState(-1) // -1 = not started
  const [progress, setProgress] = useState(0)
  const [completed, setCompleted] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [zkpId, setZkpId] = useState<string | null>(null)
  const [alreadyVerified, setAlreadyVerified] = useState(false)
  const [existingStatus, setExistingStatus] = useState<ZKPStatus | null>(null)
  
  const returnTo = searchParams.get("returnTo") || "/create"

  // Check if already verified
  useEffect(() => {
    if (walletAddress) {
      const status = checkLocalZKPStatus(walletAddress)
      if (status.isVerified) {
        setAlreadyVerified(true)
        setExistingStatus(status)
        setZkpId(status.zkpId)
      }
    }
  }, [walletAddress])

  // Start verification process
  const startVerification = useCallback(async () => {
    if (!walletAddress) return
    
    setError(null)
    setCurrentStep(0)
    setProgress(0)
    
    try {
      // Animate through steps while actual verification happens
      const verificationPromise = completeZKPVerification(walletAddress)
      
      // Step 1: Generate proof
      for (let i = 0; i <= 100; i += 2) {
        await new Promise(r => setTimeout(r, 40))
        setProgress(i)
      }
      setCurrentStep(1)
      setProgress(0)
      
      // Step 2: Verify proof
      for (let i = 0; i <= 100; i += 3) {
        await new Promise(r => setTimeout(r, 30))
        setProgress(i)
      }
      setCurrentStep(2)
      setProgress(0)
      
      // Step 3: Link wallet
      for (let i = 0; i <= 100; i += 4) {
        await new Promise(r => setTimeout(r, 25))
        setProgress(i)
      }
      
      // Wait for actual verification to complete
      const result = await verificationPromise
      
      if (result.success && result.zkpId) {
        setZkpId(result.zkpId)
        setCompleted(true)
      } else {
        setError(result.error || "Verification failed")
        setCurrentStep(-1)
      }
    } catch (err: any) {
      setError(err.message || "An error occurred")
      setCurrentStep(-1)
    }
  }, [walletAddress])

  // Not connected state
  if (!isConnected) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden">
        <BackgroundEffects />
        <div className="w-full max-w-lg relative">
          <Header />
          <Card className="p-8 glass gradient-border text-center">
            <AlertCircle className="w-16 h-16 mx-auto mb-4 text-amber-500" />
            <h2 className="font-heading text-xl font-bold mb-2">Wallet Not Connected</h2>
            <p className="text-muted-foreground mb-6">
              Please connect your wallet to verify your identity with ZKP.
            </p>
            <Link href="/connect">
              <Button className="bg-gradient-to-r from-primary to-accent glow-primary">
                Connect Wallet
              </Button>
            </Link>
          </Card>
        </div>
      </div>
    )
  }

  // Already verified state
  if (alreadyVerified && existingStatus && !completed) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden">
        <BackgroundEffects />
        <div className="w-full max-w-lg relative">
          <Header />
          <Card className="p-8 glass gradient-border">
            <div className="text-center">
              <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-secondary/20 flex items-center justify-center glow-secondary">
                <CheckCircle2 className="w-10 h-10 text-secondary" />
              </div>
              <h2 className="font-heading text-2xl font-bold mb-2">Already Verified!</h2>
              <p className="text-muted-foreground mb-6">
                Your wallet is already ZKP verified.
              </p>

              <div className="p-4 rounded-lg bg-muted/30 mb-6 text-left space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Wallet:</span>
                  <span className="font-mono">{formatWalletAddress(walletAddress)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">ZKP ID:</span>
                  <span className="font-mono text-xs">{formatZKPId(existingStatus.zkpId || "")}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Verified:</span>
                  <span className="text-secondary">✓ Active</span>
                </div>
              </div>

              <div className="space-y-3">
                <Button
                  onClick={() => router.push(returnTo)}
                  className="w-full bg-gradient-to-r from-primary to-accent glow-primary"
                >
                  Continue to {returnTo === "/create" ? "Create Token" : "Dashboard"}
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
                <Button
                  onClick={() => {
                    setAlreadyVerified(false)
                    setExistingStatus(null)
                  }}
                  variant="ghost"
                  className="w-full text-muted-foreground"
                >
                  Re-verify Identity
                </Button>
              </div>
            </div>
          </Card>
          <SecurityNote />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden">
      <BackgroundEffects />

      <div className="w-full max-w-lg relative">
        <Header />

        <Card className="p-8 glass gradient-border">
          <AnimatePresence mode="wait">
            {currentStep === -1 && !completed ? (
              // Start screen
              <motion.div
                key="start"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-center"
              >
                <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-primary/20 flex items-center justify-center">
                  <Shield className="w-10 h-10 text-primary" />
                </div>
                <h2 className="font-heading text-xl font-bold mb-2">Verify Your Identity</h2>
                <p className="text-muted-foreground mb-6">
                  ZKP verification is required to create tokens. This proves your wallet ownership without revealing personal data.
                </p>

                {error && (
                  <div className="mb-4 p-3 rounded-lg bg-destructive/20 border border-destructive/30 text-destructive text-sm flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    {error}
                  </div>
                )}

                <div className="p-4 rounded-lg bg-muted/30 mb-6 text-left">
                  <p className="text-sm text-muted-foreground mb-2">Connected Wallet:</p>
                  <p className="font-mono text-sm">{formatWalletAddress(walletAddress)}</p>
                </div>

                <Button
                  onClick={startVerification}
                  className="w-full bg-gradient-to-r from-primary to-accent glow-primary"
                >
                  Start ZKP Verification
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </motion.div>
            ) : !completed ? (
              // Verification in progress
              <motion.div
                key="verification"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-8"
              >
                {/* Progress Ring */}
                <div className="flex justify-center">
                  <div className="relative w-32 h-32">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle
                        cx="64"
                        cy="64"
                        r="56"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="8"
                        className="text-muted/30"
                      />
                      <motion.circle
                        cx="64"
                        cy="64"
                        r="56"
                        fill="none"
                        stroke="url(#gradient)"
                        strokeWidth="8"
                        strokeLinecap="round"
                        strokeDasharray={352}
                        strokeDashoffset={352 - ((currentStep * 100 + progress) / 300) * 352}
                        style={{
                          filter: "drop-shadow(0 0 10px rgba(108, 92, 231, 0.5))",
                        }}
                      />
                      <defs>
                        <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#6c5ce7" />
                          <stop offset="50%" stopColor="#4f9bff" />
                          <stop offset="100%" stopColor="#00e6a8" />
                        </linearGradient>
                      </defs>
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Loader2 className="w-10 h-10 text-primary animate-spin" />
                    </div>
                  </div>
                </div>

                {/* Steps */}
                <div className="space-y-4">
                  {steps.map((step, i) => {
                    const StepIcon = step.icon
                    const isActive = i === currentStep
                    const isComplete = i < currentStep

                    return (
                      <motion.div
                        key={step.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className={`flex items-center gap-4 p-4 rounded-lg transition-all ${
                          isActive ? "glass neon-border" : isComplete ? "bg-secondary/10" : "bg-muted/20"
                        }`}
                      >
                        <div
                          className={`p-2 rounded-lg ${
                            isComplete
                              ? "bg-secondary/20 text-secondary"
                              : isActive
                                ? "bg-primary/20 text-primary"
                                : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {isComplete ? <CheckCircle2 className="w-5 h-5" /> : <StepIcon className="w-5 h-5" />}
                        </div>
                        <div className="flex-1">
                          <p className={`font-medium ${isComplete ? "text-secondary" : ""}`}>{step.title}</p>
                          <p className="text-sm text-muted-foreground">{step.description}</p>
                        </div>
                        {isActive && (
                          <div className="w-16">
                            <Progress value={progress} className="h-1" />
                          </div>
                        )}
                      </motion.div>
                    )
                  })}
                </div>
              </motion.div>
            ) : (
              // Success screen
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-8"
              >
                <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-secondary/20 flex items-center justify-center glow-secondary">
                  <CheckCircle2 className="w-10 h-10 text-secondary" />
                </div>
                <h2 className="font-heading text-2xl font-bold mb-2">Verification Complete!</h2>
                <p className="text-muted-foreground mb-6">
                  Your ZKP identity has been successfully verified and linked to your wallet.
                </p>

                <div className="p-4 rounded-lg bg-muted/30 mb-6">
                  <p className="text-sm text-muted-foreground mb-2">Your ZKP ID</p>
                  <p className="font-mono text-sm">{formatZKPId(zkpId || "")}</p>
                </div>

                <Button
                  onClick={() => router.push(returnTo)}
                  className="w-full bg-gradient-to-r from-primary to-accent glow-primary"
                >
                  {returnTo === "/create" ? "Continue to Create Token" : "Go to Dashboard"}
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </Card>

        <SecurityNote />
      </div>
    </div>
  )
}

// Background effects component
function BackgroundEffects() {
  return (
    <div className="absolute inset-0 pointer-events-none">
      <div className="absolute top-1/3 left-1/3 w-[500px] h-[500px] bg-primary/10 rounded-full blur-3xl animate-pulse-slow" />
      <div className="absolute bottom-1/3 right-1/3 w-[500px] h-[500px] bg-secondary/10 rounded-full blur-3xl animate-pulse-slow" />
    </div>
  )
}

// Header component
function Header() {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
      <Link href="/" className="inline-flex items-center gap-2 mb-6">
        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center glow-primary">
          <Zap className="w-6 h-6 text-white" />
        </div>
        <span className="font-heading text-2xl font-bold gradient-text">InfluenceX</span>
      </Link>
      <h1 className="font-heading text-3xl font-bold mb-2">ZKP Identity Verification</h1>
      <p className="text-muted-foreground">Prove your identity without revealing personal data</p>
    </motion.div>
  )
}

// Security note component
function SecurityNote() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.5 }}
      className="mt-6 flex items-center justify-center gap-2 text-sm text-muted-foreground"
    >
      <Lock className="w-4 h-4" />
      <span>Your data never leaves your device</span>
    </motion.div>
  )
}
