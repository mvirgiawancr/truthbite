'use client'

import { motion } from 'framer-motion'

const steps = ['Membaca label...', 'Mendeteksi bahan...', 'Menghitung Zonk Score...']

export default function ScanLoader() {
  return (
    <motion.div
      className="flex flex-col gap-4 w-full"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }}
    >
      {/* Central indicator */}
      <div className="flex flex-col items-center py-10 gap-5">
        <motion.div
          className="relative w-20 h-20 rounded-full flex items-center justify-center"
          style={{ background: 'rgba(163,230,53,0.08)', border: '1px solid rgba(163,230,53,0.2)' }}
          animate={{ scale: [1, 1.06, 1] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
        >
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="rgba(163,230,53,0.9)" strokeWidth="1.5">
            <circle cx="11" cy="11" r="8"/>
            <path d="M21 21l-4.35-4.35"/>
            <path d="M11 8v6M8 11h6"/>
          </svg>
        </motion.div>

        <div className="text-center">
          <p className="font-display font-bold text-base text-white mb-1">Menganalisis label makanan</p>
          <p className="font-mono text-xs" style={{ color: 'var(--muted)' }}>AI sedang memeriksa kandungan...</p>
        </div>

        {/* Progress dots */}
        <div className="flex gap-2" role="status" aria-label="Memuat">
          {[0, 1, 2].map(i => (
            <motion.div
              key={i}
              className="w-2 h-2 rounded-full"
              style={{ background: 'var(--lime)' }}
              animate={{ opacity: [0.25, 1, 0.25] }}
              transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.22 }}
            />
          ))}
        </div>
      </div>

      {/* Skeleton cards */}
      {steps.map((step, i) => (
        <motion.div
          key={i}
          className="rounded-2xl p-4"
          style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.12 }}
        >
          <div className="flex items-center gap-3">
            <motion.div
              className="w-2 h-2 rounded-full shrink-0"
              style={{ background: 'var(--lime)' }}
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 1, repeat: Infinity, delay: i * 0.3 }}
            />
            <p className="font-mono text-xs" style={{ color: 'var(--muted)' }}>{step}</p>
          </div>
          <div className="mt-3 space-y-2">
            <div className="h-3 rounded-full skeleton-shimmer" style={{ width: `${70 + i * 10}%` }} />
            <div className="h-3 rounded-full skeleton-shimmer" style={{ width: `${50 + i * 8}%` }} />
          </div>
        </motion.div>
      ))}
    </motion.div>
  )
}
