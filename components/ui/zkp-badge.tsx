"use client"

import { ShieldCheck, ShieldAlert } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

interface ZKPBadgeProps {
  verified: boolean
  score?: number
  showScore?: boolean
  size?: "sm" | "md" | "lg"
}

export function ZKPBadge({ verified, score, showScore = false, size = "md" }: ZKPBadgeProps) {
  const sizeConfig = {
    sm: "h-5 text-xs px-2",
    md: "h-6 text-sm px-3",
    lg: "h-8 text-base px-4",
  }

  const iconSize = {
    sm: "w-3 h-3",
    md: "w-4 h-4",
    lg: "w-5 h-5",
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Badge
            variant="outline"
            className={cn(
              sizeConfig[size],
              "gap-1.5 font-medium",
              verified
                ? "border-secondary/50 text-secondary bg-secondary/10"
                : "border-muted-foreground/30 text-muted-foreground bg-muted/10",
            )}
          >
            {verified ? <ShieldCheck className={iconSize[size]} /> : <ShieldAlert className={iconSize[size]} />}
            {showScore && score !== undefined ? (
              <span className="font-mono">{score}</span>
            ) : verified ? (
              "Verified"
            ) : (
              "Unverified"
            )}
          </Badge>
        </TooltipTrigger>
        <TooltipContent className="glass-strong">
          <p>
            {verified
              ? "ZKP Identity Verified - This user has proven their identity without revealing personal data"
              : "Identity not yet verified via ZKP"}
          </p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
