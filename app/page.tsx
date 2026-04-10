'use client'

import { useCallback, useState } from 'react'
import LeadForm from '@/components/LeadForm'
import AnalysisPanel from '@/components/AnalysisPanel'
import LeadQueue from '@/components/LeadQueue'
import type {
  LeadInput,
  ReasoningChunk,
  Scores,
  AnalysisResult,
  QueueEntry,
  StreamChunk,
} from '@/types'

// Initial mock queue entries
const MOCK_QUEUE: QueueEntry[] = [
  {
    id: 'mock-1',
    lead: {
      name: 'David Kim',
      company: 'NovaTech',
      email: 'd.kim@novatech.io',
      companySize: '51-200',
      industry: 'B2B SaaS',
      message: 'We need to automate our onboarding flow. Currently 100% manual.',
      timeline: '1-3 months',
    },
    reasoning: [
      { type: 'reasoning', tag: 'SIGNAL', text: 'Mid-market SaaS company — strong automation candidate' },
      { type: 'reasoning', tag: 'INTENT', text: 'Explicit automation need identified in message' },
      { type: 'reasoning', tag: 'FIT', text: 'B2B SaaS — ideal ICP for automation services' },
      { type: 'reasoning', tag: 'URGENCY', text: '1-3 month timeline — moderate urgency' },
    ],
    scores: { intent: 78, fit: 85, urgency: 55 },
    result: {
      composite: 76,
      tier: 'HOT',
      verdict: 'Strong mid-market SaaS lead with clear automation pain and explicit buying intent.',
      emailDraft:
        'Subject: Automating NovaTech\'s onboarding — quick question\n\nHi David,\n\nThanks for reaching out. A 100% manual onboarding flow is a real bottleneck at your growth stage — I\'ve seen it become a serious scaling issue around the 150-200 customer mark.\n\nWe\'ve built automated onboarding pipelines for several B2B SaaS companies that cut manual effort by 80%+ while improving activation rates.\n\nWould a 20-minute call this week make sense to explore what that could look like for NovaTech?\n\nBest,\n[Your name]',
    },
    timestamp: new Date(Date.now() - 1000 * 60 * 14),
  },
  {
    id: 'mock-2',
    lead: {
      name: 'Rachel Torres',
      company: 'Brightline HR',
      email: 'r.torres@brightlinehr.com',
      companySize: '201-1000',
      industry: 'HR Tech',
      message: 'Exploring options for automating our candidate pipeline. No rush.',
      timeline: '6+ months',
    },
    reasoning: [
      { type: 'reasoning', tag: 'SIGNAL', text: 'Mid-enterprise HR tech — reasonable fit' },
      { type: 'reasoning', tag: 'INTENT', text: '"Exploring" language — low buying urgency' },
      { type: 'reasoning', tag: 'URGENCY', text: '6+ month timeline — low urgency signal' },
      { type: 'reasoning', tag: 'FIT', text: 'HR tech candidate pipelines are automatable — good fit' },
    ],
    scores: { intent: 45, fit: 70, urgency: 20 },
    result: {
      composite: 50,
      tier: 'WARM',
      verdict: 'Moderate-fit prospect in exploration phase — good for nurture sequence, not immediate outreach.',
      emailDraft:
        'Subject: Automating candidate pipelines at Brightline HR\n\nHi Rachel,\n\nThanks for getting in touch. Candidate pipeline automation is one of the highest-ROI areas we work in — especially at your company size where volume starts to strain manual processes.\n\nSince you\'re in exploration mode, I\'d suggest we start with a quick capability overview and maybe share a case study from a similar HR tech company we\'ve worked with.\n\nNo pressure — happy to connect whenever the timing feels right.\n\nBest,\n[Your name]',
    },
    timestamp: new Date(Date.now() - 1000 * 60 * 8),
  },
  {
    id: 'mock-3',
    lead: {
      name: 'Tom Walsh',
      company: 'Walsh & Associates',
      email: 'tom@walshlegal.com',
      companySize: '1-10',
      industry: 'Legal / Professional Services',
      message: 'Curious about AI tools for small law firm. Very early stages.',
      timeline: 'Just researching',
    },
    reasoning: [
      { type: 'reasoning', tag: 'SIGNAL', text: 'Very small firm — limited budget capacity' },
      { type: 'reasoning', tag: 'INTENT', text: '"Curious" language — low intent signal' },
      { type: 'reasoning', tag: 'FIT', text: 'Legal sector — niche, compliance-heavy, harder fit' },
      { type: 'reasoning', tag: 'URGENCY', text: 'Just researching — minimal urgency' },
    ],
    scores: { intent: 22, fit: 35, urgency: 10 },
    result: {
      composite: 24,
      tier: 'COLD',
      verdict: 'Early-stage researcher with low buying intent — add to newsletter, revisit in 90 days.',
      emailDraft:
        'Subject: AI automation for small law firms — some resources\n\nHi Tom,\n\nAppreciate you reaching out. For a firm at your stage, it makes sense to start with education before committing to any tooling.\n\nI\'d suggest checking out our blog post on AI use cases for professional services firms — covers document automation, client intake, and billing workflows that work well for lean teams.\n\nFeel free to reach back out when you\'re ready to get more specific. Happy to help when the timing is right.\n\nBest,\n[Your name]',
    },
    timestamp: new Date(Date.now() - 1000 * 60 * 3),
  },
]

export default function Home() {
  const [isStreaming, setIsStreaming] = useState(false)
  const [showPanel, setShowPanel] = useState(false)
  const [reasoning, setReasoning] = useState<ReasoningChunk[]>([])
  const [scores, setScores] = useState<Scores>({ intent: null, fit: null, urgency: null })
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [queue, setQueue] = useState<QueueEntry[]>(MOCK_QUEUE)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [currentLead, setCurrentLead] = useState<LeadInput | null>(null)

  const handleSubmit = useCallback(async (lead: LeadInput) => {
    // Reset state
    setIsStreaming(true)
    setShowPanel(true)
    setReasoning([])
    setScores({ intent: null, fit: null, urgency: null })
    setResult(null)
    setSelectedId(null)
    setCurrentLead(lead)

    try {
      const res = await fetch('/api/score', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(lead),
      })

      if (!res.ok) {
        throw new Error(`API error: ${res.status}`)
      }

      const reader = res.body?.getReader()
      const decoder = new TextDecoder()
      if (!reader) throw new Error('No response stream')

      let finalResult: AnalysisResult | null = null
      let finalScores: Required<Scores> = { intent: 0, fit: 0, urgency: 0 }
      let finalReasoning: ReasoningChunk[] = []

      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() ?? ''

        for (const line of lines) {
          const trimmed = line.trim()
          if (!trimmed) continue

          try {
            const chunk = JSON.parse(trimmed) as StreamChunk

            if (chunk.type === 'reasoning') {
              setReasoning((prev) => {
                const updated = [...prev, chunk]
                finalReasoning = updated
                return updated
              })
            } else if (chunk.type === 'score') {
              setScores((prev) => {
                const updated = { ...prev, [chunk.dimension]: chunk.value }
                finalScores = {
                  intent: updated.intent ?? 0,
                  fit: updated.fit ?? 0,
                  urgency: updated.urgency ?? 0,
                }
                return updated
              })
            } else if (chunk.type === 'result') {
              const r: AnalysisResult = {
                composite: chunk.composite,
                tier: chunk.tier,
                verdict: chunk.verdict,
                emailDraft: chunk.emailDraft,
              }
              finalResult = r
              setResult(r)
            }
          } catch {
            // skip malformed lines
          }
        }
      }

      // Add to queue
      if (finalResult) {
        const entry: QueueEntry = {
          id: `lead-${Date.now()}`,
          lead,
          reasoning: finalReasoning,
          scores: finalScores,
          result: finalResult,
          timestamp: new Date(),
        }
        setQueue((prev) => [entry, ...prev].slice(0, 10))
        setSelectedId(entry.id)
      }
    } catch (err) {
      console.error('Analysis failed:', err)
    } finally {
      setIsStreaming(false)
    }
  }, [])

  function handleQueueSelect(entry: QueueEntry) {
    setSelectedId(entry.id)
    setCurrentLead(entry.lead)
    setReasoning(entry.reasoning)
    setScores(entry.scores)
    setResult(entry.result)
    setShowPanel(true)
    setIsStreaming(false)
  }

  return (
    <main className="relative z-10 min-h-screen">
      {/* Header */}
      <header className="border-b" style={{ borderColor: 'rgba(201,168,76,0.15)' }}>
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="text-xs font-bold tracking-[0.2em] uppercase"
              style={{ color: '#c9a84c' }}
            >
              Summit Forge Labs
            </div>
            <span className="text-zinc-700">·</span>
            <div className="text-xs text-zinc-500 tracking-wider uppercase">
              Lead Scoring Pipeline
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span
              className="px-2 py-0.5 text-[9px] rounded uppercase tracking-widest font-semibold"
              style={{
                background: 'rgba(34,197,94,0.1)',
                border: '1px solid rgba(34,197,94,0.3)',
                color: '#22c55e',
              }}
            >
              v1.0
            </span>
            <span
              className="px-2 py-0.5 text-[9px] rounded uppercase tracking-widest font-semibold"
              style={{
                background: 'rgba(201,168,76,0.1)',
                border: '1px solid rgba(201,168,76,0.3)',
                color: '#c9a84c',
              }}
            >
              Claude Powered
            </span>
          </div>
        </div>
      </header>

      {/* Hero */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-zinc-100 tracking-tight">
            Lead Scoring Pipeline
          </h1>
          <p className="text-sm text-zinc-500 mt-2 max-w-xl">
            Real-time AI analysis of inbound leads. Multi-dimensional scoring across intent, fit,
            and urgency — with a personalized follow-up email drafted instantly.
          </p>
        </div>

        {/* Two-column layout */}
        <div
          className={`grid gap-6 ${
            showPanel
              ? 'grid-cols-1 lg:grid-cols-[420px_1fr]'
              : 'grid-cols-1 lg:grid-cols-[420px_1fr]'
          }`}
        >
          {/* Left: Form */}
          <div className="min-w-0">
            <LeadForm onSubmit={handleSubmit} isLoading={isStreaming} />
          </div>

          {/* Right: Analysis panel */}
          <div className="min-w-0">
            {showPanel ? (
              <AnalysisPanel
                isStreaming={isStreaming}
                reasoning={reasoning}
                scores={scores}
                result={result}
              />
            ) : (
              <div
                className="metal-panel h-full min-h-[400px] flex flex-col items-center justify-center gap-4 opacity-40"
              >
                {/* Empty state SVG */}
                <svg
                  width="64"
                  height="64"
                  viewBox="0 0 64 64"
                  fill="none"
                  style={{ opacity: 0.4 }}
                >
                  <polygon
                    points="32,8 56,44 8,44"
                    fill="none"
                    stroke="rgba(34,197,94,0.5)"
                    strokeWidth="1.5"
                  />
                  <polygon
                    points="32,18 46,44 18,44"
                    fill="none"
                    stroke="rgba(34,197,94,0.3)"
                    strokeWidth="1"
                  />
                  <circle cx="32" cy="44" r="2" fill="rgba(34,197,94,0.5)" />
                </svg>
                <div className="text-center">
                  <div className="text-xs text-zinc-600 uppercase tracking-widest">
                    Awaiting input
                  </div>
                  <div className="text-xs text-zinc-700 mt-1">
                    Submit a lead or click a demo to begin
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Lead queue */}
        <div className="mt-8">
          <LeadQueue
            entries={queue}
            onSelect={handleQueueSelect}
            selectedId={selectedId}
          />
        </div>

        {/* Footer */}
        <footer className="mt-12 pt-6 border-t text-center" style={{ borderColor: 'rgba(201,168,76,0.1)' }}>
          <p className="text-[10px] text-zinc-700 uppercase tracking-widest">
            Built by Summit Forge Labs · AI Automation &amp; Systems Architecture
          </p>
        </footer>
      </div>
    </main>
  )
}
