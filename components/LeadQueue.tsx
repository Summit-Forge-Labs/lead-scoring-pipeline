'use client'

import type { QueueEntry, Tier } from '@/types'

interface LeadQueueProps {
  entries: QueueEntry[]
  onSelect: (entry: QueueEntry) => void
  selectedId: string | null
}

const TIER_BADGE_CLASS: Record<Tier, string> = {
  HOT: 'tier-hot',
  WARM: 'tier-warm',
  COLD: 'tier-cold',
}

const TIER_ICON: Record<Tier, string> = {
  HOT: '🔥',
  WARM: '⚡',
  COLD: '❄️',
}

function formatTime(date: Date) {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

export default function LeadQueue({ entries, onSelect, selectedId }: LeadQueueProps) {
  if (entries.length === 0) return null

  return (
    <div className="metal-panel p-4">
      <div
        className="text-[9px] uppercase tracking-widest text-zinc-600 mb-4"
        style={{ letterSpacing: '0.12em' }}
      >
        Lead Queue — {entries.length} analyzed
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left" style={{ borderCollapse: 'separate', borderSpacing: '0 4px' }}>
          <thead>
            <tr>
              {['Name', 'Company', 'Tier', 'Score', 'Time'].map((h) => (
                <th
                  key={h}
                  className="text-[9px] uppercase tracking-widest text-zinc-600 pb-2 pr-4"
                  style={{ letterSpacing: '0.1em', fontWeight: 600 }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => {
              const isSelected = entry.id === selectedId
              return (
                <tr
                  key={entry.id}
                  onClick={() => onSelect(entry)}
                  className="cursor-pointer transition-all"
                  style={{
                    background: isSelected
                      ? 'rgba(201,168,76,0.08)'
                      : 'rgba(255,255,255,0.02)',
                    outline: isSelected
                      ? '1px solid rgba(201,168,76,0.3)'
                      : '1px solid transparent',
                    borderRadius: '4px',
                  }}
                >
                  <td className="px-3 py-2.5 text-sm text-zinc-200 font-medium rounded-l-md pr-4">
                    {entry.lead.name}
                  </td>
                  <td className="px-3 py-2.5 text-sm text-zinc-400 pr-4">
                    {entry.lead.company}
                  </td>
                  <td className="px-3 py-2.5 pr-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold tracking-widest uppercase ${TIER_BADGE_CLASS[entry.result.tier]}`}
                    >
                      {TIER_ICON[entry.result.tier]} {entry.result.tier}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 pr-4">
                    <span
                      className="text-sm font-bold font-mono"
                      style={{ color: '#c9a84c' }}
                    >
                      {entry.result.composite}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-[11px] text-zinc-600 rounded-r-md">
                    {formatTime(entry.timestamp)}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
