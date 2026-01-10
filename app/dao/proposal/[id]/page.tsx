"use client"

import { useState } from "react"
import { useParams } from "next/navigation"
import { ArrowLeft, Clock, CheckCircle2, XCircle, Users, ThumbsUp, ThumbsDown, Minus } from "lucide-react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { mockProposals } from "@/lib/mock-data"
import Link from "next/link"
import Image from "next/image"
import { cn } from "@/lib/utils"

export default function ProposalDetailPage() {
  const params = useParams()
  const proposal = mockProposals.find((p) => p.id === params.id) || mockProposals[0]
  const [selectedVote, setSelectedVote] = useState<"for" | "against" | "abstain" | null>(null)

  const totalVotes = proposal.votesFor + proposal.votesAgainst + proposal.votesAbstain
  const forPercent = totalVotes > 0 ? (proposal.votesFor / totalVotes) * 100 : 0
  const againstPercent = totalVotes > 0 ? (proposal.votesAgainst / totalVotes) * 100 : 0
  const abstainPercent = totalVotes > 0 ? (proposal.votesAbstain / totalVotes) * 100 : 0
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
      icon: Clock,
      color: "text-muted-foreground",
      bg: "bg-muted/10",
      border: "border-muted-foreground/30",
    },
  }

  const status = statusConfig[proposal.status]
  const StatusIcon = status.icon

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Back Button */}
        <Link href="/dao">
          <Button variant="ghost" className="gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back to Governance
          </Button>
        </Link>

        {/* Header */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <Badge variant="outline" className={cn(status.bg, status.color, status.border)}>
              <StatusIcon className="w-3 h-3 mr-1" />
              {proposal.status.charAt(0).toUpperCase() + proposal.status.slice(1)}
            </Badge>
            <span className="text-sm text-muted-foreground">Proposal #{proposal.id}</span>
          </div>
          <h1 className="font-heading text-3xl font-bold">{proposal.title}</h1>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Image
                src={proposal.creator.avatar || "/placeholder.svg"}
                alt={proposal.creator.name}
                width={24}
                height={24}
                className="rounded-full"
              />
              <span>by {proposal.creator.name}</span>
            </div>
            <span>Created {new Date(proposal.createdAt).toLocaleDateString()}</span>
            <span>Ends {new Date(proposal.deadline).toLocaleDateString()}</span>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Description */}
            <Card className="p-6 glass neon-border">
              <h2 className="font-heading text-lg font-semibold mb-4">Description</h2>
              <p className="text-muted-foreground leading-relaxed">{proposal.description}</p>
              <p className="text-muted-foreground leading-relaxed mt-4">
                This proposal has been carefully considered by the community and aims to improve the overall ecosystem.
                The implementation will be carried out in phases to ensure stability and proper testing.
              </p>
            </Card>

            {/* Voting Results */}
            <Card className="p-6 glass neon-border">
              <h2 className="font-heading text-lg font-semibold mb-6">Voting Results</h2>

              <div className="space-y-6">
                {/* For */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <ThumbsUp className="w-4 h-4 text-secondary" />
                      <span className="font-medium">For</span>
                    </div>
                    <span className="font-mono">
                      {(proposal.votesFor / 1000000).toFixed(2)}M ({forPercent.toFixed(1)}%)
                    </span>
                  </div>
                  <Progress value={forPercent} className="h-3 bg-muted/30" />
                </div>

                {/* Against */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <ThumbsDown className="w-4 h-4 text-destructive" />
                      <span className="font-medium">Against</span>
                    </div>
                    <span className="font-mono">
                      {(proposal.votesAgainst / 1000000).toFixed(2)}M ({againstPercent.toFixed(1)}%)
                    </span>
                  </div>
                  <div className="h-3 bg-muted/30 rounded-full overflow-hidden">
                    <div className="h-full bg-destructive" style={{ width: `${againstPercent}%` }} />
                  </div>
                </div>

                {/* Abstain */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Minus className="w-4 h-4 text-muted-foreground" />
                      <span className="font-medium">Abstain</span>
                    </div>
                    <span className="font-mono">
                      {(proposal.votesAbstain / 1000000).toFixed(2)}M ({abstainPercent.toFixed(1)}%)
                    </span>
                  </div>
                  <div className="h-3 bg-muted/30 rounded-full overflow-hidden">
                    <div className="h-full bg-muted-foreground" style={{ width: `${abstainPercent}%` }} />
                  </div>
                </div>

                {/* Quorum */}
                <div className="pt-4 border-t border-border">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">Quorum Progress</span>
                    <span className="text-sm font-mono">
                      {(totalVotes / 1000000).toFixed(2)}M / {(proposal.quorum / 1000000).toFixed(1)}M required
                    </span>
                  </div>
                  <Progress value={quorumPercent} className="h-2" />
                </div>
              </div>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Cast Vote */}
            {proposal.status === "active" && (
              <Card className="p-6 glass gradient-border">
                <h3 className="font-heading text-lg font-semibold mb-4">Cast Your Vote</h3>
                <div className="space-y-3 mb-6">
                  <button
                    onClick={() => setSelectedVote("for")}
                    className={cn(
                      "w-full p-4 rounded-lg border transition-all flex items-center gap-3",
                      selectedVote === "for"
                        ? "border-secondary bg-secondary/10"
                        : "border-border hover:border-secondary/50",
                    )}
                  >
                    <ThumbsUp className="w-5 h-5 text-secondary" />
                    <span className="font-medium">Vote For</span>
                  </button>
                  <button
                    onClick={() => setSelectedVote("against")}
                    className={cn(
                      "w-full p-4 rounded-lg border transition-all flex items-center gap-3",
                      selectedVote === "against"
                        ? "border-destructive bg-destructive/10"
                        : "border-border hover:border-destructive/50",
                    )}
                  >
                    <ThumbsDown className="w-5 h-5 text-destructive" />
                    <span className="font-medium">Vote Against</span>
                  </button>
                  <button
                    onClick={() => setSelectedVote("abstain")}
                    className={cn(
                      "w-full p-4 rounded-lg border transition-all flex items-center gap-3",
                      selectedVote === "abstain"
                        ? "border-muted-foreground bg-muted/30"
                        : "border-border hover:border-muted-foreground/50",
                    )}
                  >
                    <Minus className="w-5 h-5 text-muted-foreground" />
                    <span className="font-medium">Abstain</span>
                  </button>
                </div>
                <Button
                  disabled={!selectedVote}
                  className="w-full bg-gradient-to-r from-primary to-accent glow-primary"
                >
                  Submit Vote
                </Button>
                <p className="text-xs text-muted-foreground text-center mt-3">Your voting power: 125,000 tokens</p>
              </Card>
            )}

            {/* Info */}
            <Card className="p-6 glass neon-border">
              <h3 className="font-heading text-lg font-semibold mb-4">Proposal Info</h3>
              <div className="space-y-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Voters</span>
                  <span className="font-mono flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    1,234
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Time Remaining</span>
                  <span className="font-mono">3d 14h 22m</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Snapshot Block</span>
                  <span className="font-mono">18,234,567</span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
