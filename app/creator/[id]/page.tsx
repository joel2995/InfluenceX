"use client"
import { useParams } from "next/navigation"
import { Shield, Users, ExternalLink, Twitter, Globe, MessageCircle } from "lucide-react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScoreRing } from "@/components/ui/score-ring"
import { ZKPBadge } from "@/components/ui/zkp-badge"
import { PriceChart } from "@/components/ui/price-chart"
import { TokenCard } from "@/components/ui/token-card"
import { mockCreators, mockTokens, priceHistory } from "@/lib/mock-data"
import Image from "next/image"
import Link from "next/link"

export default function CreatorProfilePage() {
  const params = useParams()
  const creator = mockCreators.find((c) => c.id === params.id) || mockCreators[0]
  const creatorToken = mockTokens.find((t) => t.id === creator.tokenId)

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Banner & Profile */}
        <div className="relative">
          <div className="h-48 md:h-64 rounded-2xl overflow-hidden">
            <Image
              src={
                creator.banner ||
                "/placeholder.svg?height=300&width=1200&query=abstract purple gradient banner" ||
                "/placeholder.svg"
              }
              alt="Banner"
              fill
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
          </div>

          <div className="absolute -bottom-16 left-6 flex items-end gap-6">
            <div className="relative">
              <Image
                src={creator.avatar || "/placeholder.svg"}
                alt={creator.name}
                width={128}
                height={128}
                className="rounded-2xl border-4 border-background"
              />
              {creator.verified && (
                <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full bg-secondary flex items-center justify-center border-2 border-background">
                  <Shield className="w-4 h-4 text-background" />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Profile Info */}
        <div className="pt-12 flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="font-heading text-3xl font-bold">{creator.name}</h1>
              <ZKPBadge verified={creator.verified} />
            </div>
            <p className="text-muted-foreground max-w-xl mb-4">{creator.bio}</p>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <Users className="w-4 h-4" />
                {creator.followers.toLocaleString()} followers
              </span>
              {creator.socialLinks?.twitter && (
                <a href={creator.socialLinks.twitter} className="flex items-center gap-1 hover:text-foreground">
                  <Twitter className="w-4 h-4" />
                  Twitter
                </a>
              )}
              {creator.socialLinks?.website && (
                <a href={creator.socialLinks.website} className="flex items-center gap-1 hover:text-foreground">
                  <Globe className="w-4 h-4" />
                  Website
                </a>
              )}
            </div>
          </div>

          <div className="flex gap-3">
            <Button variant="outline" className="neon-border bg-transparent">
              <MessageCircle className="w-4 h-4 mr-2" />
              Message
            </Button>
            <Button className="bg-gradient-to-r from-primary to-accent glow-primary">Follow</Button>
          </div>
        </div>

        {/* Scores */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="p-6 glass neon-border flex items-center gap-4">
            <ScoreRing score={creator.influenceScore} size="md" variant="primary" />
            <div>
              <p className="text-sm text-muted-foreground">Influence Score</p>
              <p className="font-heading text-2xl font-bold">{creator.influenceScore}</p>
            </div>
          </Card>
          <Card className="p-6 glass neon-border flex items-center gap-4">
            <ScoreRing score={creator.trustScore} size="md" variant="secondary" />
            <div>
              <p className="text-sm text-muted-foreground">Trust Score</p>
              <p className="font-heading text-2xl font-bold">{creator.trustScore}</p>
            </div>
          </Card>
          <Card className="p-6 glass neon-border">
            <p className="text-sm text-muted-foreground mb-1">Token Price</p>
            <p className="font-mono text-2xl font-bold">${creatorToken?.price.toFixed(2) || "0.00"}</p>
            <p className="text-sm text-secondary">+{creatorToken?.priceChange24h.toFixed(1) || "0"}% 24h</p>
          </Card>
          <Card className="p-6 glass neon-border">
            <p className="text-sm text-muted-foreground mb-1">Market Cap</p>
            <p className="font-mono text-2xl font-bold">${((creatorToken?.marketCap || 0) / 1000000).toFixed(1)}M</p>
            <p className="text-sm text-muted-foreground">{creatorToken?.holders.toLocaleString() || 0} holders</p>
          </Card>
        </div>

        {/* Content Tabs */}
        <Tabs defaultValue="token">
          <TabsList className="bg-muted/30">
            <TabsTrigger value="token">Token</TabsTrigger>
            <TabsTrigger value="activity">Activity</TabsTrigger>
            <TabsTrigger value="community">Community</TabsTrigger>
          </TabsList>

          <TabsContent value="token" className="space-y-6 mt-6">
            {creatorToken && (
              <>
                <Card className="p-6 glass neon-border">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="font-heading text-xl font-semibold">{creatorToken.symbol} Price Chart</h2>
                    <Link href={`/token/${creatorToken.id}`}>
                      <Button variant="outline" size="sm" className="neon-border bg-transparent">
                        View Token
                        <ExternalLink className="w-4 h-4 ml-2" />
                      </Button>
                    </Link>
                  </div>
                  <PriceChart data={priceHistory} height={300} />
                </Card>

                <div className="grid md:grid-cols-2 gap-6">
                  <TokenCard token={creatorToken} />
                  <Card className="p-6 glass neon-border">
                    <h3 className="font-heading text-lg font-semibold mb-4">Quick Actions</h3>
                    <div className="space-y-3">
                      <Link href={`/token/${creatorToken.id}`}>
                        <Button className="w-full bg-gradient-to-r from-primary to-accent glow-primary">
                          Buy {creatorToken.symbol}
                        </Button>
                      </Link>
                      <Link href="/staking">
                        <Button variant="outline" className="w-full neon-border bg-transparent">
                          Stake {creatorToken.symbol}
                        </Button>
                      </Link>
                    </div>
                  </Card>
                </div>
              </>
            )}
          </TabsContent>

          <TabsContent value="activity" className="mt-6">
            <Card className="p-6 glass neon-border">
              <p className="text-muted-foreground text-center py-8">Activity feed coming soon...</p>
            </Card>
          </TabsContent>

          <TabsContent value="community" className="mt-6">
            <Card className="p-6 glass neon-border">
              <p className="text-muted-foreground text-center py-8">Community discussions coming soon...</p>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  )
}
