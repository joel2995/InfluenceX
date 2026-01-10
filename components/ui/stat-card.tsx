"use client"

import { motion } from "framer-motion"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import type { LucideIcon } from "lucide-react"

interface StatCardProps {
  title: string
  value: string | number
  change?: number
  icon?: LucideIcon
  variant?: "default" | "primary" | "secondary" | "accent"
}

export function StatCard({ title, value, change, icon: Icon, variant = "default" }: StatCardProps) {
  const variantStyles = {
    default: "neon-border",
    primary: "border-primary/50 glow-primary",
    secondary: "border-secondary/50 glow-secondary",
    accent: "border-accent/50 glow-accent",
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
      <Card className={cn("p-5 glass", variantStyles[variant])}>
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="font-mono text-2xl font-bold">{value}</p>
            {change !== undefined && (
              <p className={cn("text-sm font-mono", change >= 0 ? "text-secondary" : "text-destructive")}>
                {change >= 0 ? "+" : ""}
                {change.toFixed(2)}%
              </p>
            )}
          </div>
          {Icon && (
            <div
              className={cn(
                "p-2 rounded-lg",
                variant === "primary" && "bg-primary/10 text-primary",
                variant === "secondary" && "bg-secondary/10 text-secondary",
                variant === "accent" && "bg-accent/10 text-accent",
                variant === "default" && "bg-muted text-muted-foreground",
              )}
            >
              <Icon className="w-5 h-5" />
            </div>
          )}
        </div>
      </Card>
    </motion.div>
  )
}
