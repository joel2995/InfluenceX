"use client"

import { Area, AreaChart, ResponsiveContainer, XAxis, YAxis, Tooltip, ReferenceLine, ReferenceDot } from "recharts"

interface BondingCurveChartProps {
  data: Array<{ supply: number; price: number }>
  currentSupply?: number
  height?: number
}

export function BondingCurveChart({ data, currentSupply = 4500000, height = 250 }: BondingCurveChartProps) {
  const currentPrice = data.find((d) => d.supply >= currentSupply)?.price || 2.45

  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="bondingGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#00e6a8" stopOpacity={0.4} />
              <stop offset="100%" stopColor="#00e6a8" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis
            dataKey="supply"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#a0a0a0", fontSize: 10 }}
            tickFormatter={(value) => `${(value / 1000000).toFixed(0)}M`}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#a0a0a0", fontSize: 10 }}
            tickFormatter={(value) => `$${value}`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#1b1c1f",
              border: "1px solid #2a2b2f",
              borderRadius: "8px",
            }}
            formatter={(value: number) => [`$${value.toFixed(2)}`, "Price"]}
            labelFormatter={(label) => `Supply: ${(label / 1000000).toFixed(1)}M`}
          />
          <Area type="monotone" dataKey="price" stroke="#00e6a8" strokeWidth={2} fill="url(#bondingGradient)" />
          <ReferenceLine x={currentSupply} stroke="#6c5ce7" strokeDasharray="5 5" />
          <ReferenceDot x={currentSupply} y={currentPrice} r={6} fill="#6c5ce7" stroke="#fff" strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
