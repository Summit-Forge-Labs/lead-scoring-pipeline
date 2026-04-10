'use client'

import { useEffect, useRef, useState } from 'react'

interface RadarChartProps {
  intent: number | null
  fit: number | null
  urgency: number | null
}

const SIZE = 220
const CENTER = SIZE / 2
const RADIUS = 80
const AXES = ['INTENT', 'FIT', 'URGENCY']

// Compute axis endpoints (3 axes, 120° apart, starting from top)
function axisPoint(index: number, radius: number) {
  const angle = (index * (2 * Math.PI)) / 3 - Math.PI / 2
  return {
    x: CENTER + radius * Math.cos(angle),
    y: CENTER + radius * Math.sin(angle),
  }
}

function dataPoint(index: number, value: number) {
  return axisPoint(index, (value / 100) * RADIUS)
}

function polygonPoints(values: number[]) {
  return values
    .map((v, i) => {
      const p = dataPoint(i, v)
      return `${p.x},${p.y}`
    })
    .join(' ')
}

export default function RadarChart({ intent, fit, urgency }: RadarChartProps) {
  const [animValues, setAnimValues] = useState([0, 0, 0])
  const rafRef = useRef<number | null>(null)
  const startRef = useRef<number | null>(null)
  const prevTargets = useRef([0, 0, 0])

  const targets = [intent ?? 0, fit ?? 0, urgency ?? 0]

  useEffect(() => {
    const from = [...prevTargets.current]
    const to = targets
    prevTargets.current = to
    const duration = 800

    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    startRef.current = null

    function animate(ts: number) {
      if (!startRef.current) startRef.current = ts
      const progress = Math.min((ts - startRef.current) / duration, 1)
      // ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3)
      const current = from.map((f, i) => f + (to[i] - f) * eased)
      setAnimValues(current)
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(animate)
      }
    }

    rafRef.current = requestAnimationFrame(animate)
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [intent, fit, urgency])

  const rings = [0.25, 0.5, 0.75, 1]

  return (
    <div className="flex flex-col items-center">
      <svg
        width={SIZE}
        height={SIZE}
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        style={{ filter: 'drop-shadow(0 0 8px rgba(34,197,94,0.2))' }}
      >
        {/* Grid rings */}
        {rings.map((r) => (
          <polygon
            key={r}
            points={AXES.map((_, i) => {
              const p = axisPoint(i, r * RADIUS)
              return `${p.x},${p.y}`
            }).join(' ')}
            fill="none"
            stroke="rgba(34,197,94,0.2)"
            strokeWidth="1"
          />
        ))}

        {/* Sweep line (animated rotation around center) */}
        <g style={{ transformOrigin: `${CENTER}px ${CENTER}px` }} className="animate-radar-sweep">
          <line
            x1={CENTER}
            y1={CENTER}
            x2={CENTER}
            y2={CENTER - RADIUS}
            stroke="rgba(34,197,94,0.15)"
            strokeWidth="1"
          />
          {/* Sweep fade gradient */}
          <polygon
            points={[0, 30, 60].map((deg) => {
              const angle = (deg * Math.PI) / 180 - Math.PI / 2
              const p = {
                x: CENTER + RADIUS * Math.cos(angle),
                y: CENTER + RADIUS * Math.sin(angle),
              }
              return `${p.x},${p.y}`
            }).join(' ') + ` ${CENTER},${CENTER}`}
            fill="rgba(34,197,94,0.04)"
          />
        </g>

        {/* Axis lines */}
        {AXES.map((_, i) => {
          const end = axisPoint(i, RADIUS)
          return (
            <line
              key={i}
              x1={CENTER}
              y1={CENTER}
              x2={end.x}
              y2={end.y}
              stroke="rgba(34,197,94,0.4)"
              strokeWidth="1"
            />
          )
        })}

        {/* Data polygon */}
        {animValues.some((v) => v > 0) && (
          <>
            <polygon
              points={polygonPoints(animValues)}
              fill="rgba(34,197,94,0.12)"
              stroke="#22c55e"
              strokeWidth="1.5"
              style={{ filter: 'drop-shadow(0 0 4px rgba(34,197,94,0.5))' }}
            />
            {/* Data point dots */}
            {animValues.map((v, i) => {
              const p = dataPoint(i, v)
              return (
                <circle
                  key={i}
                  cx={p.x}
                  cy={p.y}
                  r="3"
                  fill="#22c55e"
                  style={{ filter: 'drop-shadow(0 0 4px rgba(34,197,94,0.8))' }}
                />
              )
            })}
          </>
        )}

        {/* Axis labels */}
        {AXES.map((label, i) => {
          const p = axisPoint(i, RADIUS + 18)
          return (
            <text
              key={label}
              x={p.x}
              y={p.y}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize="9"
              fontFamily="Inter, sans-serif"
              fontWeight="600"
              letterSpacing="0.08em"
              fill="rgba(34,197,94,0.7)"
            >
              {label}
            </text>
          )
        })}

        {/* Center dot */}
        <circle cx={CENTER} cy={CENTER} r="2" fill="rgba(34,197,94,0.5)" />
      </svg>

      {/* Score readouts */}
      <div className="flex gap-4 mt-2">
        {[
          { label: 'INT', value: intent },
          { label: 'FIT', value: fit },
          { label: 'URG', value: urgency },
        ].map(({ label, value }) => (
          <div key={label} className="text-center">
            <div
              className="text-xs font-mono font-semibold"
              style={{ color: '#22c55e', letterSpacing: '0.05em' }}
            >
              {value !== null ? value : '--'}
            </div>
            <div className="text-[9px] text-zinc-600 uppercase tracking-widest mt-0.5">{label}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
