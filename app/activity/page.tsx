"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { RefreshCw, Activity, Wallet, Loader2 } from "lucide-react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useWallet } from "@/lib/wallet-context"
import Link from "next/link"
import { cn } from "@/lib/utils"

const filters = ["All", "Launches", "Trades", "Staking", "Proposals", "Rankings"]

// Activity interface for future blockchain integration
interface ActivityEvent {
  id: string
  type: "launch" | "trade" | "stake" | "proposal" | "ranking"
  title: string
  description: string
  timestamp: string
  txHash?: string
}

export default function ActivityPage() {
  const { isConnected } = useWallet()
  const [activeFilter, setActiveFilter] = useState("All")
  const [activities, setActivities] = useState<ActivityEvent[]>([])
  const [loading, setLoading] = useState(false)

  // In the future, fetch real activity from blockchain events
  useEffect(() => {
    if (isConnected) {
      // Placeholder for fetching real blockchain events
      setActivities([])
    }
  }, [isConnected])

  const filteredActivities = activities.filter((activity) => {
    if (activeFilter === "All") return true
    const filterMap: Record<string, string> = {
      Launches: "launch",
      Trades: "trade",
      Staking: "stake",
      Proposals: "proposal",
      Rankings: "ranking",
    }
    return activity.type === filterMap[activeFilter]
  })

  if (!isConnected) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
          <div className="w-20 h-20 mb-6 rounded-full bg-primary/10 flex items-center justify-center">
            <Wallet className="w-10 h-10 text-primary" />
          </div>
          <h1 className="font-heading text-2xl font-bold mb-2">Connect Your Wallet</h1>
          <p className="text-muted-foreground mb-6 max-w-md">
            Connect your wallet to view your activity feed.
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
          <p className="text-muted-foreground">Loading activity feed...</p>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-heading text-3xl font-bold mb-1">Activity Feed</h1>
            <p className="text-muted-foreground">Real-time updates from the InfluenceX ecosystem</p>
          </div>
          <Button variant="outline" className="neon-border gap-2 bg-transparent" disabled>
            <RefreshCw className="w-4 h-4" />
            Refresh
          </Button>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2">
          {filters.map((filter) => (
            <Button
              key={filter}
              variant="outline"
              size="sm"
              onClick={() => setActiveFilter(filter)}
              className={cn(activeFilter === filter ? "bg-primary/20 text-primary border-primary/50" : "border-border")}
            >
              {filter}
            </Button>
          ))}
        </div>

        {/* Activity List - Empty State */}
        <Card className="p-12 glass neon-border text-center">
          <div className="flex flex-col items-center">
            <Activity className="w-12 h-12 text-muted-foreground mb-4" />
            <h3 className="font-semibold mb-2">No Activity Yet</h3>
            <p className="text-muted-foreground text-sm max-w-md">
              Your activity feed is empty. Start trading, staking, or creating tokens to see your activity here.
            </p>
            <div className="flex gap-4 mt-6">
              <Link href="/explore">
                <Button variant="outline" className="neon-border bg-transparent">
                  Explore Tokens
                </Button>
              </Link>
              <Link href="/create">
                <Button className="bg-gradient-to-r from-primary to-accent">
                  Create Token
                </Button>
              </Link>
            </div>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  )
}
