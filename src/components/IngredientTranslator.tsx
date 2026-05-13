'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { Ingredient } from '@/types/analysis'

const SAFETY_CONFIG = {
  SAFE:     { label: 'Aman',      color: '#22c55e', bg: 'rgba(34,197,94,0.1)',   border: 'rgba(34,197,94,0.25)'  },
  MODERATE: { label: 'Moderat',   color: '#a3e635', bg: 'rgba(163,230,53,0.08)', border: 'rgba(163,230,53,0.2)'  },
  CAUTION:  { label: 'Hati-hati', color: '#f59e0b', bg: 'rgba(245,158,11,0.1)',  border: 'rgba(245,158,11,0.25)' },
  DANGER:   { label: 'Bahaya',    color: '#f43f5e', bg: 'rgba(244,63,94,0.1)',   border: 'rgba(244,63,94,0.25)'  },
} as const

const IconChevron = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 12 15 18 9" />
  </svg>
)

function IngredientRow({ item, index }: { item: Ingredient; index: number }) {
  const [open, setOpen] = useState(false)
  const cfg = SAFETY_CONFIG[item.safetyLevel]

  return (
    <motion.div
      className="rounded-xl overflow-hidden"
      style={{ background: 'var(--surface-2)', border: `1px solid ${open ? cfg.border : 'var(--border)'}` }}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.25 }}
      whileHover={{ borderColor: cfg.border }}
    >
      <button
        className="w-full flex items-center justify-between gap-3 px-3.5 py-3 cursor-pointer"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-2 h-2 rounded-full shrink-0" style={{ background: cfg.color }} />
          <div className="text-left min-w-0">
            <p className="font-mono text-[0.72rem] font-semibold truncate" style={{ color: 'var(--text)' }}>
              {item.name}
            </p>
            <p className="font-sans text-[0.65rem] truncate" style={{ color: 'var(--muted)' }}>
              {item.humanName}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span
            className="font-mono text-[0.55rem] font-semibold tracking-widest uppercase px-1.5 py-0.5 rounded-full"
            style={{ background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}` }}
          >
            {cfg.label}
          </span>
          <motion.span
            style={{ color: 'var(--muted)', display: 'flex' }}
            animate={{ rotate: open ? 180 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <IconChevron />
          </motion.span>
        </div>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
            style={{ overflow: 'hidden' }}
          >
            <p
              className="px-3.5 pb-3 pt-2.5 text-xs leading-relaxed"
              style={{ color: 'var(--muted)', fontFamily: 'var(--font-dm)', borderTop: `1px solid ${cfg.border}` }}
            >
              {item.explanation}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

interface Props {
  ingredients: Ingredient[]
  fallbackText: string
}

export default function IngredientTranslator({ ingredients, fallbackText }: Props) {
  const sorted = [...ingredients].sort((a, b) => {
    const order = { DANGER: 0, CAUTION: 1, MODERATE: 2, SAFE: 3 }
    return order[a.safetyLevel] - order[b.safetyLevel]
  })

  if (sorted.length === 0) {
    return (
      <p className="text-sm leading-relaxed" style={{ color: 'var(--text)', fontFamily: 'var(--font-dm)' }}>
        {fallbackText}
      </p>
    )
  }

  const dangerCount  = sorted.filter((i) => i.safetyLevel === 'DANGER').length
  const cautionCount = sorted.filter((i) => i.safetyLevel === 'CAUTION').length

  return (
    <div className="flex flex-col gap-2">
      {(dangerCount > 0 || cautionCount > 0) && (
        <div className="flex gap-2 mb-1">
          {dangerCount > 0 && (
            <span className="font-mono text-[0.6rem] px-2 py-0.5 rounded-full" style={{ background: 'rgba(244,63,94,0.1)', color: '#f43f5e', border: '1px solid rgba(244,63,94,0.25)' }}>
              {dangerCount} berbahaya
            </span>
          )}
          {cautionCount > 0 && (
            <span className="font-mono text-[0.6rem] px-2 py-0.5 rounded-full" style={{ background: 'rgba(245,158,11,0.1)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.25)' }}>
              {cautionCount} perlu hati-hati
            </span>
          )}
        </div>
      )}
      {sorted.map((item, i) => (
        <IngredientRow key={`${item.name}-${i}`} item={item} index={i} />
      ))}
    </div>
  )
}
