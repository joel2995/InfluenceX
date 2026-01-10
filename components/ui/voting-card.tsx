"use client"

import { motion } from "framer-motion"
import { Clock, CheckCircle2, XCircle, AlertCircle } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import type { Proposal } from "@/lib/types"
import { cn } from "@/lib/utils"
import Link from "next/link"

interface VotingCardProps {
  proposal: Proposal
}

export function VotingCard({ proposal }: VotingCardProps) {
  const totalVotes = proposal.votesFor + proposal.votesAgainst + proposal.votesAbstain
  const forPercent = totalVotes > 0 ? (proposal.votesFor / totalVotes) * 100 : 0
  const againstPercent = totalVotes > 0 ? (proposal.votesAgainst / totalVotes) * 100 : 0
  const quorumPercent = Math.min((totalVotes / proposal.quorum) * 100, 100)

  const statusConfig = {
    active: {
      icon: Clock,
      color: "text-accent",
      bg: "bg-accent/10",
      border: "border-accent/30",
    },
    passed: {
      icon: CheckCircle2,
      color: "text-secondary",
      bg: "bg-secondary/10",
      border: "border-secondary/30",
    },
    rejected: {
      icon: XCircle,
      color: "text-destructive",
      bg: "bg-destructive/10",
      border: "border-destructive/30",
    },
    pending: {
      icon: AlertCircle,
      color: "text-muted-foreground",
      bg: "bg-muted/10",
      border: "border-muted-foreground/30",
    },
  }

  const status = statusConfig[proposal.status]
  const StatusIcon = status.icon

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} whileHover={{ y: -2 }}>
      <Link href={`/dao/proposal/${proposal.id}`}>
        <Card className="p-5 glass neon-border neon-border-hover cursor-pointer">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="outline" className={cn(status.bg, status.color, status.border)}>
                  <StatusIcon className="w-3 h-3 mr-1" />
                  {proposal.status.charAt(0).toUpperCase() + proposal.status.slice(1)}
                </Badge>
              </div>
              <h3 className="font-heading text-lg font-semibold mb-1 truncate">{proposal.title}</h3>
              <p className="text-sm text-muted-foreground line-clamp-2">{proposal.description}</p>
            </div>
          </div>

          {proposal.status === "active" && (
            <>
              <div className="space-y-3 mb-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-secondary">For</span>
                  <span className="font-mono">{forPercent.toFixed(1)}%</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden flex">
                  <div className="h-full bg-secondary" style={{ width: `${forPercent}%` }} />
                  <div className="h-full bg-destructive" style={{ width: `${againstPercent}%` }} />
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>
                    Quorum: {quorumPercent.toFixed(0)}% of {(proposal.quorum / 1000000).toFixed(1)}M
                  </span>
                  <span>Ends: {new Date(proposal.deadline).toLocaleDateString()}</span>
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  size="sm"
                  className="flex-1 bg-secondary/10 hover:bg-secondary/20 text-secondary border border-secondary/30"
                >
                  Vote For
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1 border-destructive/30 text-destructive hover:bg-destructive/10 bg-transparent"
                >
                  Vote Against
                </Button>
              </div>
            </>
          )}

          {proposal.status !== "active" && (
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>Total Votes: {(totalVotes / 1000000).toFixed(2)}M</span>
              <span>
                {forPercent.toFixed(1)}% For / {againstPercent.toFixed(1)}% Against
              </span>
            </div>
          )}
        </Card>
      </Link>
    </motion.div>
  )
}
