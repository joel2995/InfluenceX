"use client"
import { useState } from "react"
import { Vote, Users, Coins, Plus, Clock, CheckCircle2, FileText, Wallet, Loader2 } from "lucide-react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { StatCard } from "@/components/ui/stat-card"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useWallet } from "@/lib/wallet-context"
import Link from "next/link"

// Proposal interface for future blockchain integration
interface Proposal {
  id: string
  title: string
  description: string
  status: "active" | "passed" | "rejected"
  votesFor: number
  votesAgainst: number
  endDate: string
  author: string
}

export default function DAOPage() {
  const { isConnected } = useWallet()
  // In the future, fetch proposals from blockchain
  const [proposals] = useState<Proposal[]>([])
  const [loading] = useState(false)

  const activeProposals = proposals.filter((p) => p.status === "active")
  const passedProposals = proposals.filter((p) => p.status === "passed")

  if (!isConnected) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
          <div className="w-20 h-20 mb-6 rounded-full bg-primary/10 flex items-center justify-center">
            <Wallet className="w-10 h-10 text-primary" />
          </div>
          <h1 className="font-heading text-2xl font-bold mb-2">Connect Your Wallet</h1>
          <p className="text-muted-foreground mb-6 max-w-md">
            Connect your wallet to participate in governance and vote on proposals.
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
          <p className="text-muted-foreground">Loading governance data...</p>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-heading text-3xl font-bold mb-1">DAO Governance</h1>
            <p className="text-muted-foreground">Participate in protocol decisions and shape the future</p>
          </div>
          <Button className="bg-gradient-to-r from-primary to-accent glow-primary" disabled>
            <Plus className="w-4 h-4 mr-2" />
            Create Proposal
          </Button>
        </div>

        {/* Stats */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Your Voting Power" value="0" icon={Vote} variant="primary" />
          <StatCard title="Active Proposals" value={activeProposals.length.toString()} icon={Clock} variant="accent" />
          <StatCard title="Total Proposals" value={proposals.length.toString()} icon={Users} />
          <StatCard title="Treasury" value="$0" icon={Coins} variant="secondary" />
        </div>

        {/* Treasury Overview */}
        <Card className="p-6 glass neon-border">
          <h2 className="font-heading text-xl font-semibold mb-6">Treasury Overview</h2>
          <div className="grid sm:grid-cols-3 gap-6">
            <div className="p-4 rounded-lg bg-muted/30">
              <p className="text-sm text-muted-foreground mb-1">Total Value</p>
              <p className="font-mono text-2xl font-bold">$0</p>
            </div>
            <div className="p-4 rounded-lg bg-muted/30">
              <p className="text-sm text-muted-foreground mb-1">Monthly Inflow</p>
              <p className="font-mono text-2xl font-bold text-secondary">+$0</p>
            </div>
            <div className="p-4 rounded-lg bg-muted/30">
              <p className="text-sm text-muted-foreground mb-1">Monthly Outflow</p>
              <p className="font-mono text-2xl font-bold text-destructive">-$0</p>
            </div>
          </div>
        </Card>

        {/* Proposals */}
        <Tabs defaultValue="active">
          <div className="flex items-center justify-between mb-6">
            <TabsList className="bg-muted/30">
              <TabsTrigger value="active" className="gap-2">
                <Clock className="w-4 h-4" />
                Active ({activeProposals.length})
              </TabsTrigger>
              <TabsTrigger value="passed" className="gap-2">
                <CheckCircle2 className="w-4 h-4" />
                Passed ({passedProposals.length})
              </TabsTrigger>
              <TabsTrigger value="all" className="gap-2">
                All ({proposals.length})
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="active" className="space-y-4">
            <Card className="p-12 glass neon-border text-center">
              <div className="flex flex-col items-center">
                <FileText className="w-12 h-12 text-muted-foreground mb-4" />
                <h3 className="font-semibold mb-2">No Active Proposals</h3>
                <p className="text-muted-foreground text-sm max-w-md">
                  There are no active proposals at the moment. Create a new proposal to get started with governance.
                </p>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="passed" className="space-y-4">
            <Card className="p-12 glass neon-border text-center">
              <div className="flex flex-col items-center">
                <CheckCircle2 className="w-12 h-12 text-muted-foreground mb-4" />
                <h3 className="font-semibold mb-2">No Passed Proposals</h3>
                <p className="text-muted-foreground text-sm max-w-md">
                  No proposals have been passed yet. Participate in voting to help shape the protocol.
                </p>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="all" className="space-y-4">
            <Card className="p-12 glass neon-border text-center">
              <div className="flex flex-col items-center">
                <Vote className="w-12 h-12 text-muted-foreground mb-4" />
                <h3 className="font-semibold mb-2">No Proposals Yet</h3>
                <p className="text-muted-foreground text-sm max-w-md">
                  Governance is coming soon. Stay tuned for the ability to create and vote on proposals.
                </p>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  )
}
