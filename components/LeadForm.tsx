'use client'

import { useState, useEffect } from 'react'
import type { LeadInput, DemoLead } from '@/types'

const demoLeads: DemoLead[] = [
  {
    label: 'SaaS Startup',
    name: 'Alex Chen',
    company: 'Stackly',
    email: 'alex@stackly.io',
    companySize: '11-50',
    industry: 'SaaS / Developer Tools',
    timeline: '1-3 months',
    message:
      "We're spending 20 hours/week on manual data syncing between our CRM and billing system. Team is growing and it's becoming unsustainable. Looking for someone to automate the whole pipeline.",
  },
  {
    label: 'Enterprise Migration',
    name: 'Sarah Williams',
    company: 'Meridian Financial',
    email: 's.williams@meridianfin.com',
    companySize: '1000+',
    industry: 'Financial Services',
    timeline: 'Immediate',
    message:
      'We need to migrate off Zapier before our contract expires in 6 weeks. 200+ active workflows. Need a complete audit and migration plan immediately.',
  },
  {
    label: 'Agency Rebuild',
    name: 'Marcus Rodriguez',
    company: 'Velocity Digital',
    email: 'marcus@velocitydigital.co',
    companySize: '11-50',
    industry: 'Digital Marketing Agency',
    timeline: '3-6 months',
    message:
      "Running a 12-person agency and our automation stack is a mess. Zapier, Make, some custom scripts nobody understands anymore. Want to rebuild it properly.",
  },
  {
    label: 'Quick Eval',
    name: 'Jamie Park',
    company: 'Bloom Commerce',
    email: 'jamie@bloomcommerce.com',
    companySize: '51-200',
    industry: 'E-commerce',
    timeline: 'Just researching',
    message:
      "Just starting to look at automation options. Heard AI agents might be able to handle our order processing and inventory alerts. Not sure what's possible.",
  },
]

const EMPTY_FORM: LeadInput = {
  name: '',
  company: '',
  email: '',
  companySize: '11-50',
  industry: '',
  message: '',
  timeline: '1-3 months',
}

interface LeadFormProps {
  onSubmit: (data: LeadInput) => void
  isLoading: boolean
}

export default function LeadForm({ onSubmit, isLoading }: LeadFormProps) {
  const [form, setForm] = useState<LeadInput>(EMPTY_FORM)
  const [autoSubmitDemo, setAutoSubmitDemo] = useState<DemoLead | null>(null)

  useEffect(() => {
    if (autoSubmitDemo) {
      const { label: _label, ...lead } = autoSubmitDemo
      onSubmit(lead)
      setAutoSubmitDemo(null)
    }
  }, [autoSubmitDemo, onSubmit])

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    onSubmit(form)
  }

  function handleDemo(demo: DemoLead) {
    const { label: _label, ...lead } = demo
    setForm(lead)
    setAutoSubmitDemo(demo)
  }

  const labelClass =
    'block text-[9px] uppercase tracking-widest text-zinc-500 mb-1.5'

  return (
    <div className="flex flex-col gap-6">
      {/* Form card */}
      <div className="metal-panel p-6">
        <div className="mb-6">
          <h2 className="text-sm font-semibold text-zinc-200 uppercase tracking-wider">
            Lead Intelligence
          </h2>
          <p className="text-xs text-zinc-500 mt-1">
            Submit a lead to run AI-powered multi-dimensional scoring.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name + Company row */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Name</label>
              <input
                name="name"
                type="text"
                className="forge-input"
                placeholder="Jane Smith"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>
            <div>
              <label className={labelClass}>Company</label>
              <input
                name="company"
                type="text"
                className="forge-input"
                placeholder="Acme Corp"
                value={form.company}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className={labelClass}>Email</label>
            <input
              name="email"
              type="email"
              className="forge-input"
              placeholder="jane@acmecorp.com"
              value={form.email}
              onChange={handleChange}
            />
          </div>

          {/* Company size + Industry row */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Company Size</label>
              <select
                name="companySize"
                className="forge-input"
                value={form.companySize}
                onChange={handleChange}
              >
                <option value="1-10">1–10</option>
                <option value="11-50">11–50</option>
                <option value="51-200">51–200</option>
                <option value="201-1000">201–1000</option>
                <option value="1000+">1000+</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Industry</label>
              <input
                name="industry"
                type="text"
                className="forge-input"
                placeholder="SaaS, Finance, etc."
                value={form.industry}
                onChange={handleChange}
              />
            </div>
          </div>

          {/* Timeline */}
          <div>
            <label className={labelClass}>Timeline</label>
            <select
              name="timeline"
              className="forge-input"
              value={form.timeline}
              onChange={handleChange}
            >
              <option value="Immediate">Immediate</option>
              <option value="1-3 months">1–3 months</option>
              <option value="3-6 months">3–6 months</option>
              <option value="6+ months">6+ months</option>
              <option value="Just researching">Just researching</option>
            </select>
          </div>

          {/* Message */}
          <div>
            <label className={labelClass}>Context / Message</label>
            <textarea
              name="message"
              className="forge-input resize-none"
              rows={5}
              placeholder="What brought you here? What are you trying to solve?"
              value={form.message}
              onChange={handleChange}
              required
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={isLoading}
            className="btn-gold w-full py-3 rounded-lg text-sm"
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Analyzing...
              </span>
            ) : (
              'Analyze Lead'
            )}
          </button>
        </form>
      </div>

      {/* Demo leads */}
      <div className="metal-panel p-5">
        <div className="mb-3">
          <div
            className="text-[9px] uppercase tracking-widest text-zinc-600"
            style={{ letterSpacing: '0.12em' }}
          >
            Live Demo — Click to analyze
          </div>
          <p className="text-xs text-zinc-600 mt-1">
            Pre-built leads to showcase the pipeline in action.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {demoLeads.map((demo) => (
            <button
              key={demo.label}
              onClick={() => handleDemo(demo)}
              disabled={isLoading}
              className="text-left p-3 rounded transition-all group"
              style={{
                background: 'rgba(255,255,255,0.02)',
                border: '1px solid rgba(201,168,76,0.15)',
              }}
              onMouseEnter={(e) => {
                ;(e.currentTarget as HTMLButtonElement).style.background =
                  'rgba(201,168,76,0.06)'
                ;(e.currentTarget as HTMLButtonElement).style.borderColor =
                  'rgba(201,168,76,0.35)'
              }}
              onMouseLeave={(e) => {
                ;(e.currentTarget as HTMLButtonElement).style.background =
                  'rgba(255,255,255,0.02)'
                ;(e.currentTarget as HTMLButtonElement).style.borderColor =
                  'rgba(201,168,76,0.15)'
              }}
            >
              <div
                className="text-[10px] font-bold uppercase tracking-widest"
                style={{ color: '#c9a84c' }}
              >
                {demo.label}
              </div>
              <div className="text-[10px] text-zinc-500 mt-0.5">
                {demo.name} · {demo.company}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
