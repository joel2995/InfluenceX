"use client"

import { motion } from "framer-motion"
import { Rocket, ArrowLeftRight, Coins, Vote, Trophy, TrendingUp } from "lucide-react"
import Image from "next/image"
import type { Activity } from "@/lib/types"
import { cn } from "@/lib/utils"

interface ActivityItemProps {
  activity: Activity
}

export function ActivityItem({ activity }: ActivityItemProps) {
  const iconConfig = {
    launch: { icon: Rocket, color: "text-primary", bg: "bg-primary/10" },
    trade: { icon: ArrowLeftRight, color: "text-accent", bg: "bg-accent/10" },
    stake: { icon: Coins, color: "text-secondary", bg: "bg-secondary/10" },
    proposal: { icon: Vote, color: "text-chart-4", bg: "bg-chart-4/10" },
    ranking: { icon: Trophy, color: "text-chart-5", bg: "bg-chart-5/10" },
  }

  const config = iconConfig[activity.type]
  const Icon = config.icon

  const timeAgo = (timestamp: string) => {
    const diff = Date.now() - new Date(timestamp).getTime()
    const hours = Math.floor(diff / (1000 * 60 * 60))
    if (hours < 1) return "Just now"
    if (hours < 24) return `${hours}h ago`
    return `${Math.floor(hours / 24)}d ago`
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="flex items-start gap-4 p-4 rounded-lg glass hover:bg-muted/30 transition-colors"
    >
      <div className={cn("p-2 rounded-lg", config.bg)}>
        <Icon className={cn("w-5 h-5", config.color)} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <Image
            src={activity.actor.avatar || "/placeholder.svg"}
            alt={activity.actor.name}
            width={20}
            height={20}
            className="rounded-full"
          />
          <span className="font-medium text-sm">{activity.actor.name}</span>
          <span className="text-xs text-muted-foreground">{timeAgo(activity.timestamp)}</span>
        </div>
        <p className="text-sm text-muted-foreground">{activity.description}</p>
        {activity.value && (
          <div className="flex items-center gap-1 mt-1 text-secondary text-sm font-mono">
            <TrendingUp className="w-3 h-3" />${activity.value.toLocaleString()}
          </div>
        )}
      </div>
    </motion.div>
  )
}
