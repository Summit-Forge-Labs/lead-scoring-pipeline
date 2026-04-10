'use client'

import { useEffect, useRef, useState } from 'react'
import type { ReasoningChunk, Scores } from '@/types'

interface ReasoningFeedProps {
  lines: ReasoningChunk[]
  scores: Scores
  isStreaming: boolean
}

const TAG_COLORS: Record<string, string> = {
  SIGNAL: '#71717a',
  INTENT: '#c9a84c',
  FIT: '#cad2dd',
  URGENCY: '#b87333',
}

interface ProgressBarProps {
  label: string
  value: number | null
  color: string
}

function ProgressBar({ label, value, color }: ProgressBarProps) {
  const [displayWidth, setDisplayWidth] = useState(0)

  useEffect(() => {
    if (value === null) return
    // Slight delay so CSS transition fires
    const t = setTimeout(() => setDisplayWidth(value), 50)
    return () => clearTimeout(t)
  }, [value])

  if (value === null) return null

  return (
    <div className="progress-bar-container">
      <span
        className="text-[10px] uppercase tracking-widest font-semibold w-16 shrink-0"
        style={{ color, fontFamily: 'JetBrains Mono, monospace' }}
      >
        {label}
      </span>
      <div className="progress-bar-track flex-1">
        <div
          className="progress-bar-fill"
          style={{
            width: `${displayWidth}%`,
            background: `linear-gradient(90deg, ${color}88, ${color})`,
            transition: 'width 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)',
          }}
        />
      </div>
      <span
        className="text-xs font-mono font-bold w-8 text-right shrink-0"
        style={{ color }}
      >
        {value}
      </span>
    </div>
  )
}

interface TypedLineProps {
  tag: string
  text: string
  onComplete?: () => void
}

function TypedLine({ tag, text, onComplete }: TypedLineProps) {
  const [displayed, setDisplayed] = useState('')
  const [done, setDone] = useState(false)

  useEffect(() => {
    let i = 0
    setDisplayed('')
    setDone(false)

    const interval = setInterval(() => {
      if (i >= text.length) {
        clearInterval(interval)
        setDone(true)
        onComplete?.()
        return
      }
      setDisplayed(text.slice(0, i + 1))
      i++
    }, 18)

    return () => clearInterval(interval)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text])

  const color = TAG_COLORS[tag] ?? '#71717a'

  return (
    <div className="reasoning-line font-mono">
      <span
        className="shrink-0 font-semibold text-[11px] px-1.5 py-0.5 rounded"
        style={{
          color,
          background: `${color}18`,
          border: `1px solid ${color}30`,
          letterSpacing: '0.05em',
        }}
      >
        [{tag}]
      </span>
      <span className="text-zinc-500 shrink-0">→</span>
      <span className="text-zinc-300 text-[11px] leading-relaxed">
        {displayed}
        {!done && <span className="typing-cursor" />}
      </span>
    </div>
  )
}

export default function ReasoningFeed({ lines, scores, isStreaming }: ReasoningFeedProps) {
  const feedRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (feedRef.current) {
      feedRef.current.scrollTop = feedRef.current.scrollHeight
    }
  }, [lines])

  const hasAnyScore = scores.intent !== null || scores.fit !== null || scores.urgency !== null

  return (
    <div className="flex flex-col gap-3 h-full">
      {/* Reasoning lines */}
      <div
        ref={feedRef}
        className="metal-panel-alt p-4 overflow-y-auto flex-1 min-h-[180px]"
        style={{ fontFamily: 'JetBrains Mono, monospace' }}
      >
        <div className="flex flex-col gap-1">
          {lines.length === 0 && isStreaming && (
            <div className="text-zinc-600 text-[11px] font-mono typing-cursor">
              Initializing analysis
            </div>
          )}
          {lines.map((line, i) => (
            <TypedLine key={i} tag={line.tag} text={line.text} />
          ))}
        </div>
      </div>

      {/* Dimension scores */}
      {hasAnyScore && (
        <div className="metal-panel-alt p-4 space-y-3">
          <div
            className="text-[9px] uppercase tracking-widest text-zinc-600 mb-3"
            style={{ letterSpacing: '0.12em' }}
          >
            Dimension Scores
          </div>
          <ProgressBar label="Intent" value={scores.intent} color="#c9a84c" />
          <ProgressBar label="Fit" value={scores.fit} color="#cad2dd" />
          <ProgressBar label="Urgency" value={scores.urgency} color="#b87333" />
        </div>
      )}
    </div>
  )
}
