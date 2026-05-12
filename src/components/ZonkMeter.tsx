'use client'

import { motion, animate } from 'framer-motion'
import { useEffect, useState, useId } from 'react'

interface ZonkMeterProps {
  score: number
}

export default function ZonkMeter({ score }: ZonkMeterProps) {
  const filterId = useId().replace(/:/g, '')
  const [display, setDisplay] = useState(0)

  const color =
    score <= 30 ? '#22c55e' : score <= 60 ? '#f59e0b' : '#f43f5e'
  const glowColor =
    score <= 30 ? 'rgba(34,197,94,0.6)' : score <= 60 ? 'rgba(245,158,11,0.6)' : 'rgba(244,63,94,0.6)'

  const radius    = 72
  const arc       = Math.PI * radius
  const dashOffset = arc - (score / 100) * arc

  // Count-up
  useEffect(() => {
    const ctrl = animate(0, score, {
      duration: 1.4,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setDisplay(Math.round(v)),
    })
    return ctrl.stop
  }, [score])

  return (
    <div className="flex flex-col items-center select-none">
      <svg
        width="188"
        height="104"
        viewBox="0 0 188 104"
        aria-label={`Zonk Score: ${score}`}
        style={{ overflow: 'visible' }}
      >
        <defs>
          <filter id={`glow-${filterId}`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Background track */}
        <path
          d="M 16 96 A 78 78 0 0 1 172 96"
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth="14"
          strokeLinecap="round"
        />

        {/* Glow layer */}
        <motion.path
          d="M 16 96 A 78 78 0 0 1 172 96"
          fill="none"
          stroke={glowColor}
          strokeWidth="20"
          strokeLinecap="round"
          strokeDasharray={arc}
          initial={{ strokeDashoffset: arc }}
          animate={{ strokeDashoffset: dashOffset }}
          transition={{ duration: 1.3, ease: 'easeOut' }}
          style={{ filter: 'blur(8px)' }}
        />

        {/* Main arc */}
        <motion.path
          d="M 16 96 A 78 78 0 0 1 172 96"
          fill="none"
          stroke={color}
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={arc}
          initial={{ strokeDashoffset: arc }}
          animate={{ strokeDashoffset: dashOffset }}
          transition={{ duration: 1.3, ease: 'easeOut' }}
        />
      </svg>

      {/* Counting score number */}
      <motion.div
        className="-mt-12 tabular-nums"
        style={{
          fontSize: '4rem',
          lineHeight: 1,
          fontWeight: 800,
          color,
          fontFamily: 'var(--font-mono)',
          textShadow: `0 0 24px ${glowColor}`,
        }}
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.5, duration: 0.4, type: 'spring', stiffness: 200 }}
        aria-label={`Score: ${score}`}
      >
        {display}
      </motion.div>

      {/* /100 label */}
      <motion.p
        className="font-mono text-xs mt-1"
        style={{ color: 'var(--muted)' }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
      >
        / 100
      </motion.p>
    </div>
  )
}
