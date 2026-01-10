"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"

interface ScoreRingProps {
  score: number
  maxScore?: number
  size?: "sm" | "md" | "lg"
  label?: string
  variant?: "primary" | "secondary" | "accent"
}

export function ScoreRing({ score, maxScore = 100, size = "md", label, variant = "primary" }: ScoreRingProps) {
  const [mounted, setMounted] = useState(false)
  const percentage = (score / maxScore) * 100

  useEffect(() => {
    setMounted(true)
  }, [])

  const sizeConfig = {
    sm: { width: 80, strokeWidth: 6, fontSize: "text-lg" },
    md: { width: 120, strokeWidth: 8, fontSize: "text-2xl" },
    lg: { width: 160, strokeWidth: 10, fontSize: "text-4xl" },
  }

  const config = sizeConfig[size]
  const radius = (config.width - config.strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (percentage / 100) * circumference

  const colorConfig = {
    primary: {
      stroke: "#6c5ce7",
      glow: "drop-shadow(0 0 10px rgba(108, 92, 231, 0.5))",
    },
    secondary: {
      stroke: "#00e6a8",
      glow: "drop-shadow(0 0 10px rgba(0, 230, 168, 0.5))",
    },
    accent: {
      stroke: "#4f9bff",
      glow: "drop-shadow(0 0 10px rgba(79, 155, 255, 0.5))",
    },
  }

  const colors = colorConfig[variant]

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: config.width, height: config.width }}>
        <svg width={config.width} height={config.width} className="transform -rotate-90">
          {/* Background circle */}
          <circle
            cx={config.width / 2}
            cy={config.width / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={config.strokeWidth}
            className="text-muted/30"
          />
          {/* Progress circle */}
          <motion.circle
            cx={config.width / 2}
            cy={config.width / 2}
            r={radius}
            fill="none"
            stroke={colors.stroke}
            strokeWidth={config.strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{
              strokeDashoffset: mounted ? strokeDashoffset : circumference,
            }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            style={{ filter: colors.glow }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center flex-col">
          <span className={cn("font-mono font-bold", config.fontSize)}>{score}</span>
        </div>
      </div>
      {label && <span className="text-sm text-muted-foreground font-medium">{label}</span>}
    </div>
  )
}
