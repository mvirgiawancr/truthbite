'use client'

import { motion } from 'framer-motion'

interface ErrorCardProps {
  message: string
  onRetry: () => void
}

const IconRefresh = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="1 4 1 10 7 10"/>
    <path d="M3.51 15a9 9 0 1 0 .49-3.5"/>
  </svg>
)

export default function ErrorCard({ message, onRetry }: ErrorCardProps) {
  return (
    <motion.div
      className="w-full rounded-2xl p-6 text-center"
      style={{ background: 'rgba(244,63,94,0.08)', border: '1px solid rgba(244,63,94,0.25)' }}
      initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
    >
      <div className="w-14 h-14 mx-auto mb-4 rounded-full flex items-center justify-center"
           style={{ background: 'rgba(244,63,94,0.15)' }}>
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#f43f5e" strokeWidth="2" strokeLinecap="round">
          <circle cx="12" cy="12" r="10"/>
          <line x1="12" y1="8" x2="12" y2="12"/>
          <line x1="12" y1="16" x2="12.01" y2="16"/>
        </svg>
      </div>

      <h3 className="font-display font-bold text-base mb-2" style={{ color: '#fca5a5' }}>
        Analisis Gagal
      </h3>
      <p className="font-body text-sm mb-5 leading-relaxed" style={{ color: 'var(--muted)' }}>
        {message}
      </p>

      <button
        onClick={onRetry}
        className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl font-body font-medium text-sm cursor-pointer transition-colors duration-200 hover:bg-[rgba(244,63,94,0.15)]"
        style={{ border: '1px solid rgba(244,63,94,0.4)', color: '#fca5a5' }}
      >
        <IconRefresh /> Coba Lagi
      </button>
    </motion.div>
  )
}
