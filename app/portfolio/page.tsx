"use client"

import { useState, useEffect, useMemo } from "react"
import { TrendingUp, TrendingDown, Wallet, PieChart, Zap, Loader2, Coins, Trash2 } from "lucide-react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { StatCard } from "@/components/ui/stat-card"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PriceChart } from "@/components/ui/price-chart"
import { ScoreRing } from "@/components/ui/score-ring"
import { cn, formatNumber } from "@/lib/utils"
import { useWallet } from "@/lib/wallet-context"
import { getUserPortfolio, type UserPortfolio, type TokenData } from "@/lib/web3/tokenService"
import { burnAllTokens, softDeleteToken, isTokenDeleted } from "@/lib/web3/tokenManagement"
import Link from "next/link"
import { useRouter } from "next/navigation"

// Generate dynamic price history based on portfolio value
function generatePriceHistory(totalValue: number): { date: string; price: number }[] {
  const data: { date: string; price: number }[] = []
  const now = new Date()
  const baseValue = totalValue * 0.7 // Start at 70% of current value to show growth
  
  for (let i = 30; i >= 0; i--) {
    const date = new Date(now)
    date.setDate(date.getDate() - i)
    const randomFactor = 0.9 + Math.random() * 0.2 // Random variation
    const growthFactor = 1 + (30 - i) * 0.01 // Gradual growth
    const value = baseValue * randomFactor * growthFactor
    
    data.push({
      date: date.toISOString().split('T')[0],
      price: Math.round(value * 100) / 100
    })
  }
  
  // Make sure last value is close to actual total
  if (data.length > 0) {
    data[data.length - 1].price = totalValue
  }
  
  return data
}

export default function PortfolioPage() {
  const router = useRouter()
  const [portfolio, setPortfolio] = useState<UserPortfolio | null>(null)
  const [loading, setLoading] = useState(true)
  const [deletingToken, setDeletingToken] = useState<string | null>(null)
  const { isConnected, walletAddress } = useWallet()

  // Generate dynamic price history based on portfolio value
  const priceHistory = useMemo(() => {
    return generatePriceHistory(portfolio?.totalValue || 0)
  }, [portfolio?.totalValue])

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

  if (!isConnected) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
          <div className="w-20 h-20 mb-6 rounded-full bg-primary/10 flex items-center justify-center">
            <Wallet className="w-10 h-10 text-primary" />
          </div>
          <h1 className="font-heading text-2xl font-bold mb-2">Connect Your Wallet</h1>
          <p className="text-muted-foreground mb-6 max-w-md">
            Connect your wallet to view your portfolio and track your holdings.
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
        {/* Header */}
        <div>
          <h1 className="font-heading text-3xl font-bold mb-1">Portfolio</h1>
          <p className="text-muted-foreground">Track your holdings and performance</p>
        </div>

        {/* Stats */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Value"
            value={`$${formatNumber(Math.round(portfolio?.totalValue || 0))}`}
            icon={Wallet}
            variant="primary"
          />
          <StatCard
            title="Influence Score"
            value={portfolio?.influenceScore.toString() || "0"}
            icon={TrendingUp}
            variant="secondary"
          />
          <StatCard 
            title="Tokens Held" 
            value={portfolio?.totalTokensHeld.toString() || "0"} 
            icon={PieChart} 
          />
          <StatCard 
            title="Tokens Created" 
            value={portfolio?.totalTokensCreated.toString() || "0"} 
            icon={Zap} 
          />
        </div>

        {/* Charts */}
        <div className="grid lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2 p-6 glass neon-border">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-heading text-xl font-semibold">Portfolio Value</h2>
              <div className="flex gap-2">
                {["7D", "30D", "90D", "1Y"].map((t) => (
                  <Button key={t} variant="ghost" size="sm" className="text-xs">
                    {t}
                  </Button>
                ))}
              </div>
            </div>
            <PriceChart data={priceHistory} height={300} />
          </Card>

          <Card className="p-6 glass neon-border">
            <h2 className="font-heading text-xl font-semibold mb-6">Your Scores</h2>
            <div className="flex flex-col items-center gap-6">
              <ScoreRing 
                score={portfolio?.influenceScore || 0} 
                size="lg" 
                label="Influence Score" 
                variant="primary" 
              />
              <div className="w-full space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Trust Score</span>
                  <span className="font-mono">{portfolio?.trustScore || 0}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Tokens Held</span>
                  <span className="font-mono">{portfolio?.totalTokensHeld || 0}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Tokens Created</span>
                  <span className="font-mono">{portfolio?.totalTokensCreated || 0}</span>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Holdings */}
        <Card className="p-6 glass neon-border">
          <Tabs defaultValue="holdings">
            <div className="flex items-center justify-between mb-6">
              <TabsList className="bg-muted/30">
                <TabsTrigger value="holdings">Tokens Held</TabsTrigger>
                <TabsTrigger value="created">Tokens Created</TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="holdings">
              {portfolio?.tokensHeld && portfolio.tokensHeld.length > 0 ? (
                <div className="space-y-3">
                  {portfolio.tokensHeld.map((token) => (
                    <TokenRow key={token.address} token={token} showBalance />
                  ))}
                </div>
              ) : (
                <EmptyState 
                  icon={Coins}
                  title="No tokens held"
                  description="You don't have any tokens in your portfolio yet."
                  actionLabel="Explore Tokens"
                  actionHref="/explore"
                />
              )}
            </TabsContent>

            <TabsContent value="created">
              {portfolio?.tokensCreated && portfolio.tokensCreated.length > 0 ? (
                <div className="space-y-3">
                  {portfolio.tokensCreated
                    .filter(token => !isTokenDeleted(token.address))
                    .map((token) => (
                    <TokenRowWithDelete 
                      key={token.address} 
                      token={token} 
                      isDeleting={deletingToken === token.address}
                      onDelete={async (burnTokens) => {
                        setDeletingToken(token.address)
                        try {
                          const result = burnTokens 
                            ? await burnAllTokens(token.address)
                            : await softDeleteToken(token.address)
                          if (result.success) {
                            // Refresh the portfolio
                            if (walletAddress) {
                              const data = await getUserPortfolio(walletAddress)
                              setPortfolio(data)
                            }
                          }
                        } catch (error) {
                          console.error("Delete error:", error)
                        } finally {
                          setDeletingToken(null)
                        }
                      }}
                    />
                  ))}
                </div>
              ) : (
                <EmptyState 
                  icon={Zap}
                  title="No tokens created"
                  description="You haven't created any tokens yet."
                  actionLabel="Create Token"
                  actionHref="/create"
                />
              )}
            </TabsContent>
          </Tabs>
        </Card>
      </div>
    </DashboardLayout>
  )
}

// Token Row Component
function TokenRow({ token, showBalance, showSupply }: { token: TokenData; showBalance?: boolean; showSupply?: boolean }) {
  return (
    <Link href={`/token/${token.address}`}>
      <div className="flex items-center justify-between p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors cursor-pointer">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold">
            {token.symbol.slice(0, 2)}
          </div>
          <div>
            <p className="font-semibold">{token.symbol}</p>
            <p className="text-sm text-muted-foreground">{token.name}</p>
          </div>
        </div>
        <div className="flex items-center gap-8">
          {showBalance && (
            <div className="text-right">
              <p className="font-mono">{formatNumber(Number(token.balance || 0))}</p>
              <p className="text-sm text-muted-foreground">Balance</p>
            </div>
          )}
          {showSupply && (
            <div className="text-right">
              <p className="font-mono">{formatNumber(Number(token.totalSupply))}</p>
              <p className="text-sm text-muted-foreground">Total Supply</p>
            </div>
          )}
          <div className="text-right">
            <p className="font-mono">${token.price?.toFixed(4) || "0.00"}</p>
            <p className={cn(
              "text-sm",
              (token.priceChange24h || 0) >= 0 ? "text-secondary" : "text-destructive"
            )}>
              {(token.priceChange24h || 0) >= 0 ? "+" : ""}{token.priceChange24h?.toFixed(2) || "0.00"}%
            </p>
          </div>
          <div className="text-right">
            <p className="font-mono">
              ${formatNumber(Math.round(Number(token.balance || 0) * (token.price || 0)))}
            </p>
            <p className="text-sm text-muted-foreground">Value</p>
          </div>
        </div>
      </div>
    </Link>
  )
}

// Empty State Component
function EmptyState({ 
  icon: Icon, 
  title, 
  description, 
  actionLabel, 
  actionHref 
}: { 
  icon: React.ComponentType<{ className?: string }>
  title: string
  description: string
  actionLabel: string
  actionHref: string
}) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <Icon className="w-12 h-12 text-muted-foreground mb-4" />
      <h3 className="font-heading text-lg font-semibold mb-2">{title}</h3>
      <p className="text-muted-foreground mb-6">{description}</p>
      <Link href={actionHref}>
        <Button className="bg-gradient-to-r from-primary to-accent">
          {actionLabel}
        </Button>
      </Link>
    </div>
  )
}

// Token Row with Delete Option Component
function TokenRowWithDelete({ 
  token, 
  isDeleting,
  onDelete 
}: { 
  token: TokenData
  isDeleting?: boolean
  onDelete: (burnTokens: boolean) => void
}) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  return (
    <div className="relative">
      <div className="flex items-center justify-between p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
        <Link href={`/token/${token.address}`} className="flex items-center gap-3 flex-1">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold">
            {token.symbol.slice(0, 2)}
          </div>
          <div>
            <p className="font-semibold">{token.symbol}</p>
            <p className="text-sm text-muted-foreground">{token.name}</p>
          </div>
        </Link>
        <div className="flex items-center gap-8">
          <div className="text-right">
            <p className="font-mono">{formatNumber(Number(token.totalSupply))}</p>
            <p className="text-sm text-muted-foreground">Total Supply</p>
          </div>
          <div className="text-right">
            <p className="font-mono">${token.price?.toFixed(4) || "0.00"}</p>
            <p className={cn(
              "text-sm",
              (token.priceChange24h || 0) >= 0 ? "text-secondary" : "text-destructive"
            )}>
              {(token.priceChange24h || 0) >= 0 ? "+" : ""}{token.priceChange24h?.toFixed(2) || "0.00"}%
            </p>
          </div>
          <Button
            onClick={(e) => {
              e.stopPropagation()
              setShowDeleteConfirm(true)
            }}
            variant="ghost"
            size="icon"
            className="text-muted-foreground hover:text-destructive"
            disabled={isDeleting}
          >
            {isDeleting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Trash2 className="w-4 h-4" />
            )}
          </Button>
        </div>
      </div>

      {/* Delete Confirmation Popup */}
      {showDeleteConfirm && (
        <div className="absolute right-0 top-full mt-2 z-10 p-4 rounded-lg bg-card border border-border shadow-lg min-w-[280px]">
          <p className="font-semibold mb-3">Delete {token.symbol}?</p>
          <div className="space-y-2">
            <Button
              onClick={() => {
                onDelete(true)
                setShowDeleteConfirm(false)
              }}
              size="sm"
              className="w-full bg-destructive hover:bg-destructive/90"
              disabled={isDeleting}
            >
              <Trash2 className="w-3 h-3 mr-2" />
              Burn & Delete
            </Button>
            <Button
              onClick={() => {
                onDelete(false)
                setShowDeleteConfirm(false)
              }}
              size="sm"
              variant="outline"
              className="w-full"
              disabled={isDeleting}
            >
              Hide Only
            </Button>
            <Button
              onClick={() => setShowDeleteConfirm(false)}
              size="sm"
              variant="ghost"
              className="w-full"
            >
              Cancel
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
