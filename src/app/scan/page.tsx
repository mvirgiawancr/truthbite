'use client'

import { useState, useCallback, useEffect } from 'react'
import { AnimatePresence } from 'framer-motion'
import CameraScanner from '@/components/CameraScanner'
import ZonkScoreCard from '@/components/ZonkScoreCard'
import ScanLoader from '@/components/ScanLoader'
import ErrorCard from '@/components/ErrorCard'
import HealthProfileModal from '@/components/HealthProfileModal'
import { useHealthProfile } from '@/store/healthProfile'
import { useScanHistory } from '@/store/scanHistory'
import type { AnalysisResult } from '@/types/analysis'

async function createThumbnail(file: File): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      const MAX = 80
      const ratio = Math.min(MAX / img.width, MAX / img.height)
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(img.width * ratio)
      canvas.height = Math.round(img.height * ratio)
      canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height)
      URL.revokeObjectURL(url)
      resolve(canvas.toDataURL('image/jpeg', 0.65))
    }
    img.onerror = () => { URL.revokeObjectURL(url); resolve('') }
    img.src = url
  })
}

const IconUser = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
)

export default function ScanPage() {
  const [analyzing, setAnalyzing]     = useState(false)
  const [result, setResult]           = useState<AnalysisResult | null>(null)
  const [error, setError]             = useState<string | null>(null)
  const [showProfile, setShowProfile] = useState(false)
  const { isOnboarded }               = useHealthProfile()
  const { addScan }                   = useScanHistory()

  useEffect(() => {
    if (!isOnboarded) {
      const t = setTimeout(() => setShowProfile(true), 700)
      return () => clearTimeout(t)
    }
  }, [isOnboarded])

  const handleImageSelected = useCallback(async (file: File) => {
    setAnalyzing(true)
    setError(null)
    setResult(null)
    const thumbnailPromise = createThumbnail(file)
    try {
      const formData = new FormData()
      formData.append('image', file)
      const response = await fetch('/api/analyze', { method: 'POST', body: formData })
      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Terjadi kesalahan')
      }
      const data: AnalysisResult = await response.json()
      const thumbnail = await thumbnailPromise
      addScan(data, thumbnail || undefined)
      setResult(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan')
    } finally {
      setAnalyzing(false)
    }
  }, [addScan])

  const handleReset = useCallback(() => { setResult(null); setError(null) }, [])

  return (
    <>
      <main className="relative z-10 min-h-screen">
        <div className="w-full max-w-sm sm:max-w-md mx-auto px-4 pt-10 pb-28">

          <header className="mb-8 flex items-start justify-between">
            <div>
              <div className="flex items-end gap-1.5 mb-1">
                <h1 className="font-display text-[2.6rem] font-extrabold leading-none tracking-tight text-white"
                    style={{ fontFamily: 'var(--font-syne)' }}>
                  TruthBite
                </h1>
                <span className="mb-1 inline-block h-7 w-2.5 animate-blink"
                      style={{ background: '#a3e635' }} aria-hidden="true" />
              </div>
              <p className="font-mono text-[0.65rem] tracking-[0.22em] uppercase" style={{ color: 'var(--muted)' }}>
                Scan · Reveal · Decide
              </p>
            </div>
            <button
              onClick={() => setShowProfile(true)}
              className="relative flex items-center justify-center w-10 h-10 rounded-full cursor-pointer mt-1 transition-all duration-200"
              style={{
                background: 'var(--surface)',
                border: `1px solid ${isOnboarded ? 'rgba(163,230,53,0.35)' : 'var(--border)'}`,
                color: isOnboarded ? '#a3e635' : 'var(--muted)',
              }}
              aria-label="Buka profil kesehatan"
            >
              <IconUser />
              {isOnboarded && (
                <span className="absolute top-0.5 right-0.5 w-2 h-2 rounded-full border"
                      style={{ background: '#a3e635', borderColor: 'var(--bg)' }} />
              )}
            </button>
          </header>

          {!analyzing && !result && <CameraScanner onImageSelected={handleImageSelected} disabled={false} />}
          {analyzing && <ScanLoader />}
          {error && <ErrorCard message={error} onRetry={handleReset} />}
          {result && <ZonkScoreCard result={result} onReset={handleReset} />}
        </div>
      </main>

      <AnimatePresence>
        {showProfile && <HealthProfileModal onClose={() => setShowProfile(false)} />}
      </AnimatePresence>
    </>
  )
}
