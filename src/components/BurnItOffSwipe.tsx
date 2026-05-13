'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { BurnItOff } from '@/types/analysis'

const WORTH_CONFIG = {
  YES:   { label: 'Worth It!',         color: '#22c55e', bg: 'rgba(34,197,94,0.12)',  border: 'rgba(34,197,94,0.35)'  },
  NO:    { label: 'Tidak Worth It',    color: '#f43f5e', bg: 'rgba(244,63,94,0.12)',  border: 'rgba(244,63,94,0.35)'  },
  MAYBE: { label: 'Sekali-kali Boleh', color: '#f59e0b', bg: 'rgba(245,158,11,0.12)', border: 'rgba(245,158,11,0.35)' },
} as const

const IconChevronLeft = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="15 18 9 12 15 6" />
  </svg>
)

const IconChevronRight = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="9 18 15 12 9 6" />
  </svg>
)

const IconCheck = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
)

const IconX = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
  </svg>
)

const IconMinus = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
)

const WORTH_ICON: Record<string, React.ReactNode> = {
  YES: <IconCheck />,
  NO: <IconX />,
  MAYBE: <IconMinus />,
}

const cardVariants = {
  enter:  (d: number) => ({ x: d > 0 ? 180 : -180, opacity: 0, scale: 0.92 }),
  center: { x: 0, opacity: 1, scale: 1 },
  exit:   (d: number) => ({ x: d < 0 ? 180 : -180, opacity: 0, scale: 0.92 }),
}

interface Props {
  data: BurnItOff
}

export default function BurnItOffSwipe({ data }: Props) {
  const [index, setIndex]         = useState(0)
  const [direction, setDirection] = useState(0)
  const wc = WORTH_CONFIG[data.worthIt]
  const ex = data.exercises[index]

  const go = (dir: number) => {
    const next = index + dir
    if (next < 0 || next >= data.exercises.length) return
    setDirection(dir)
    setIndex(next)
  }

  return (
    <div className="flex flex-col gap-3">

      {/* Worth It verdict */}
      <div
        className="flex items-center gap-3 rounded-xl p-3.5"
        style={{ background: wc.bg, border: `1px solid ${wc.border}` }}
      >
        <span
          className="flex items-center justify-center w-7 h-7 rounded-full shrink-0"
          style={{ background: wc.color, color: '#050508' }}
          aria-hidden="true"
        >
          {WORTH_ICON[data.worthIt]}
        </span>
        <div className="min-w-0">
          <p className="font-bold text-sm" style={{ color: wc.color, fontFamily: 'var(--font-syne)' }}>
            {wc.label}
          </p>
          <p className="text-xs leading-snug mt-0.5" style={{ color: 'var(--muted)', fontFamily: 'var(--font-dm)' }}>
            {data.worthItReason}
          </p>
        </div>
      </div>

      {/* Sugar spike warning */}
      {data.sugarSpikeWarning && (
        <div
          className="rounded-xl px-3.5 py-2.5 text-xs leading-relaxed"
          style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', color: '#fcd34d', fontFamily: 'var(--font-dm)' }}
        >
          {data.sugarSpikeWarning}
        </div>
      )}

      {/* Swipeable exercise card */}
      <div>
        <p className="font-mono text-[0.6rem] tracking-[0.18em] uppercase mb-2.5" style={{ color: 'var(--muted)' }}>
          Olahraga untuk Bakar Kalorinya
        </p>

        <div className="relative overflow-hidden" style={{ minHeight: '120px' }}>
          <AnimatePresence initial={false} custom={direction} mode="wait">
            <motion.div
              key={index}
              custom={direction}
              variants={cardVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="rounded-2xl p-5 text-center cursor-grab active:cursor-grabbing"
              style={{ background: 'var(--surface-2)', border: '1px solid var(--border)' }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.2}
              onDragEnd={(_, info) => {
                if (info.offset.x < -60) go(1)
                else if (info.offset.x > 60) go(-1)
              }}
            >
              <div className="text-4xl mb-2 select-none" aria-hidden="true">{ex.emoji}</div>
              <p className="font-bold text-base" style={{ color: 'var(--text)', fontFamily: 'var(--font-syne)' }}>
                {ex.name}
              </p>
              <p className="font-mono text-3xl font-bold mt-1" style={{ color: '#a3e635' }}>
                {ex.durationMinutes}
                <span className="text-sm font-normal ml-1.5" style={{ color: 'var(--muted)' }}>menit</span>
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Navigation controls */}
        <div className="flex items-center justify-between mt-3">
          <button
            onClick={() => go(-1)}
            disabled={index === 0}
            className="flex items-center justify-center w-8 h-8 rounded-full cursor-pointer transition-all duration-150"
            style={{
              background: 'var(--surface-2)',
              border: '1px solid var(--border)',
              color: 'var(--text)',
              opacity: index === 0 ? 0.25 : 1,
            }}
            aria-label="Olahraga sebelumnya"
          >
            <IconChevronLeft />
          </button>

          <div className="flex gap-1.5 items-center">
            {data.exercises.map((_, i) => (
              <button
                key={i}
                onClick={() => { setDirection(i > index ? 1 : -1); setIndex(i) }}
                className="rounded-full transition-all duration-200 cursor-pointer"
                style={{
                  width: i === index ? '20px' : '6px',
                  height: '6px',
                  background: i === index ? '#a3e635' : 'var(--border-bright)',
                }}
                aria-label={`Pilih olahraga ${i + 1}`}
              />
            ))}
          </div>

          <button
            onClick={() => go(1)}
            disabled={index === data.exercises.length - 1}
            className="flex items-center justify-center w-8 h-8 rounded-full cursor-pointer transition-all duration-150"
            style={{
              background: 'var(--surface-2)',
              border: '1px solid var(--border)',
              color: 'var(--text)',
              opacity: index === data.exercises.length - 1 ? 0.25 : 1,
            }}
            aria-label="Olahraga berikutnya"
          >
            <IconChevronRight />
          </button>
        </div>

        <p className="text-center font-mono text-[0.58rem] mt-2" style={{ color: 'var(--muted)' }}>
          {index + 1} / {data.exercises.length} — geser kartu untuk opsi lain
        </p>
      </div>
    </div>
  )
}
