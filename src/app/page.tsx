'use client'

import { useState, useCallback } from 'react'
import CameraScanner from '@/components/CameraScanner'
import ZonkScoreCard from '@/components/ZonkScoreCard'
import ScanLoader from '@/components/ScanLoader'
import ErrorCard from '@/components/ErrorCard'
import type { AnalysisResult } from '@/types/analysis'

export default function Home() {
  const [analyzing, setAnalyzing] = useState(false)
  const [result, setResult]       = useState<AnalysisResult | null>(null)
  const [error, setError]         = useState<string | null>(null)

  const handleImageSelected = useCallback(async (file: File) => {
    setAnalyzing(true)
    setError(null)
    setResult(null)
    try {
      const formData = new FormData()
      formData.append('image', file)
      const response = await fetch('/api/analyze', { method: 'POST', body: formData })
      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Terjadi kesalahan')
      }
      setResult(await response.json())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan')
    } finally {
      setAnalyzing(false)
    }
  }, [])

  const handleReset = useCallback(() => { setResult(null); setError(null) }, [])

  return (
    <main className="relative z-10 min-h-screen">
      <div className="max-w-sm mx-auto px-4 pt-10 pb-28">

        {/* ── Header ──────────────────────────────── */}
        <header className="mb-8">
          <div className="flex items-end gap-1.5 mb-1">
            <h1 className="font-display text-[2.6rem] font-extrabold leading-none tracking-tight text-white">
              TruthBite
            </h1>
            <span
              className="mb-1 inline-block h-7 w-2.5 bg-lime-accent animate-blink"
              aria-hidden="true"
            />
          </div>
          <p className="font-mono text-[0.65rem] tracking-[0.22em] uppercase"
             style={{ color: 'var(--muted)' }}>
            Scan · Reveal · Decide
          </p>
        </header>

        {/* ── Scanner ─────────────────────────────── */}
        {!analyzing && !result && (
          <CameraScanner onImageSelected={handleImageSelected} disabled={false} />
        )}

        {/* ── Loading ─────────────────────────────── */}
        {analyzing && <ScanLoader />}

        {/* ── Error ───────────────────────────────── */}
        {error && <ErrorCard message={error} onRetry={handleReset} />}

        {/* ── Result ──────────────────────────────── */}
        {result && <ZonkScoreCard result={result} onReset={handleReset} />}

      </div>
    </main>
  )
}
