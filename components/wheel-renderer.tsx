"use client"

import type { WheelPrize } from "@/lib/types"
import { cn } from "@/lib/utils"

type WheelRendererProps = {
  prizes: WheelPrize[]
  size?: number
  rotation?: number // graus
  className?: string
  colors?: string[] // cores das fatias
}

const DEFAULT_COLORS = [
  "#ef4444",
  "#f59e0b",
  "#10b981",
  "#3b82f6",
  "#a855f7",
  "#14b8a6",
  "#f97316",
  "#22c55e",
  "#eab308",
  "#06b6d4",
  "#ec4899",
  "#8b5cf6",
]

export function WheelRenderer({
  prizes,
  size = 340,
  rotation = 0,
  className,
  colors = DEFAULT_COLORS,
}: WheelRendererProps) {
  const radius = size / 2
  const center = { x: radius, y: radius }
  const n = Math.max(1, prizes.length)
  const anglePer = (Math.PI * 2) / n

  function polarToCartesian(cx: number, cy: number, r: number, angle: number) {
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) }
  }

  function makeSlicePath(i: number) {
    const startAngle = i * anglePer - Math.PI / 2
    const endAngle = (i + 1) * anglePer - Math.PI / 2
    const p1 = polarToCartesian(center.x, center.y, radius, startAngle)
    const p2 = polarToCartesian(center.x, center.y, radius, endAngle)
    const largeArc = endAngle - startAngle <= Math.PI ? 0 : 1
    return [
      `M ${center.x} ${center.y}`,
      `L ${p1.x} ${p1.y}`,
      `A ${radius} ${radius} 0 ${largeArc} 1 ${p2.x} ${p2.y}`,
      "Z",
    ].join(" ")
  }

  function labelFor(prize: WheelPrize) {
    if (prize.label) return prize.label
    const amount = prize.amount ?? 0
    if (amount > 0) return `R$ ${amount.toFixed(2)}`
    return "Sem prêmio"
  }

  function textPos(i: number) {
    const midAngle = (i + 0.5) * anglePer - Math.PI / 2
    const r = radius * 0.6
    return polarToCartesian(center.x, center.y, r, midAngle)
  }

  const pointerSize = Math.max(12, Math.floor(size * 0.04))

  return (
    <div className={cn("relative select-none", className)} style={{ width: size, height: size + pointerSize + 6 }}>
      {/* Ponteiro no topo */}
      <svg
        width={pointerSize * 2}
        height={pointerSize + 6}
        className="absolute left-1/2 -translate-x-1/2 -top-1"
        aria-hidden="true"
      >
        <polygon
          points={`${pointerSize},0 ${pointerSize * 2},${pointerSize + 6} 0,${pointerSize + 6}`}
          fill="hsl(var(--foreground))"
        />
      </svg>

      {/* Disco */}
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="mx-auto block drop-shadow"
        style={{
          transform: `rotate(${rotation}deg)`,
          transition: "transform 2.6s cubic-bezier(.2,.9,.15,1)",
        }}
        role="img"
        aria-label="Roleta de prêmios"
      >
        {/* Fundo */}
        <circle cx={center.x} cy={center.y} r={radius} fill="hsl(var(--background))" />

        {/* Fatias */}
        {prizes.map((p, i) => {
          const d = makeSlicePath(i)
          const fill = colors[i % colors.length]
          return <path key={p.id ?? i} d={d} fill={fill} stroke="rgba(255,255,255,0.75)" strokeWidth={1} />
        })}

        {/* Textos centralizados horizontalmente */}
        {prizes.map((p, i) => {
          const pos = textPos(i)
          const label = labelFor(p)
          const words = label.split(" ")
          let line1 = ""
          let line2 = ""
          for (const w of words) {
            if ((line1 + " " + w).trim().length <= 14 && !line2) line1 = (line1 ? line1 + " " : "") + w
            else line2 = (line2 ? line2 + " " : "") + w
          }
          return (
            <g key={`t-${p.id ?? i}`}>
              <text
                x={pos.x}
                y={pos.y - (line2 ? 6 : 0)}
                fill="white"
                fontSize={Math.max(10, size * 0.04)}
                fontWeight={700}
                textAnchor="middle"
                dominantBaseline="middle"
                style={{ paintOrder: "stroke", stroke: "rgba(0,0,0,0.35)", strokeWidth: 2 }}
              >
                {line1}
              </text>
              {line2 ? (
                <text
                  x={pos.x}
                  y={pos.y + 10}
                  fill="white"
                  fontSize={Math.max(9, size * 0.032)}
                  fontWeight={700}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  style={{ paintOrder: "stroke", stroke: "rgba(0,0,0,0.35)", strokeWidth: 2 }}
                >
                  {line2}
                </text>
              ) : null}
            </g>
          )
        })}

        {/* Miolo */}
        <circle
          cx={center.x}
          cy={center.y}
          r={Math.max(22, radius * 0.16)}
          fill="hsl(var(--card))"
          stroke="rgba(255,255,255,0.85)"
        />
        <text
          x={center.x}
          y={center.y}
          textAnchor="middle"
          dominantBaseline="middle"
          fill="hsl(var(--foreground))"
          fontWeight={800}
          fontSize={Math.max(12, size * 0.06)}
        >
          {"Roleta"}
        </text>
      </svg>
    </div>
  )
}

export default WheelRenderer
