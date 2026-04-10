'use client'

import type { ReasoningChunk, Scores, AnalysisResult } from '@/types'
import ReasoningFeed from './ReasoningFeed'
import RadarChart from './RadarChart'
import ResultCard from './ResultCard'

interface AnalysisPanelProps {
  isStreaming: boolean
  reasoning: ReasoningChunk[]
  scores: Scores
  result: AnalysisResult | null
}

export default function AnalysisPanel({
  isStreaming,
  reasoning,
  scores,
  result,
}: AnalysisPanelProps) {
  return (
    <div className="flex flex-col gap-5 h-full animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div
          className="text-[9px] uppercase tracking-widest text-zinc-500"
          style={{ letterSpacing: '0.12em' }}
        >
          Analysis Pipeline
        </div>
        {isStreaming && (
          <div className="flex items-center gap-1.5">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ background: '#22c55e' }} />
              <span className="relative inline-flex rounded-full h-2 w-2" style={{ background: '#22c55e' }} />
            </span>
            <span className="text-[9px] uppercase tracking-widest" style={{ color: '#22c55e' }}>
              Live
            </span>
          </div>
        )}
      </div>

      {/* Main analysis grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Reasoning feed — takes 2/3 */}
        <div className="lg:col-span-2">
          <ReasoningFeed lines={reasoning} scores={scores} isStreaming={isStreaming} />
        </div>

        {/* Radar chart — takes 1/3 */}
        <div className="metal-panel p-5 flex flex-col items-center justify-center gap-3">
          <div
            className="text-[9px] uppercase tracking-widest text-zinc-600 self-start"
            style={{ letterSpacing: '0.12em' }}
          >
            Signal Radar
          </div>
          <RadarChart
            intent={scores.intent}
            fit={scores.fit}
            urgency={scores.urgency}
          />
        </div>
      </div>

      {/* Result card */}
      {result && <ResultCard result={result} />}
    </div>
  )
}
