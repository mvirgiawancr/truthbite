'use client'

import { motion } from 'framer-motion'

interface SugarSpoonsProps {
  spoons: number
  gramsPerServing: number
}

export default function SugarSpoons({ spoons, gramsPerServing }: SugarSpoonsProps) {
  const shown    = Math.min(spoons, 16)
  const overflow = spoons - shown

  return (
    <div className="rounded-2xl p-4" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
      <p className="font-mono text-[0.65rem] tracking-[0.18em] uppercase mb-3"
         style={{ color: 'var(--muted)' }}>Gula Per Sajian</p>

      <div className="flex flex-wrap gap-1.5 mb-3">
        {Array.from({ length: shown }).map((_, i) => (
          <motion.span
            key={i}
            className="text-2xl leading-none select-none"
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05, duration: 0.2, type: 'spring', stiffness: 200 }}
            aria-hidden="true"
          >
            🥄
          </motion.span>
        ))}
        {overflow > 0 && (
          <span className="text-xs self-center font-mono pl-1" style={{ color: 'var(--muted)' }}>
            +{overflow} lagi
          </span>
        )}
      </div>

      <p className="font-mono text-sm" style={{ color: 'var(--text)' }}>
        <span className="font-bold text-base">{spoons}</span>
        <span style={{ color: 'var(--muted)' }}> sendok teh ({gramsPerServing.toFixed(1)}g)</span>
      </p>
    </div>
  )
}
