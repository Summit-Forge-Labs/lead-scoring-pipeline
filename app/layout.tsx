import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Lead Scoring Pipeline — Summit Forge Labs',
  description:
    'AI-powered lead scoring and qualification pipeline. Real-time analysis, multi-dimensional scoring, and personalized outreach generation.',
  keywords: ['lead scoring', 'AI', 'sales automation', 'CRM', 'lead qualification'],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="antialiased">
        <div className="carbon-corner" aria-hidden="true" />
        {children}
      </body>
    </html>
  )
}
