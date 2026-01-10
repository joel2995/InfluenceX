"use client"
import { motion } from "framer-motion"
import { Trophy, TrendingUp, Shield, Coins, BarChart3, Medal } from "lucide-react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ZKPBadge } from "@/components/ui/zkp-badge"
import { mockCreators, mockTokens } from "@/lib/mock-data"
import Image from "next/image"
import Link from "next/link"
import { cn } from "@/lib/utils"

export default function RankingsPage() {
  const sortedByInfluence = [...mockCreators].sort((a, b) => b.influenceScore - a.influenceScore)
  const sortedByTrust = [...mockCreators].sort((a, b) => b.trustScore - a.trustScore)
  const sortedByMarketCap = [...mockTokens].sort((a, b) => b.marketCap - a.marketCap)

  const getRankBadge = (rank: number) => {
    if (rank === 1)
      return (
        <div className="w-8 h-8 rounded-full bg-chart-5/20 flex items-center justify-center">
          <Trophy className="w-4 h-4 text-chart-5" />
        </div>
      )
    if (rank === 2)
      return (
        <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
          <Medal className="w-4 h-4 text-muted-foreground" />
        </div>
      )
    if (rank === 3)
      return (
        <div className="w-8 h-8 rounded-full bg-chart-4/20 flex items-center justify-center">
          <Medal className="w-4 h-4 text-chart-4" />
        </div>
      )
    return (
      <div className="w-8 h-8 rounded-full bg-muted/50 flex items-center justify-center">
        <span className="text-sm font-mono text-muted-foreground">{rank}</span>
      </div>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="font-heading text-3xl font-bold mb-1">Rankings</h1>
          <p className="text-muted-foreground">Top creators and tokens in the InfluenceX ecosystem</p>
        </div>

        {/* Top 3 Spotlight */}
        <div className="grid md:grid-cols-3 gap-6">
          {sortedByInfluence.slice(0, 3).map((creator, i) => (
            <motion.div
              key={creator.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Link href={`/creator/${creator.id}`}>
                <Card
                  className={cn(
                    "p-6 glass text-center cursor-pointer transition-all hover:-translate-y-1",
                    i === 0 ? "gradient-border glow-primary" : "neon-border neon-border-hover",
                  )}
                >
                  <div className="relative inline-block mb-4">
                    <Image
                      src={creator.avatar || "/placeholder.svg"}
                      alt={creator.name}
                      width={80}
                      height={80}
                      className="rounded-full"
                    />
                    <div className="absolute -top-2 -right-2">{getRankBadge(i + 1)}</div>
                  </div>
                  <h3 className="font-heading text-lg font-semibold mb-1">{creator.name}</h3>
                  <div className="flex items-center justify-center gap-2 mb-4">
                    <ZKPBadge verified={creator.verified} size="sm" />
                  </div>
                  <div className="flex justify-center gap-6">
                    <div>
                      <p className="font-mono text-2xl font-bold text-primary">{creator.influenceScore}</p>
                      <p className="text-xs text-muted-foreground">Influence</p>
                    </div>
                    <div>
                      <p className="font-mono text-2xl font-bold text-secondary">{creator.trustScore}</p>
                      <p className="text-xs text-muted-foreground">Trust</p>
                    </div>
                  </div>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>

        {/* Rankings Tables */}
        <Tabs defaultValue="influence">
          <TabsList className="bg-muted/30 mb-6">
            <TabsTrigger value="influence" className="gap-2">
              <TrendingUp className="w-4 h-4" />
              Influence Score
            </TabsTrigger>
            <TabsTrigger value="trust" className="gap-2">
              <Shield className="w-4 h-4" />
              Trust Score
            </TabsTrigger>
            <TabsTrigger value="marketcap" className="gap-2">
              <BarChart3 className="w-4 h-4" />
              Market Cap
            </TabsTrigger>
            <TabsTrigger value="volume" className="gap-2">
              <Coins className="w-4 h-4" />
              Volume
            </TabsTrigger>
          </TabsList>

          <TabsContent value="influence">
            <Card className="glass neon-border overflow-hidden">
              <div className="divide-y divide-border">
                {sortedByInfluence.map((creator, i) => (
                  <Link
                    key={creator.id}
                    href={`/creator/${creator.id}`}
                    className="flex items-center justify-between p-4 hover:bg-muted/30 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      {getRankBadge(i + 1)}
                      <Image
                        src={creator.avatar || "/placeholder.svg"}
                        alt={creator.name}
                        width={48}
                        height={48}
                        className="rounded-full"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">{creator.name}</span>
                          {creator.verified && <Shield className="w-4 h-4 text-secondary" />}
                        </div>
                        <p className="text-sm text-muted-foreground">{creator.followers.toLocaleString()} followers</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-8">
                      <div className="text-right">
                        <p className="font-mono text-xl font-bold text-primary">{creator.influenceScore}</p>
                        <p className="text-xs text-muted-foreground">Influence</p>
                      </div>
                      <div className="text-right">
                        <p className="font-mono text-lg text-secondary">{creator.trustScore}</p>
                        <p className="text-xs text-muted-foreground">Trust</p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="trust">
            <Card className="glass neon-border overflow-hidden">
              <div className="divide-y divide-border">
                {sortedByTrust.map((creator, i) => (
                  <Link
                    key={creator.id}
                    href={`/creator/${creator.id}`}
                    className="flex items-center justify-between p-4 hover:bg-muted/30 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      {getRankBadge(i + 1)}
                      <Image
                        src={creator.avatar || "/placeholder.svg"}
                        alt={creator.name}
                        width={48}
                        height={48}
                        className="rounded-full"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">{creator.name}</span>
                          {creator.verified && <Shield className="w-4 h-4 text-secondary" />}
                        </div>
                        <p className="text-sm text-muted-foreground">{creator.followers.toLocaleString()} followers</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-8">
                      <div className="text-right">
                        <p className="font-mono text-xl font-bold text-secondary">{creator.trustScore}</p>
                        <p className="text-xs text-muted-foreground">Trust</p>
                      </div>
                      <div className="text-right">
                        <p className="font-mono text-lg text-primary">{creator.influenceScore}</p>
                        <p className="text-xs text-muted-foreground">Influence</p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="marketcap">
            <Card className="glass neon-border overflow-hidden">
              <div className="divide-y divide-border">
                {sortedByMarketCap.map((token, i) => (
                  <Link
                    key={token.id}
                    href={`/token/${token.id}`}
                    className="flex items-center justify-between p-4 hover:bg-muted/30 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      {getRankBadge(i + 1)}
                      <Image
                        src={token.logo || "/placeholder.svg"}
                        alt={token.name}
                        width={48}
                        height={48}
                        className="rounded-full"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">{token.symbol}</span>
                          <Badge variant="outline" className="text-xs border-primary/30 text-primary">
                            {token.category}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{token.name}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-8">
                      <div className="text-right">
                        <p className="font-mono text-xl font-bold">${(token.marketCap / 1000000).toFixed(1)}M</p>
                        <p className="text-xs text-muted-foreground">Market Cap</p>
                      </div>
                      <div className="text-right">
                        <p
                          className={cn(
                            "font-mono text-lg",
                            token.priceChange24h >= 0 ? "text-secondary" : "text-destructive",
                          )}
                        >
                          {token.priceChange24h >= 0 ? "+" : ""}
                          {token.priceChange24h.toFixed(1)}%
                        </p>
                        <p className="text-xs text-muted-foreground">24h</p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="volume">
            <Card className="glass neon-border overflow-hidden">
              <div className="divide-y divide-border">
                {[...mockTokens]
                  .sort((a, b) => b.volume24h - a.volume24h)
                  .map((token, i) => (
                    <Link
                      key={token.id}
                      href={`/token/${token.id}`}
                      className="flex items-center justify-between p-4 hover:bg-muted/30 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        {getRankBadge(i + 1)}
                        <Image
                          src={token.logo || "/placeholder.svg"}
                          alt={token.name}
                          width={48}
                          height={48}
                          className="rounded-full"
                        />
                        <div>
                          <span className="font-semibold">{token.symbol}</span>
                          <p className="text-sm text-muted-foreground">{token.name}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-mono text-xl font-bold">${(token.volume24h / 1000000).toFixed(2)}M</p>
                        <p className="text-xs text-muted-foreground">24h Volume</p>
                      </div>
                    </Link>
                  ))}
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  )
}
