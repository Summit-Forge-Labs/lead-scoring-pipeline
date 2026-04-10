'use client'

import { useState } from 'react'
import type { AnalysisResult } from '@/types'

interface ResultCardProps {
  result: AnalysisResult
}

export default function ResultCard({ result }: ResultCardProps) {
  const [copied, setCopied] = useState(false)
  const [crmPushed, setCrmPushed] = useState(false)
  const [showToast, setShowToast] = useState(false)

  const tierConfig = {
    HOT: {
      label: 'HOT',
      className: 'tier-hot',
      glow: '0 0 20px rgba(201,168,76,0.4)',
      icon: '🔥',
    },
    WARM: {
      label: 'WARM',
      className: 'tier-warm',
      glow: '0 0 12px rgba(184,115,51,0.3)',
      icon: '⚡',
    },
    COLD: {
      label: 'COLD',
      className: 'tier-cold',
      glow: 'none',
      icon: '❄️',
    },
  }[result.tier]

  const handleCopy = async () => {
    await navigator.clipboard.writeText(result.emailDraft)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleCrm = () => {
    setCrmPushed(true)
    setShowToast(true)
    setTimeout(() => setShowToast(false), 3000)
  }

  return (
    <div className="animate-slide-up" style={{ position: 'relative' }}>
      <div
        className="metal-panel p-6 space-y-5"
        style={{ boxShadow: `0 0 0 1px rgba(201,168,76,0.3), inset 0 1px 0 rgba(202,210,221,0.08), ${tierConfig.glow}` }}
      >
        {/* Header row */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            {/* Composite score */}
            <div className="text-center">
              <div
                className="text-5xl font-bold tracking-tight"
                style={{ color: '#c9a84c', lineHeight: 1 }}
              >
                {result.composite}
              </div>
              <div className="text-[9px] uppercase tracking-widest text-zinc-600 mt-1">
                Composite
              </div>
            </div>

            {/* Divider */}
            <div className="w-px h-12 bg-zinc-800" />

            {/* Tier badge */}
            <div className="flex flex-col gap-1">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-bold tracking-widest uppercase ${tierConfig.className}`}
              >
                <span>{tierConfig.icon}</span>
                {tierConfig.label}
              </span>
              <div className="text-[9px] uppercase tracking-widest text-zinc-600">Lead Tier</div>
            </div>
          </div>

          {/* Push to CRM */}
          <button
            onClick={handleCrm}
            disabled={crmPushed}
            className="px-4 py-2 rounded text-xs font-semibold uppercase tracking-wider transition-all"
            style={{
              background: crmPushed
                ? 'rgba(34,197,94,0.15)'
                : 'rgba(201,168,76,0.1)',
              border: crmPushed
                ? '1px solid rgba(34,197,94,0.4)'
                : '1px solid rgba(201,168,76,0.3)',
              color: crmPushed ? '#22c55e' : '#c9a84c',
              cursor: crmPushed ? 'default' : 'pointer',
            }}
          >
            {crmPushed ? '✓ In HubSpot' : 'Push to CRM'}
          </button>
        </div>

        {/* Verdict */}
        <div
          className="text-sm text-zinc-300 leading-relaxed p-3 rounded"
          style={{ background: 'rgba(255,255,255,0.03)', borderLeft: '2px solid rgba(201,168,76,0.4)' }}
        >
          {result.verdict}
        </div>

        {/* Email draft */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <div
              className="text-[9px] uppercase tracking-widest text-zinc-600"
              style={{ letterSpacing: '0.12em' }}
            >
              Drafted Follow-Up Email
            </div>
            <button
              onClick={handleCopy}
              className="text-[10px] uppercase tracking-wider px-2.5 py-1 rounded transition-all"
              style={{
                background: copied ? 'rgba(34,197,94,0.15)' : 'rgba(201,168,76,0.1)',
                border: copied
                  ? '1px solid rgba(34,197,94,0.4)'
                  : '1px solid rgba(201,168,76,0.2)',
                color: copied ? '#22c55e' : '#c9a84c',
              }}
            >
              {copied ? '✓ Copied' : 'Copy'}
            </button>
          </div>
          <textarea
            readOnly
            value={result.emailDraft}
            rows={8}
            className="w-full resize-none text-xs text-zinc-300 leading-relaxed p-3 rounded outline-none font-mono"
            style={{
              background: 'rgba(0,0,0,0.3)',
              border: '1px solid rgba(255,255,255,0.06)',
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: '11px',
            }}
          />
        </div>
      </div>

      {/* Toast */}
      {showToast && (
        <div
          className="fixed bottom-6 right-6 z-50 px-5 py-3 rounded-lg text-sm font-semibold animate-toast-in"
          style={{
            background: '#0d1117',
            border: '1px solid rgba(34,197,94,0.5)',
            color: '#22c55e',
            boxShadow: '0 0 20px rgba(34,197,94,0.2)',
          }}
        >
          ✓ Pushed to HubSpot
        </div>
      )}
    </div>
  )
}
