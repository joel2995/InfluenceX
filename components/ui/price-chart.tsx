"use client"

import { Area, AreaChart, ResponsiveContainer, XAxis, YAxis, Tooltip, ReferenceLine, TooltipProps } from "recharts"
import type { Payload } from "recharts/types/component/DefaultTooltipContent"
import { useState } from "react"

interface PriceChartProps {
  data: Array<{ date: string; price: number; volume?: number }>
  height?: number
  showVolume?: boolean
}

export function PriceChart({ data, height = 300, showVolume = false }: PriceChartProps) {
  const [activeIndex, setActiveIndex] = useState<number>(-1)

  const CustomTooltip = (props: any) => {
    const { active, payload, label } = props
    if (!active || !payload || payload.length === 0) return null
    const p = payload[0]
    const point = data[payload[0]?.payloadIndex ?? 0]
    return (
      <div className="p-2 rounded-md" style={{ background: "#111214", border: "1px solid rgba(58,58,64,0.6)", color: "#fff" }}>
        <div className="text-xs text-gray-400">{label}</div>
        <div className="font-mono text-white">{`$${p.value?.toFixed ? p.value.toFixed(6) : p.value}`}</div>
        {point?.volume !== undefined && (
          <div className="text-xs text-gray-400">Volume: <span className="font-mono text-white">{point.volume}</span></div>
        )}
      </div>
    )
  }
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} onMouseMove={(e) => setActiveIndex(Number(e?.activeTooltipIndex ?? -1))} onMouseLeave={() => setActiveIndex(-1)}>
          <defs>
            <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6c5ce7" stopOpacity={0.4} />
              <stop offset="100%" stopColor="#6c5ce7" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="priceStroke" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#00ffcc" />
              <stop offset="50%" stopColor="#6c5ce7" />
              <stop offset="100%" stopColor="#ff6ec7" />
            </linearGradient>
          </defs>
          <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: "#a0a0a0", fontSize: 12 }} />
          <YAxis axisLine={false} tickLine={false} tick={{ fill: "#a0a0a0", fontSize: 12 }} domain={["auto", "auto"]} />
          <Tooltip
            contentStyle={{
              backgroundColor: "#1b1c1f",
              border: "1px solid #2a2b2f",
              borderRadius: "8px",
              boxShadow: "0 0 20px rgba(108, 92, 231, 0.2)",
            }}
            labelStyle={{ color: "#fff" }}
            itemStyle={{ color: "#6c5ce7" }}
            content={<CustomTooltip />}
          />
          {activeIndex >= 0 && data[activeIndex] && (
            <ReferenceLine x={data[activeIndex].date} stroke="#6c5ce7" strokeWidth={1} strokeDasharray="4 4" />
          )}
          {/* Add a faint stroke under the main line to create glow */}
          <Area type="natural" dataKey="price" stroke="url(#priceStroke)" strokeWidth={3} fillOpacity={0} dot={false} activeDot={{ r: 6 }} isAnimationActive={true} animationBegin={100} animationDuration={900} />
          <Area type="natural" dataKey="price" stroke="#6c5ce7" strokeWidth={2} fill="url(#priceGradient)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
