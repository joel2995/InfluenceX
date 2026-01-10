"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Search, TrendingUp, Sparkles, Clock, Shield, Coins, LayoutGrid, List, Loader2, RefreshCw } from "lucide-react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { cn, formatNumber } from "@/lib/utils"
import { getAllTokens, type TokenData } from "@/lib/web3/tokenService"
import { isTokenDeleted } from "@/lib/web3/tokenManagement"
import Link from "next/link"

const filters = [
  { id: "all", label: "All Tokens", icon: Coins },
  { id: "trending", label: "Trending", icon: TrendingUp },
  { id: "new", label: "New Tokens", icon: Sparkles },
  { id: "influence", label: "Top Influence", icon: Shield },
]

const categories = ["All", "Creator", "Influencer", "Brand", "Community"]

export default function ExplorePage() {
  const [search, setSearch] = useState("")
  const [activeFilter, setActiveFilter] = useState("all")
  const [category, setCategory] = useState("All")
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [tokens, setTokens] = useState<TokenData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchTokens = async () => {
    setLoading(true)
    setError(null)
    try {
      const allTokens = await getAllTokens()
      setTokens(allTokens)
    } catch (err) {
      console.error("Error fetching tokens:", err)
      setError("Failed to load tokens from blockchain")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTokens()
  }, [])

  const filteredTokens = tokens.filter((token) => {
    // Filter out deleted tokens
    if (isTokenDeleted(token.address)) return false
    
    const matchesSearch =
      token.name.toLowerCase().includes(search.toLowerCase()) ||
      token.symbol.toLowerCase().includes(search.toLowerCase())
    const matchesCategory = category === "All" || token.metadata?.category === category
    return matchesSearch && matchesCategory
  })

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-heading text-3xl font-bold mb-1">Explore Tokens</h1>
            <p className="text-muted-foreground">Discover and trade creator influence tokens on the blockchain</p>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={fetchTokens}
            disabled={loading}
            className="gap-2"
          >
            <RefreshCw className={cn("w-4 h-4", loading && "animate-spin")} />
            Refresh
          </Button>
        </div>

        {/* Search & Filters */}
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="Search tokens by name or symbol..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 bg-muted/30 border-border"
            />
          </div>
          <div className="flex gap-3">
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="w-40 bg-muted/30 border-border">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent className="glass-strong border-border">
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="flex border border-border rounded-lg overflow-hidden">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setViewMode("grid")}
                className={cn("rounded-none", viewMode === "grid" && "bg-primary/20 text-primary")}
              >
                <LayoutGrid className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setViewMode("list")}
                className={cn("rounded-none", viewMode === "list" && "bg-primary/20 text-primary")}
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {filters.map((filter) => {
            const Icon = filter.icon
            return (
              <Button
                key={filter.id}
                variant="outline"
                size="sm"
                onClick={() => setActiveFilter(filter.id)}
                className={cn(
                  "gap-2",
                  activeFilter === filter.id ? "bg-primary/20 text-primary border-primary/50" : "border-border",
                )}
              >
                <Icon className="w-4 h-4" />
                {filter.label}
              </Button>
            )
          })}
        </div>

        {/* Results */}
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">Showing {filteredTokens.length} tokens</p>
          <Select defaultValue="volume">
            <SelectTrigger className="w-40 bg-muted/30 border-border">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent className="glass-strong border-border">
              <SelectItem value="volume">Volume</SelectItem>
              <SelectItem value="price">Price</SelectItem>
              <SelectItem value="change">24h Change</SelectItem>
              <SelectItem value="marketcap">Market Cap</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Token Grid */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
            <p className="text-muted-foreground">Loading tokens from blockchain...</p>
          </div>
        ) : error ? (
          <div className="text-center py-20">
            <p className="text-destructive mb-4">{error}</p>
            <Button onClick={fetchTokens} variant="outline">
              Try Again
            </Button>
          </div>
        ) : filteredTokens.length > 0 ? (
          <div className={cn("grid gap-6", viewMode === "grid" ? "sm:grid-cols-2 lg:grid-cols-3" : "grid-cols-1")}>
            {filteredTokens.map((token, i) => (
              <motion.div
                key={token.address}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <BlockchainTokenCard token={token} variant={viewMode} />
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <Coins className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-heading text-xl font-semibold mb-2">No Tokens Found</h3>
            <p className="text-muted-foreground mb-6">
              {tokens.length === 0 
                ? "No tokens have been created on the platform yet. Be the first!"
                : "No tokens match your search criteria"
              }
            </p>
            <Link href="/create">
              <Button className="bg-gradient-to-r from-primary to-accent glow-primary">
                Create First Token
              </Button>
            </Link>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}

// Blockchain Token Card Component
function BlockchainTokenCard({ token, variant }: { token: TokenData; variant: "grid" | "list" }) {
  if (variant === "list") {
    return (
      <Link href={`/token/${token.address}`}>
        <Card className="p-4 glass neon-border hover:neon-border-hover transition-all cursor-pointer">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold text-lg">
                {token.symbol.slice(0, 2)}
              </div>
              <div>
                <h3 className="font-heading font-semibold">{token.name}</h3>
                <p className="text-sm text-muted-foreground">{token.symbol}</p>
              </div>
            </div>
            <div className="flex items-center gap-8">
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
                <p className="text-sm text-muted-foreground">Market Cap</p>
                <p className="font-mono">${formatNumber(Math.round(token.marketCap || 0))}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Holders</p>
                <p className="font-mono">{formatNumber(token.holders || 0)}</p>
              </div>
            </div>
          </div>
        </Card>
      </Link>
    )
  }

  return (
    <Link href={`/token/${token.address}`}>
      <Card className="p-6 glass neon-border hover:neon-border-hover transition-all cursor-pointer h-full">
        <div className="flex items-start justify-between mb-4">
          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold text-xl">
            {token.symbol.slice(0, 2)}
          </div>
          <div className={cn(
            "px-2 py-1 rounded text-xs font-medium",
            (token.priceChange24h || 0) >= 0 
              ? "bg-secondary/20 text-secondary" 
              : "bg-destructive/20 text-destructive"
          )}>
            {(token.priceChange24h || 0) >= 0 ? "+" : ""}{token.priceChange24h?.toFixed(2) || "0.00"}%
          </div>
        </div>

        <h3 className="font-heading text-lg font-semibold mb-1">{token.name}</h3>
        <p className="text-sm text-muted-foreground mb-4">{token.symbol}</p>

        {token.metadata?.description && (
          <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
            {token.metadata.description}
          </p>
        )}

        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
          <div>
            <p className="text-xs text-muted-foreground">Price</p>
            <p className="font-mono font-semibold">${token.price?.toFixed(4) || "0.00"}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Market Cap</p>
            <p className="font-mono font-semibold">${formatNumber(Math.round(token.marketCap || 0))}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Volume 24h</p>
            <p className="font-mono text-sm">${formatNumber(Math.round(token.volume24h || 0))}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Holders</p>
            <p className="font-mono text-sm">{formatNumber(token.holders || 0)}</p>
          </div>
        </div>

        {token.metadata?.category && (
          <div className="mt-4 pt-4 border-t border-border">
            <span className="px-2 py-1 rounded bg-primary/10 text-primary text-xs">
              {token.metadata.category}
            </span>
          </div>
        )}
      </Card>
    </Link>
  )
}
