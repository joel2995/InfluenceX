"use client"

import { useState, useEffect, useRef } from "react"
import Link from "next/link"
import {
  TrendingUp,
  Wallet,
  Coins,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  ArrowLeftRight,
  Zap,
  Shield,
  Loader2,
  User,
  Copy,
  ExternalLink,
  Award,
  Check,
  Calendar,
  BarChart3,
  Activity,
  ChevronRight,
  Star,
  Trophy,
  Target,
  Camera,
  ShieldCheck,
  ShieldAlert,
} from "lucide-react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { StatCard } from "@/components/ui/stat-card"
import { ScoreRing } from "@/components/ui/score-ring"
import { PriceChart } from "@/components/ui/price-chart"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useWallet } from "@/lib/wallet-context"
import { getUserPortfolio, type UserPortfolio, type TokenData } from "@/lib/web3/tokenService"
import { getCreatedTokens, type CreatedToken } from "@/lib/token-storage"
import { checkLocalZKPStatus, formatZKPId, type ZKPStatus } from "@/lib/web3/zkpService"
import Image from "next/image"
import { formatNumber, cn } from "@/lib/utils"

const achievements = [
  {
    id: 1,
    name: "First Trade",
    icon: Zap,
    description: "Complete your first trade",
    unlocked: true,
    date: "Jan 15, 2024",
  },
  {
    id: 2,
    name: "Token Creator",
    icon: Star,
    description: "Create your first token",
    unlocked: true,
    date: "Jan 18, 2024",
  },
  {
    id: 3,
    name: "Active Trader",
    icon: Trophy,
    description: "Complete 10 trades",
    unlocked: true,
    date: "Jan 20, 2024",
  },
  { id: 4, name: "Diamond Hands", icon: Shield, description: "Hold a token for 30 days", unlocked: false },
  { id: 5, name: "Whale Status", icon: Target, description: "Hold 1M+ tokens", unlocked: false },
]

export default function DashboardPage() {
  const [timeframe, setTimeframe] = useState<"24h" | "7d" | "30d" | "1y">("30d")
  const [portfolio, setPortfolio] = useState<UserPortfolio | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<"overview" | "tokens" | "activity" | "achievements">("overview")
  const [createdTokens, setCreatedTokens] = useState<CreatedToken[]>([])
  const [copied, setCopied] = useState(false)
  const [zkpStatus, setZkpStatus] = useState<ZKPStatus>({ isVerified: false, zkpId: null, walletAddress: null, verifiedAt: null })
  const [profileImage, setProfileImage] = useState<string | null>(null)
  // Recent activity - will be populated from blockchain events in the future
  const [recentActivity] = useState<Array<{
    id: string
    type: "buy" | "sell" | "create" | "trade"
    symbol: string
    time: string
    value?: string
  }>>([])
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { isConnected, walletAddress } = useWallet()

  useEffect(() => {
    async function fetchPortfolio() {
      if (!isConnected || !walletAddress) {
        setLoading(false)
        return
      }

      setLoading(true)
      try {
        if (typeof window !== "undefined" && window.ethereum) {
          const accounts = (await window.ethereum.request({
            method: "eth_accounts",
          })) as string[]

          if (accounts.length > 0) {
            const data = await getUserPortfolio(accounts[0])
            setPortfolio(data)
          }
        }
      } catch (error) {
        console.error("Error fetching portfolio:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchPortfolio()
  }, [isConnected, walletAddress])

  // Load created tokens from localStorage
  useEffect(() => {
    const tokens = getCreatedTokens()
    setCreatedTokens(tokens)
  }, [])

  // Check ZKP status
  useEffect(() => {
    if (walletAddress) {
      const status = checkLocalZKPStatus(walletAddress)
      setZkpStatus(status)
      
      // Load profile image from localStorage
      const savedImage = localStorage.getItem(`profile_image_${walletAddress}`)
      if (savedImage) {
        setProfileImage(savedImage)
      }
    }
  }, [walletAddress])

  const handleProfileImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file && walletAddress) {
      const reader = new FileReader()
      reader.onloadend = () => {
        const base64 = reader.result as string
        setProfileImage(base64)
        localStorage.setItem(`profile_image_${walletAddress}`, base64)
      }
      reader.readAsDataURL(file)
    }
  }

  const copyAddress = () => {
    if (walletAddress) {
      navigator.clipboard.writeText(walletAddress)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const copyZkpId = () => {
    if (zkpStatus.zkpId) {
      navigator.clipboard.writeText(zkpStatus.zkpId)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const accountAge = "45 days"
  const totalTrades = portfolio?.totalTokensHeld || 0

  if (!isConnected) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
          <div className="w-20 h-20 mb-6 rounded-full bg-primary/10 flex items-center justify-center">
            <Wallet className="w-10 h-10 text-primary" />
          </div>
          <h1 className="font-heading text-2xl font-bold mb-2">Connect Your Wallet</h1>
          <p className="text-muted-foreground mb-6 max-w-md">
            Connect your wallet to view your dashboard, portfolio, and manage your tokens.
          </p>
          <Link href="/connect">
            <Button className="bg-gradient-to-r from-primary to-accent glow-primary">
              Connect Wallet
            </Button>
          </Link>
        </div>
      </DashboardLayout>
    )
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh]">
          <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
          <p className="text-muted-foreground">Loading your portfolio...</p>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Profile Header */}
        <div className="relative">
          {/* Cover gradient */}
          <div className="h-32 rounded-t-2xl bg-gradient-to-r from-primary/20 via-accent/10 to-primary/20" />

          <Card className="rounded-b-2xl px-4 sm:px-6 pb-6 glass neon-border">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 -mt-12">
              <div className="flex items-end gap-4">
                {/* Avatar with Edit Button */}
                <div className="relative group">
                  <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center border-4 border-background shadow-lg flex-shrink-0 overflow-hidden">
                    {profileImage ? (
                      <Image 
                        src={profileImage} 
                        alt="Profile" 
                        fill 
                        className="object-cover"
                      />
                    ) : (
                      <User size={48} className="text-background" />
                    )}
                  </div>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute inset-0 bg-black/50 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer"
                  >
                    <Camera size={24} className="text-white" />
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleProfileImageChange}
                    className="hidden"
                  />
                </div>
                <div className="pb-2">
                  {/* ZKP ID Display */}
                  {zkpStatus.isVerified && zkpStatus.zkpId ? (
                    <div className="flex items-center gap-2 mb-2">
                      <div className="px-3 py-1 rounded-full bg-green-500/10 border border-green-500/30 flex items-center gap-2">
                        <ShieldCheck size={14} className="text-green-500" />
                        <span className="text-green-500 text-xs font-medium">ZKP Verified</span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 mb-2">
                      <Link href="/zkp-verify">
                        <div className="px-3 py-1 rounded-full bg-yellow-500/10 border border-yellow-500/30 flex items-center gap-2 cursor-pointer hover:bg-yellow-500/20 transition-colors">
                          <ShieldAlert size={14} className="text-yellow-500" />
                          <span className="text-yellow-500 text-xs font-medium">Unverified - Click to verify</span>
                        </div>
                      </Link>
                    </div>
                  )}
                  
                  {/* ZKP ID or Wallet Address */}
                  <div className="flex items-center gap-2 flex-wrap">
                    {zkpStatus.isVerified && zkpStatus.zkpId ? (
                      <>
                        <h1 className="text-xl font-bold font-mono">
                          {formatZKPId(zkpStatus.zkpId)}
                        </h1>
                        <button onClick={copyZkpId} className="text-muted-foreground hover:text-foreground transition-colors">
                          {copied ? <Check size={14} className="text-primary" /> : <Copy size={14} />}
                        </button>
                      </>
                    ) : (
                      <h1 className="text-2xl font-bold">Your Dashboard</h1>
                    )}
                  </div>
                  
                  {/* Wallet Address */}
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <span className="text-muted-foreground font-mono text-sm">
                      {walletAddress?.slice(0, 12)}...{walletAddress?.slice(-6)}
                    </span>
                    <button onClick={copyAddress} className="text-muted-foreground hover:text-foreground transition-colors">
                      {copied ? <Check size={14} className="text-primary" /> : <Copy size={14} />}
                    </button>
                    <a
                      href={`https://sepolia.etherscan.io/address/${walletAddress}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <ExternalLink size={14} />
                    </a>
                  </div>
                  <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground flex-wrap">
                    <span className="flex items-center gap-1">
                      <Calendar size={12} />
                      Joined {accountAge} ago
                    </span>
                    <span className="flex items-center gap-1">
                      <Activity size={12} />
                      {totalTrades} trades
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex gap-3 pb-2 flex-wrap">
                <Link href="/create">
                  <Button className="bg-gradient-to-r from-primary to-accent glow-primary">
                    <Coins size={16} className="mr-2" />
                    Create Token
                  </Button>
                </Link>
              </div>
            </div>
          </Card>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-1 bg-muted/50 rounded-xl p-1 w-fit overflow-x-auto">
          {(["overview", "tokens", "activity", "achievements"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "px-4 py-2 text-sm font-medium rounded-lg transition-colors capitalize whitespace-nowrap",
                activeTab === tab ? "bg-primary/20 text-primary" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === "overview" && (
          <>
            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <Card className="glass neon-border rounded-xl p-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Wallet size={20} className="text-primary" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">Portfolio Value</p>
                    <p className="text-lg sm:text-xl font-bold truncate">${formatNumber(Math.round(portfolio?.totalValue || 0))}</p>
                  </div>
                </div>
              </Card>
              <Card className="glass neon-border rounded-xl p-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Coins size={20} className="text-primary" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">Tokens Created</p>
                    <p className="text-lg sm:text-xl font-bold">{createdTokens.length}</p>
                  </div>
                </div>
              </Card>
              <Card className="glass neon-border rounded-xl p-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <TrendingUp size={20} className="text-primary" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">Tokens Held</p>
                    <p className="text-lg sm:text-xl font-bold">{portfolio?.totalTokensHeld || 0}</p>
                  </div>
                </div>
              </Card>
              <Card className="glass neon-border rounded-xl p-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Award size={20} className="text-primary" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">Influence Score</p>
                    <p className="text-lg sm:text-xl font-bold">{portfolio?.influenceScore || 0}</p>
                  </div>
                </div>
              </Card>
              <Card className="glass neon-border rounded-xl p-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <BarChart3 size={20} className="text-primary" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">Trust Score</p>
                    <p className="text-lg sm:text-xl font-bold truncate">{portfolio?.trustScore || 0}</p>
                  </div>
                </div>
              </Card>
            </div>

            {/* Two Column Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left: Created Tokens & Holdings */}
              <div className="lg:col-span-2 space-y-6">
                {/* Created Tokens */}
                <section>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold">Tokens Created</h2>
                  </div>
                  {createdTokens.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {createdTokens.slice(0, 4).map((token) => (
                        <Link key={token.id} href={`/token/${token.contractAddress}`}>
                          <Card className="p-4 glass neon-border neon-border-hover cursor-pointer">
                            <div className="flex items-center gap-3 mb-3">
                              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold text-lg">
                                {token.symbol.slice(0, 2)}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="font-semibold truncate">{token.name}</p>
                                <p className="text-sm text-muted-foreground">{token.symbol}</p>
                              </div>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-muted-foreground">Supply</span>
                              <span className="font-mono">{formatNumber(Number(token.totalSupply))}</span>
                            </div>
                          </Card>
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <Card className="glass neon-border rounded-xl p-8 text-center">
                      <p className="text-muted-foreground mb-4">You haven&apos;t created any tokens yet.</p>
                      <Link href="/create">
                        <Button className="bg-gradient-to-r from-primary to-accent">Create Your First Token</Button>
                      </Link>
                    </Card>
                  )}
                </section>

                {/* Holdings Preview */}
                <section>
                  <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                    <h2 className="text-lg font-semibold">Your Holdings</h2>
                    <Link
                      href="/portfolio"
                      className="text-primary text-sm hover:text-accent flex items-center gap-1"
                    >
                      View Portfolio <ChevronRight size={14} />
                    </Link>
                  </div>
                  {portfolio?.tokensHeld && portfolio.tokensHeld.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {portfolio.tokensHeld.slice(0, 4).map((token) => (
                        <Link key={token.address} href={`/token/${token.address}`}>
                          <Card className="p-4 glass neon-border neon-border-hover cursor-pointer">
                            <div className="flex items-center gap-3 mb-3">
                              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold text-lg">
                                {token.symbol.slice(0, 2)}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="font-semibold truncate">{token.name}</p>
                                <p className="text-sm text-muted-foreground">{token.symbol}</p>
                              </div>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-muted-foreground">Balance</span>
                              <span className="font-mono">{formatNumber(Number(token.balance || 0))}</span>
                            </div>
                          </Card>
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <Card className="glass neon-border rounded-xl p-8 text-center">
                      <p className="text-muted-foreground mb-4">No tokens in your portfolio yet</p>
                      <Link href="/explore">
                        <Button variant="outline">Explore Tokens</Button>
                      </Link>
                    </Card>
                  )}
                </section>
              </div>

              {/* Right Sidebar: Activity & Achievements */}
              <div className="space-y-6">
                {/* Recent Activity */}
                <Card className="glass neon-border rounded-2xl p-5">
                  <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                    <h3 className="font-semibold">Recent Activity</h3>
                    <Link href="/activity" className="text-xs text-primary hover:text-accent">
                      View All
                    </Link>
                  </div>
                  {recentActivity.length > 0 ? (
                    <div className="space-y-3">
                      {recentActivity.slice(0, 5).map((activity) => (
                        <div
                          key={activity.id}
                          className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                        >
                          <div
                            className={cn(
                              "w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0",
                              activity.type === "buy"
                                ? "bg-secondary/10"
                                : activity.type === "sell"
                                  ? "bg-destructive/10"
                                  : activity.type === "create"
                                    ? "bg-blue-400/10"
                                    : "bg-primary/10",
                            )}
                          >
                            {activity.type === "buy" && <TrendingUp size={14} className="text-secondary" />}
                            {activity.type === "sell" && <TrendingUp size={14} className="text-destructive rotate-180" />}
                            {activity.type === "create" && <Star size={14} className="text-blue-400" />}
                            {activity.type === "trade" && <ArrowLeftRight size={14} className="text-primary" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm truncate">
                              {activity.type === "buy" && `Bought ${activity.symbol}`}
                              {activity.type === "sell" && `Sold ${activity.symbol}`}
                              {activity.type === "create" && `Created ${activity.symbol}`}
                              {activity.type === "trade" && `Traded ${activity.symbol}`}
                            </p>
                            <p className="text-xs text-muted-foreground">{activity.time}</p>
                          </div>
                          {activity.value && (
                            <p
                              className={cn(
                                "text-sm font-medium whitespace-nowrap",
                                activity.type === "buy"
                                  ? "text-secondary"
                                  : activity.type === "sell"
                                    ? "text-destructive"
                                    : "text-foreground",
                              )}
                            >
                              {activity.type === "buy" ? "-" : "+"}
                              {activity.value} ETH
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-6 text-muted-foreground">
                      <p className="text-sm">No recent activity</p>
                      <p className="text-xs mt-1">Start trading to see your activity here</p>
                    </div>
                  )}
                </Card>

                {/* Achievements Preview */}
                <Card className="glass neon-border rounded-2xl p-5">
                  <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                    <h3 className="font-semibold">Achievements</h3>
                    <span className="text-xs text-muted-foreground">
                      {achievements.filter((a) => a.unlocked).length}/{achievements.length}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {achievements.slice(0, 4).map((achievement) => (
                      <div
                        key={achievement.id}
                        className={cn(
                          "flex items-center gap-3 p-3 rounded-lg transition-colors",
                          achievement.unlocked ? "bg-primary/5" : "bg-muted/30 opacity-50",
                        )}
                      >
                        <div
                          className={cn(
                            "w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0",
                            achievement.unlocked ? "bg-primary/20" : "bg-muted/50",
                          )}
                        >
                          <achievement.icon
                            size={16}
                            className={achievement.unlocked ? "text-primary" : "text-muted-foreground"}
                          />
                        </div>
                        <div className="flex-1">
                          <p className={cn("text-sm font-medium", achievement.unlocked ? "text-foreground" : "text-muted-foreground")}>
                            {achievement.name}
                          </p>
                          <p className="text-xs text-muted-foreground">{achievement.description}</p>
                        </div>
                        {achievement.unlocked && <Check size={14} className="text-primary flex-shrink-0" />}
                      </div>
                    ))}
                  </div>
                </Card>
              </div>
            </div>
          </>
        )}

        {/* Tokens Tab */}
        {activeTab === "tokens" && (
          <div className="space-y-6">
            <section>
              <h2 className="text-lg font-semibold mb-4">Created Tokens</h2>
              {createdTokens.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {createdTokens.map((token) => (
                    <Link key={token.id} href={`/token/${token.contractAddress}`}>
                      <Card className="p-4 glass neon-border neon-border-hover cursor-pointer">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold text-lg">
                            {token.symbol.slice(0, 2)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold truncate">{token.name}</p>
                            <p className="text-sm text-muted-foreground">{token.symbol}</p>
                          </div>
                        </div>
                      </Card>
                    </Link>
                  ))}
                </div>
              ) : (
                <Card className="glass neon-border rounded-xl p-8 text-center">
                  <p className="text-muted-foreground mb-4">You haven&apos;t created any tokens yet.</p>
                  <Link href="/create">
                    <Button className="bg-gradient-to-r from-primary to-accent">Create Your First Token</Button>
                  </Link>
                </Card>
              )}
            </section>
            <section>
              <h2 className="text-lg font-semibold mb-4">Holdings</h2>
              {portfolio?.tokensHeld && portfolio.tokensHeld.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {portfolio.tokensHeld.map((token) => (
                    <Link key={token.address} href={`/token/${token.address}`}>
                      <Card className="p-4 glass neon-border neon-border-hover cursor-pointer">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold text-lg">
                            {token.symbol.slice(0, 2)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold truncate">{token.name}</p>
                            <p className="text-sm text-muted-foreground">{token.symbol}</p>
                          </div>
                        </div>
                      </Card>
                    </Link>
                  ))}
                </div>
              ) : (
                <Card className="glass neon-border rounded-xl p-8 text-center">
                  <p className="text-muted-foreground mb-4">No tokens in your portfolio yet</p>
                  <Link href="/explore">
                    <Button variant="outline">Explore Tokens</Button>
                  </Link>
                </Card>
              )}
            </section>
          </div>
        )}

        {/* Activity Tab */}
        {activeTab === "activity" && (
          <Card className="glass neon-border rounded-2xl overflow-hidden">
            <div className="p-4 border-b border-primary/10">
              <h2 className="text-lg font-semibold">All Activity</h2>
            </div>
            {recentActivity.length > 0 ? (
              <div className="divide-y divide-primary/5 overflow-x-auto">
                {recentActivity.map((activity) => (
                  <div key={activity.id} className="p-4 flex items-center gap-4 hover:bg-muted/30 transition-colors">
                    <div
                      className={cn(
                        "w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0",
                        activity.type === "buy"
                          ? "bg-secondary/10"
                          : activity.type === "sell"
                            ? "bg-destructive/10"
                            : activity.type === "create"
                              ? "bg-blue-400/10"
                              : "bg-primary/10",
                      )}
                    >
                      {activity.type === "buy" && <TrendingUp size={18} className="text-secondary" />}
                      {activity.type === "sell" && <TrendingUp size={18} className="text-destructive rotate-180" />}
                      {activity.type === "create" && <Star size={18} className="text-blue-400" />}
                      {activity.type === "trade" && <ArrowLeftRight size={18} className="text-primary" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">
                        {activity.type === "buy" && `Bought ${activity.symbol}`}
                        {activity.type === "sell" && `Sold ${activity.symbol}`}
                        {activity.type === "create" && `Created ${activity.symbol}`}
                        {activity.type === "trade" && `Traded ${activity.symbol}`}
                      </p>
                      <p className="text-sm text-muted-foreground">{activity.time}</p>
                    </div>
                    {activity.value && (
                      <p
                        className={cn(
                          "text-lg font-semibold whitespace-nowrap",
                          activity.type === "buy" ? "text-secondary" : "text-destructive",
                        )}
                      >
                        {activity.type === "buy" ? "-" : "+"}
                        {activity.value} ETH
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-12 text-center">
                <TrendingUp className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="font-semibold mb-2">No Activity Yet</h3>
                <p className="text-muted-foreground text-sm max-w-md mx-auto">
                  Start trading, staking, or creating tokens to see your activity here.
                </p>
              </div>
            )}
          </Card>
        )}

        {/* Achievements Tab */}
        {activeTab === "achievements" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {achievements.map((achievement) => (
              <Card
                key={achievement.id}
                className={cn(
                  "glass neon-border rounded-2xl p-6 transition-colors",
                  achievement.unlocked ? "border-primary/20" : "opacity-60",
                )}
              >
                <div className="flex items-start gap-4">
                  <div
                    className={cn(
                      "w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0",
                      achievement.unlocked ? "bg-primary/20" : "bg-muted/50",
                    )}
                  >
                    <achievement.icon size={28} className={achievement.unlocked ? "text-primary" : "text-muted-foreground"} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className={cn("font-semibold", achievement.unlocked ? "text-foreground" : "text-muted-foreground")}>
                        {achievement.name}
                      </h3>
                      {achievement.unlocked && <Check size={16} className="text-primary" />}
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{achievement.description}</p>
                    {achievement.date && (
                      <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                        <Calendar size={10} />
                        Unlocked {achievement.date}
                      </p>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
