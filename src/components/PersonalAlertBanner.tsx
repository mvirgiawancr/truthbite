'use client'

import { motion, AnimatePresence } from 'framer-motion'
import type { PersonalAlert } from '@/lib/alertSystem'

const IconShield = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
)

const IconTriangle = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
    <line x1="12" y1="9" x2="12" y2="13" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
)

interface Props {
  alerts: PersonalAlert[]
}

export default function PersonalAlertBanner({ alerts }: Props) {
  if (alerts.length === 0) return null

  return (
    <AnimatePresence>
      <motion.div
        className="flex flex-col gap-2"
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="flex items-center gap-2">
          <span
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono text-[0.6rem] tracking-[0.15em] uppercase font-semibold"
            style={{ background: 'rgba(244,63,94,0.15)', color: '#f43f5e', border: '1px solid rgba(244,63,94,0.4)' }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
            Peringatan Profil Kesehatan
          </span>
        </div>

        {alerts.map((alert, i) => {
          const isDanger  = alert.severity === 'danger'
          const color     = isDanger ? '#f43f5e' : '#f59e0b'
          const bg        = isDanger ? 'rgba(244,63,94,0.08)' : 'rgba(245,158,11,0.08)'
          const border    = isDanger ? 'rgba(244,63,94,0.35)' : 'rgba(245,158,11,0.35)'
          const textColor = isDanger ? '#fca5a5' : '#fcd34d'

          return (
            <motion.div
              key={i}
              className="flex items-start gap-3 rounded-xl p-3.5"
              style={{ background: bg, border: `1px solid ${border}` }}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.07, duration: 0.3 }}
            >
              <span style={{ color, flexShrink: 0, marginTop: '2px' }}>
                {isDanger ? <IconShield /> : <IconTriangle />}
              </span>
              <p
                className="text-sm leading-relaxed font-medium"
                style={{ color: textColor, fontFamily: 'var(--font-dm)' }}
              >
                {alert.message}
              </p>
            </motion.div>
          )
        })}
      </motion.div>
    </AnimatePresence>
  )
}
