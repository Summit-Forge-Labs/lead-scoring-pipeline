import Anthropic from '@anthropic-ai/sdk'
import { NextRequest } from 'next/server'

export const runtime = 'edge'

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { name, company, email, companySize, industry, message, timeline } = body

    if (!name || !company || !message) {
      return new Response(JSON.stringify({ error: 'Missing required fields' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    const prompt = `You are a senior sales development representative analyzing a lead for an AI automation agency.

Lead information:
- Name: ${name}
- Company: ${company}
- Email: ${email}
- Company size: ${companySize}
- Industry: ${industry}
- Timeline: ${timeline}
- Message: ${message}

Analyze this lead and return a series of JSON lines (one per line, no markdown):

1. First, 4-6 reasoning observations as:
{"type":"reasoning","tag":"SIGNAL|INTENT|FIT|URGENCY","text":"observation"}

2. Then three dimension scores (0-100):
{"type":"score","dimension":"intent","value":N}
{"type":"score","dimension":"fit","value":N}
{"type":"score","dimension":"urgency","value":N}

3. Finally the result:
{"type":"result","composite":N,"tier":"HOT|WARM|COLD","verdict":"one sentence","emailDraft":"full email draft addressing their specific situation"}

Scoring guide:
- Intent (0-100): how ready/motivated to buy
- Fit (0-100): how well they match an AI automation agency's ideal client
- Urgency (0-100): how time-sensitive their need is
- Composite: Intent×0.4 + Fit×0.4 + Urgency×0.2
- HOT: composite ≥ 75, WARM: 50-74, COLD: < 50

The email draft should reference their specific company, industry, and pain points. Make it sound human and genuine, not templated.

Output ONLY the JSON lines. No other text.`

    const stream = await client.messages.create({
      model: 'claude-opus-4-5',
      max_tokens: 2048,
      messages: [{ role: 'user', content: prompt }],
      stream: true,
    })

    const encoder = new TextEncoder()
    let buffer = ''

    const readableStream = new ReadableStream({
      async start(controller) {
        try {
          for await (const event of stream) {
            if (
              event.type === 'content_block_delta' &&
              event.delta.type === 'text_delta'
            ) {
              buffer += event.delta.text

              // Process complete lines
              const lines = buffer.split('\n')
              buffer = lines.pop() ?? ''

              for (const line of lines) {
                const trimmed = line.trim()
                if (!trimmed) continue
                try {
                  JSON.parse(trimmed) // validate
                  controller.enqueue(encoder.encode(trimmed + '\n'))
                } catch {
                  // skip malformed lines
                }
              }
            }
          }

          // Flush remaining buffer
          if (buffer.trim()) {
            try {
              JSON.parse(buffer.trim())
              controller.enqueue(encoder.encode(buffer.trim() + '\n'))
            } catch {
              // skip
            }
          }

          controller.close()
        } catch (err) {
          controller.error(err)
        }
      },
    })

    return new Response(readableStream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'X-Accel-Buffering': 'no',
      },
    })
  } catch (err) {
    console.error('Score API error:', err)
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }
}
