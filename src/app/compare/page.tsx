'use client'

import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import CompareScanner from '@/components/CompareScanner'
import CompareRadarChart from '@/components/CompareRadarChart'
import ScanLoader from '@/components/ScanLoader'
import type { CompareResult } from '@/types/compare'

const VERDICT = {
  'AMAN':        { color: '#22c55e', bg: 'rgba(34,197,94,0.1)',  border: 'rgba(34,197,94,0.3)'  },
  'WASPADA':     { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.3)' },
  'ZONK BANGET': { color: '#f43f5e', bg: 'rgba(244,63,94,0.1)',  border: 'rgba(244,63,94,0.3)'  },
} as const

const IconBack = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="15 18 9 12 15 6" />
  </svg>
)

const IconReset = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="1 4 1 10 7 10" />
    <path d="M3.51 15a9 9 0 1 0 .49-3.5" />
  </svg>
)

function MiniProductCard({
  label,
  name,
  brand,
  score,
  verdict,
  isWinner,
}: {
  label: string
  name: string
  brand: string
  score: number
  verdict: 'AMAN' | 'WASPADA' | 'ZONK BANGET'
  isWinner: boolean
}) {
  const vc = VERDICT[verdict]
  return (
    <motion.div
      className="flex-1 rounded-2xl p-3.5 relative overflow-hidden"
      style={{
        background: isWinner ? 'rgba(163,230,53,0.06)' : 'var(--surface)',
        border: `1.5px solid ${isWinner ? 'rgba(163,230,53,0.35)' : 'var(--border)'}`,
        boxShadow: isWinner ? '0 0 20px rgba(163,230,53,0.08)' : 'none',
      }}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      {isWinner && (
        <span
          className="absolute top-2 right-2 font-mono text-[0.55rem] tracking-widest uppercase px-1.5 py-0.5 rounded-full"
          style={{ background: 'rgba(163,230,53,0.15)', color: '#a3e635', border: '1px solid rgba(163,230,53,0.3)' }}
        >
          Winner
        </span>
      )}
      <p className="font-mono text-[0.58rem] tracking-widest uppercase mb-1" style={{ color: 'var(--muted)' }}>{label}</p>
      <p className="font-display font-bold text-sm leading-tight text-white mb-0.5" style={{ fontFamily: 'var(--font-syne)' }}>
        {name}
      </p>
      {brand && (
        <p className="font-mono text-[0.62rem] mb-2" style={{ color: 'var(--muted)' }}>{brand}</p>
      )}
      <div className="flex items-center justify-between">
        <span
          className="font-bold tabular-nums"
          style={{
            fontSize: '1.8rem',
            fontFamily: 'var(--font-mono)',
            color: score > 60 ? '#f43f5e' : score > 30 ? '#f59e0b' : '#22c55e',
          }}
        >
          {score}
        </span>
        <span
          className="font-mono text-[0.55rem] tracking-wider uppercase px-2 py-1 rounded-lg"
          style={{ background: vc.bg, border: `1px solid ${vc.border}`, color: vc.color }}
        >
          {verdict}
        </span>
      </div>
    </motion.div>
  )
}

export default function ComparePage() {
  const [comparing, setComparing] = useState(false)
  const [result, setResult] = useState<CompareResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleBothSelected = useCallback(async (fileA: File, fileB: File) => {
    setComparing(true)
    setError(null)
    setResult(null)
    try {
      const formData = new FormData()
      formData.append('imageA', fileA)
      formData.append('imageB', fileB)
      const res = await fetch('/api/compare', { method: 'POST', body: formData })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Terjadi kesalahan')
      }
      setResult(await res.json())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan')
    } finally {
      setComparing(false)
    }
  }, [])

  const handleReset = useCallback(() => {
    setResult(null)
    setError(null)
  }, [])

  return (
    <main className="relative z-10 min-h-screen">
      <div className="max-w-sm mx-auto px-4 pt-10 pb-28">

        {/* Header */}
        <header className="mb-8 flex items-center gap-3">
          <Link
            href="/scan"
            className="w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200"
            style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--muted)' }}
          >
            <IconBack />
          </Link>
          <div>
            <h1
              className="font-display text-2xl font-extrabold leading-none text-white"
              style={{ fontFamily: 'var(--font-syne)' }}
            >
              Compare Mode
            </h1>
            <p className="font-mono text-[0.62rem] tracking-[0.2em] uppercase mt-0.5" style={{ color: 'var(--muted)' }}>
              Duel Dua Produk
            </p>
          </div>
        </header>

        {/* Scanner */}
        {!comparing && !result && !error && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
            <CompareScanner onBothSelected={handleBothSelected} disabled={comparing} />
          </motion.div>
        )}

        {/* Loading */}
        {comparing && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center gap-4">
            <ScanLoader />
            <p className="font-mono text-xs text-center" style={{ color: 'var(--muted)' }}>
              AI sedang membandingkan kedua produk...
            </p>
          </motion.div>
        )}

        {/* Error */}
        {error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-2xl p-5 text-center"
            style={{ background: 'rgba(244,63,94,0.08)', border: '1px solid rgba(244,63,94,0.25)' }}
          >
            <p className="text-sm mb-4" style={{ color: '#fca5a5', fontFamily: 'var(--font-dm)' }}>{error}</p>
            <button
              onClick={handleReset}
              className="px-4 py-2 rounded-xl font-mono text-xs cursor-pointer"
              style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--muted)' }}
            >
              Coba Lagi
            </button>
          </motion.div>
        )}

        {/* Result */}
        <AnimatePresence>
          {result && (
            <motion.div
              className="flex flex-col gap-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              {/* Winner banner */}
              <motion.div
                className="rounded-2xl p-5 text-center"
                style={{
                  background: 'rgba(163,230,53,0.07)',
                  border: '1.5px solid rgba(163,230,53,0.3)',
                  boxShadow: '0 0 32px rgba(163,230,53,0.08)',
                }}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              >
                <motion.div
                  className="text-3xl mb-2"
                  initial={{ rotate: -20, scale: 0 }}
                  animate={{ rotate: 0, scale: 1 }}
                  transition={{ delay: 0.2, type: 'spring', stiffness: 260 }}
                >
                  👑
                </motion.div>
                <p className="font-mono text-[0.62rem] tracking-widest uppercase mb-1" style={{ color: 'rgba(163,230,53,0.6)' }}>
                  Pemenang
                </p>
                <h2
                  className="font-display font-extrabold text-xl text-white mb-3"
                  style={{ fontFamily: 'var(--font-syne)' }}
                >
                  Produk {result.winner} — {result.winner === 'A' ? result.productA.productName : result.productB.productName}
                </h2>
                <p className="text-sm leading-relaxed" style={{ color: 'rgba(255,255,255,0.65)', fontFamily: 'var(--font-dm)' }}>
                  {result.winnerReason}
                </p>
              </motion.div>

              {/* Mini cards */}
              <div className="flex gap-3">
                <MiniProductCard
                  label="Produk A"
                  name={result.productA.productName}
                  brand={result.productA.brand}
                  score={result.productA.zonkScore}
                  verdict={result.productA.zonkVerdict}
                  isWinner={result.winner === 'A'}
                />
                <MiniProductCard
                  label="Produk B"
                  name={result.productB.productName}
                  brand={result.productB.brand}
                  score={result.productB.zonkScore}
                  verdict={result.productB.zonkVerdict}
                  isWinner={result.winner === 'B'}
                />
              </div>

              {/* Radar chart */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.35 }}
              >
                <CompareRadarChart
                  dataA={result.radarA}
                  dataB={result.radarB}
                  nameA={result.productA.productName.split(' ').slice(0, 2).join(' ')}
                  nameB={result.productB.productName.split(' ').slice(0, 2).join(' ')}
                />
              </motion.div>

              {/* Stats table */}
              <motion.div
                className="rounded-2xl overflow-hidden"
                style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.35 }}
              >
                <div
                  className="grid grid-cols-3 px-4 py-2.5 border-b"
                  style={{ borderColor: 'var(--border)' }}
                >
                  {['Metrik', 'Produk A', 'Produk B'].map((h, i) => (
                    <span
                      key={h}
                      className="font-mono text-[0.58rem] tracking-widest uppercase"
                      style={{ color: i === 0 ? 'var(--muted)' : result.winner === (i === 1 ? 'A' : 'B') ? '#a3e635' : 'var(--muted)', textAlign: i === 0 ? 'left' : 'center' }}
                    >
                      {h}
                    </span>
                  ))}
                </div>
                {[
                  { label: 'Zonk Score', a: result.productA.zonkScore, b: result.productB.zonkScore, unit: '', lowerBetter: true },
                  { label: 'Gula /100g', a: result.productA.sugarGramsPer100, b: result.productB.sugarGramsPer100, unit: 'g', lowerBetter: true },
                  { label: 'Sodium', a: result.productA.sodiumMgPer100, b: result.productB.sodiumMgPer100, unit: 'mg', lowerBetter: true },
                  { label: 'Kalori', a: result.productA.caloriesPer100, b: result.productB.caloriesPer100, unit: 'kkal', lowerBetter: true },
                ].map((row, i) => {
                  const aBetter = row.a <= row.b
                  return (
                    <div
                      key={row.label}
                      className="grid grid-cols-3 px-4 py-2.5 border-b last:border-b-0"
                      style={{ borderColor: 'var(--border)', background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.015)' }}
                    >
                      <span className="font-mono text-[0.65rem]" style={{ color: 'var(--muted)' }}>{row.label}</span>
                      <span
                        className="font-mono text-[0.7rem] font-bold text-center tabular-nums"
                        style={{ color: aBetter ? '#a3e635' : 'var(--text)' }}
                      >
                        {row.a}{row.unit}
                      </span>
                      <span
                        className="font-mono text-[0.7rem] font-bold text-center tabular-nums"
                        style={{ color: !aBetter ? '#a3e635' : 'var(--text)' }}
                      >
                        {row.b}{row.unit}
                      </span>
                    </div>
                  )
                })}
              </motion.div>

              {/* Reset */}
              <motion.button
                onClick={handleReset}
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-medium text-sm cursor-pointer"
                style={{ border: '1px solid var(--border-bright)', color: 'var(--muted)', fontFamily: 'var(--font-dm)' }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                whileHover={{ backgroundColor: 'rgba(255,255,255,0.04)', color: 'var(--text)' }}
                whileTap={{ scale: 0.98 }}
              >
                <IconReset /> Bandingkan Produk Lain
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  )
}
