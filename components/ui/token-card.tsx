"use client"

import Link from "next/link"
import Image from "next/image"
import { motion } from "framer-motion"
import { TrendingUp, TrendingDown, Users, Zap } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { Token } from "@/lib/types"
import { cn } from "@/lib/utils"

interface TokenCardProps {
  token: Token
  variant?: "default" | "compact"
}

export function TokenCard({ token, variant = "default" }: TokenCardProps) {
  const isPositive = token.priceChange24h >= 0

  if (variant === "compact") {
    return (
      <Link href={`/token/${token.id}`}>
        <Card className="p-4 glass neon-border neon-border-hover transition-all duration-300 cursor-pointer group">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Image
                src={token.logo || "/placeholder.svg"}
                alt={token.name}
                width={40}
                height={40}
                className="rounded-full"
              />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-heading font-semibold truncate">{token.symbol}</span>
                {token.creator.verified && <Zap className="w-3 h-3 text-secondary" />}
              </div>
              <p className="text-sm text-muted-foreground truncate">{token.name}</p>
            </div>
            <div className="text-right">
              <p className="font-mono font-semibold">${token.price.toFixed(2)}</p>
              <p
                className={cn(
                  "text-sm font-mono flex items-center justify-end gap-1",
                  isPositive ? "text-secondary" : "text-destructive",
                )}
              >
                {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                {isPositive ? "+" : ""}
                {token.priceChange24h.toFixed(1)}%
              </p>
            </div>
          </div>
        </Card>
      </Link>
    )
  }

  return (
    <Link href={`/token/${token.id}`}>
      <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
        <Card className="p-5 glass neon-border neon-border-hover transition-all duration-300 cursor-pointer group overflow-hidden">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="relative">
                <Image
                  src={token.logo || "/placeholder.svg"}
                  alt={token.name}
                  width={48}
                  height={48}
                  className="rounded-full"
                />
                <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-card flex items-center justify-center border border-border">
                  {token.creator.verified ? (
                    <Zap className="w-3 h-3 text-secondary" />
                  ) : (
                    <Users className="w-3 h-3 text-muted-foreground" />
                  )}
                </div>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-heading font-semibold">{token.symbol}</h3>
                  <Badge variant="outline" className="text-xs border-primary/30 text-primary">
                    {token.category}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">{token.name}</p>
              </div>
            </div>
            <div
              className={cn(
                "flex items-center gap-1 px-2 py-1 rounded-full text-xs font-mono",
                isPositive ? "bg-secondary/10 text-secondary" : "bg-destructive/10 text-destructive",
              )}
            >
              {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              {isPositive ? "+" : ""}
              {token.priceChange24h.toFixed(1)}%
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-end justify-between">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Price</p>
                <p className="font-mono text-2xl font-bold">${token.price.toFixed(2)}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground mb-1">Market Cap</p>
                <p className="font-mono text-sm">${(token.marketCap / 1000000).toFixed(1)}M</p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-border">
              <div className="flex items-center gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">Influence</p>
                  <p className="font-mono text-sm text-primary">{token.influenceScore}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Trust</p>
                  <p className="font-mono text-sm text-secondary">{token.trustScore}</p>
                </div>
              </div>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Users className="w-3 h-3" />
                {token.holders.toLocaleString()}
              </div>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-border">
            <Button className="w-full bg-primary/10 hover:bg-primary/20 text-primary border border-primary/30">
              Buy {token.symbol}
            </Button>
          </div>
        </Card>
      </motion.div>
    </Link>
  )
}
