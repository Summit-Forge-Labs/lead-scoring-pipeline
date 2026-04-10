export interface LeadInput {
  name: string
  company: string
  email: string
  companySize: string
  industry: string
  message: string
  timeline: string
}

export interface DemoLead extends LeadInput {
  label: string
}

export type ReasoningTag = 'SIGNAL' | 'INTENT' | 'FIT' | 'URGENCY'
export type Tier = 'HOT' | 'WARM' | 'COLD'
export type ScoreDimension = 'intent' | 'fit' | 'urgency'

export interface ReasoningChunk {
  type: 'reasoning'
  tag: ReasoningTag
  text: string
}

export interface ScoreChunk {
  type: 'score'
  dimension: ScoreDimension
  value: number
}

export interface ResultChunk {
  type: 'result'
  composite: number
  tier: Tier
  verdict: string
  emailDraft: string
}

export type StreamChunk = ReasoningChunk | ScoreChunk | ResultChunk

export interface Scores {
  intent: number | null
  fit: number | null
  urgency: number | null
}

export interface AnalysisResult {
  composite: number
  tier: Tier
  verdict: string
  emailDraft: string
}

export interface QueueEntry {
  id: string
  lead: LeadInput
  result: AnalysisResult
  reasoning: ReasoningChunk[]
  scores: Required<Scores>
  timestamp: Date
}
