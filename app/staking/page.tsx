"use client"

import { useState, useEffect } from "react"
import { Coins, TrendingUp, Clock, Gift, ArrowUpRight, Wallet, Loader2 } from "lucide-react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { StatCard } from "@/components/ui/stat-card"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { useWallet } from "@/lib/wallet-context"
import { getUserPortfolio, type UserPortfolio, type TokenData } from "@/lib/web3/tokenService"
import Link from "next/link"
import { cn } from "@/lib/utils"

interface StakingPosition {
  tokenAddress: string
  token: TokenData
  stakedAmount: number
  rewards: number
  apy: number
  stakedAt: string
}

export default function StakingPage() {
  const { isConnected, walletAddress } = useWallet()
  const [portfolio, setPortfolio] = useState<UserPortfolio | null>(null)
  const [stakingPositions, setStakingPositions] = useState<StakingPosition[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedToken, setSelectedToken] = useState<TokenData | null>(null)
  const [stakeAmount, setStakeAmount] = useState("")
  const [unstakeAmount, setUnstakeAmount] = useState("")

  useEffect(() => {
    async function fetchData() {
      if (!isConnected || !walletAddress) {
        setLoading(false)
        return
      }

      setLoading(true)
      try {
        const data = await getUserPortfolio(walletAddress)
        setPortfolio(data)
        if (data.tokensHeld.length > 0) {
          setSelectedToken(data.tokensHeld[0])
        }
        // In a real app, fetch staking positions from blockchain
        setStakingPositions([])
      } catch (error) {
        console.error("Error fetching portfolio:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [isConnected, walletAddress])

  const totalStaked = stakingPositions.reduce((acc, pos) => acc + pos.stakedAmount * (pos.token.price || 0), 0)
  const totalRewards = stakingPositions.reduce((acc, pos) => acc + pos.rewards * (pos.token.price || 0), 0)
  const avgApy = stakingPositions.length > 0 
    ? stakingPositions.reduce((acc, pos) => acc + pos.apy, 0) / stakingPositions.length 
    : 0

  if (!isConnected) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
          <div className="w-20 h-20 mb-6 rounded-full bg-primary/10 flex items-center justify-center">
            <Wallet className="w-10 h-10 text-primary" />
          </div>
          <h1 className="font-heading text-2xl font-bold mb-2">Connect Your Wallet</h1>
          <p className="text-muted-foreground mb-6 max-w-md">
            Connect your wallet to view and manage your staking positions.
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
          <p className="text-muted-foreground">Loading staking data...</p>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="font-heading text-3xl font-bold mb-1">Staking</h1>
          <p className="text-muted-foreground">Stake your tokens to earn rewards and support creators</p>
        </div>

        {/* Stats */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Total Staked" value={`$${totalStaked.toLocaleString()}`} icon={Coins} variant="primary" />
          <StatCard title="Total Rewards" value={`$${totalRewards.toFixed(2)}`} icon={Gift} variant="secondary" />
          <StatCard title="Average APY" value={`${avgApy.toFixed(1)}%`} icon={TrendingUp} variant="accent" />
          <StatCard title="Active Positions" value={stakingPositions.length.toString()} icon={Clock} />
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Staking Form */}
          <div className="lg:col-span-2">
            <Card className="p-6 glass neon-border">
              <Tabs defaultValue="stake">
                <TabsList className="w-full bg-muted/30 mb-6">
                  <TabsTrigger value="stake" className="flex-1">
                    Stake
                  </TabsTrigger>
                  <TabsTrigger value="unstake" className="flex-1">
                    Unstake
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="stake" className="space-y-6">
                  {/* Token Selection */}
                  <div className="space-y-2">
                    <label className="text-sm text-muted-foreground">Select Token</label>
                    {portfolio?.tokensHeld && portfolio.tokensHeld.length > 0 ? (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {portfolio.tokensHeld.slice(0, 6).map((token) => (
                          <button
                            key={token.address}
                            onClick={() => setSelectedToken(token)}
                            className={cn(
                              "p-3 rounded-lg border transition-all flex items-center gap-2",
                              selectedToken?.address === token.address
                                ? "border-primary bg-primary/10"
                                : "border-border bg-muted/30 hover:border-primary/50",
                            )}
                          >
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold text-xs">
                              {token.symbol.slice(0, 2)}
                            </div>
                            <div className="text-left">
                              <p className="font-semibold text-sm">{token.symbol}</p>
                              <p className="text-xs text-secondary">~12% APY</p>
                            </div>
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8 text-muted-foreground">
                        <p>No tokens available for staking</p>
                        <Link href="/explore">
                          <Button variant="outline" size="sm" className="mt-4">
                            Explore Tokens
                          </Button>
                        </Link>
                      </div>
                    )}
                  </div>

                  {/* Amount Input */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-sm text-muted-foreground">Amount to Stake</label>
                      <span className="text-sm text-muted-foreground">
                        Balance: {selectedToken ? Number(selectedToken.balance || 0).toLocaleString() : 0} {selectedToken?.symbol || ""}
                      </span>
                    </div>
                    <Input
                      type="number"
                      placeholder="0.00"
                      value={stakeAmount}
                      onChange={(e) => setStakeAmount(e.target.value)}
                      className="bg-muted/30 border-border font-mono text-lg"
                      disabled={!selectedToken}
                    />
                    <div className="flex gap-2">
                      {[25, 50, 75, 100].map((percent) => (
                        <Button
                          key={percent}
                          variant="outline"
                          size="sm"
                          className="flex-1 text-xs bg-transparent"
                          onClick={() => {
                            const balance = Number(selectedToken?.balance || 0)
                            setStakeAmount(String((balance * percent) / 100))
                          }}
                          disabled={!selectedToken}
                        >
                          {percent}%
                        </Button>
                      ))}
                    </div>
                  </div>

                  {/* Staking Info */}
                  <Card className="p-4 bg-muted/30 border-border space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Estimated APY</span>
                      <span className="text-secondary font-mono">~12%</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Lock Period</span>
                      <span className="font-mono">None (Flexible)</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Estimated Daily Rewards</span>
                      <span className="font-mono text-secondary">
                        ~{((Number.parseFloat(stakeAmount) || 0) * 0.00033).toFixed(4)} {selectedToken?.symbol || ""}
                      </span>
                    </div>
                  </Card>

                  <Button 
                    className="w-full bg-gradient-to-r from-primary to-accent glow-primary"
                    disabled={!selectedToken || !stakeAmount || Number(stakeAmount) <= 0}
                  >
                    <Coins className="w-4 h-4 mr-2" />
                    Stake {selectedToken?.symbol || "Tokens"}
                  </Button>
                </TabsContent>

                <TabsContent value="unstake" className="space-y-6">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-sm text-muted-foreground">Amount to Unstake</label>
                      <span className="text-sm text-muted-foreground">Staked: 0 {selectedToken?.symbol || ""}</span>
                    </div>
                    <Input
                      type="number"
                      placeholder="0.00"
                      value={unstakeAmount}
                      onChange={(e) => setUnstakeAmount(e.target.value)}
                      className="bg-muted/30 border-border font-mono text-lg"
                      disabled={!selectedToken}
                    />
                  </div>

                  <Button
                    variant="outline"
                    className="w-full border-destructive/50 text-destructive hover:bg-destructive/10 bg-transparent"
                    disabled={!selectedToken || !unstakeAmount || Number(unstakeAmount) <= 0}
                  >
                    <ArrowUpRight className="w-4 h-4 mr-2" />
                    Unstake {selectedToken?.symbol || "Tokens"}
                  </Button>
                </TabsContent>
              </Tabs>
            </Card>
          </div>

          {/* APY Chart */}
          <Card className="p-6 glass neon-border">
            <h3 className="font-heading text-lg font-semibold mb-4">Top APY Tokens</h3>
            {portfolio?.tokensHeld && portfolio.tokensHeld.length > 0 ? (
              <div className="space-y-4">
                {portfolio.tokensHeld.slice(0, 5).map((token, i) => {
                  const apy = 15 - i * 2
                  return (
                    <div key={token.address} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold text-[10px]">
                            {token.symbol.slice(0, 2)}
                          </div>
                          <span className="font-medium">{token.symbol}</span>
                        </div>
                        <span className="font-mono text-secondary">{apy.toFixed(1)}%</span>
                      </div>
                      <Progress value={apy * 5} className="h-1.5" />
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <p className="text-sm">No tokens available</p>
              </div>
            )}
          </Card>
        </div>

        {/* Active Positions */}
        <Card className="p-6 glass neon-border">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-heading text-xl font-semibold">Your Staking Positions</h2>
            <Button 
              variant="outline" 
              size="sm" 
              className="neon-border bg-transparent"
              disabled={stakingPositions.length === 0}
            >
              <Gift className="w-4 h-4 mr-2" />
              Claim All Rewards
            </Button>
          </div>

          {stakingPositions.length > 0 ? (
            <div className="space-y-4">
              {stakingPositions.map((position) => (
                <div
                  key={position.tokenAddress}
                  className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-lg bg-muted/30 gap-4"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold">
                      {position.token.symbol.slice(0, 2)}
                    </div>
                    <div>
                      <p className="font-semibold">{position.token.name}</p>
                      <p className="text-sm text-muted-foreground">
                        Staked since {new Date(position.stakedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-6">
                    <div>
                      <p className="text-xs text-muted-foreground">Staked</p>
                      <p className="font-mono">
                        {position.stakedAmount.toLocaleString()} {position.token.symbol}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">APY</p>
                      <p className="font-mono text-secondary">{position.apy.toFixed(1)}%</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Rewards</p>
                      <p className="font-mono text-secondary">
                        +{position.rewards.toFixed(2)} {position.token.symbol}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" className="neon-border bg-transparent">
                        Claim
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-destructive/50 text-destructive bg-transparent"
                      >
                        Unstake
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Coins className="w-12 h-12 text-muted-foreground mb-4" />
              <h3 className="font-semibold mb-2">No Staking Positions</h3>
              <p className="text-muted-foreground text-sm max-w-md">
                You don&apos;t have any active staking positions. Stake your tokens above to start earning rewards.
              </p>
            </div>
          )}
        </Card>
      </div>
    </DashboardLayout>
  )
}
