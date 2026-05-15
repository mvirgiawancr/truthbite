'use client'

import { useRef, useState, useEffect, useCallback } from 'react'
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useTransform,
  useSpring,
  animate,
} from 'framer-motion'
import type { AnalysisResult } from '@/types/analysis'
import ZonkMeter from './ZonkMeter'
import SugarSpoons from './SugarSpoons'
import PersonalAlertBanner from './PersonalAlertBanner'
import IngredientTranslator from './IngredientTranslator'
import BurnItOffSwipe from './BurnItOffSwipe'
import VoiceChat from './VoiceChat'
import { useHealthProfile } from '@/store/healthProfile'
import { getPersonalAlerts } from '@/lib/alertSystem'
import { useHapticAlert } from '@/hooks/useHapticAlert'

interface Props {
  result: AnalysisResult
  onReset: () => void
}

/* ── Design tokens ─────────────────────── */
const VERDICT = {
  'AMAN':        { color: '#22c55e', bg: 'rgba(34,197,94,0.12)',  border: 'rgba(34,197,94,0.3)',  glow: 'rgba(34,197,94,0.15)'  },
  'WASPADA':     { color: '#f59e0b', bg: 'rgba(245,158,11,0.12)', border: 'rgba(245,158,11,0.3)', glow: 'rgba(245,158,11,0.15)' },
  'ZONK BANGET': { color: '#f43f5e', bg: 'rgba(244,63,94,0.12)',  border: 'rgba(244,63,94,0.3)',  glow: 'rgba(244,63,94,0.15)'  },
} as const

const CLAIM_STYLE = {
  'TRUE':       { color: '#22c55e', bg: 'rgba(34,197,94,0.08)',  border: 'rgba(34,197,94,0.2)'  },
  'MISLEADING': { color: '#f59e0b', bg: 'rgba(245,158,11,0.08)', border: 'rgba(245,158,11,0.2)' },
  'FALSE':      { color: '#f43f5e', bg: 'rgba(244,63,94,0.08)',  border: 'rgba(244,63,94,0.2)'  },
} as const


/* ── Icons ─────────────────────────────── */
const IconChevron = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 12 15 18 9" />
  </svg>
)

const IconRefresh = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="1 4 1 10 7 10" />
    <path d="M3.51 15a9 9 0 1 0 .49-3.5" />
  </svg>
)

const IconShare = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="18" cy="5" r="3" />
    <circle cx="6" cy="12" r="3" />
    <circle cx="18" cy="19" r="3" />
    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
    <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
  </svg>
)


/* ── StatCounter ────────────────────────── */
function StatCounter({
  value,
  decimals = 1,
  unit,
  label,
}: {
  value: number
  decimals?: number
  unit: string
  label: string
}) {
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    const ctrl = animate(0, value, {
      duration: 1.2,
      ease: 'easeOut',
      delay: 0.6,
      onUpdate: (v) => setDisplay(parseFloat(v.toFixed(decimals))),
    })
    return ctrl.stop
  }, [value, decimals])

  return (
    <div className="flex-1 flex flex-col items-center gap-0.5 py-3">
      <span
        className="tabular-nums font-bold"
        style={{ fontSize: '1.4rem', fontFamily: 'var(--font-mono)', color: 'var(--text)' }}
      >
        {display}
        <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>{unit}</span>
      </span>
      <span className="font-mono text-[0.58rem] tracking-widest uppercase" style={{ color: 'var(--muted)' }}>
        {label}
      </span>
    </div>
  )
}

/* ── ExpandableSection ──────────────────── */
function ExpandableSection({
  label,
  badge,
  children,
  defaultOpen = false,
  accentColor,
  delay = 0,
}: {
  label: string
  badge?: number
  children: React.ReactNode
  defaultOpen?: boolean
  accentColor?: string
  delay?: number
}) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <motion.div
      className="rounded-2xl overflow-hidden cursor-pointer"
      style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.35 }}
      whileHover={{ borderColor: accentColor ? `${accentColor}40` : 'rgba(255,255,255,0.14)' }}
    >
      <button
        className="w-full flex items-center justify-between px-4 py-3.5"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
      >
        <div className="flex items-center gap-2">
          {accentColor && (
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: accentColor }} />
          )}
          <span
            className="font-mono text-[0.65rem] tracking-[0.18em] uppercase"
            style={{ color: 'var(--muted)' }}
          >
            {label}
          </span>
          {badge != null && badge > 0 && (
            <span
              className="font-mono text-[0.6rem] px-1.5 py-0.5 rounded-full"
              style={{ background: 'rgba(255,255,255,0.08)', color: 'var(--muted)' }}
            >
              {badge}
            </span>
          )}
        </div>
        <motion.span
          style={{ color: 'var(--muted)', display: 'flex' }}
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.22 }}
        >
          <IconChevron />
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.4, 0, 0.2, 1] }}
            style={{ overflow: 'hidden' }}
          >
            <div className="px-4 pb-4">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

/* ── Main component ─────────────────────── */
export default function ZonkScoreCard({ result, onReset }: Props) {
  const vc           = VERDICT[result.zonkVerdict]
  const cardRef      = useRef<HTMLDivElement>(null)
  const profile      = useHealthProfile()
  const personalAlerts = getPersonalAlerts(result, profile)
  const isCritical   = result.zonkScore > 60 || personalAlerts.some((a) => a.severity === 'danger')
  const [sharing, setSharing] = useState(false)
  useHapticAlert(isCritical)

  const handleShare = useCallback(async () => {
    setSharing(true)
    try {
      const { generateShareCard } = await import('@/lib/shareCard')
      const dataUrl = await generateShareCard(result)
      if (typeof navigator !== 'undefined' && navigator.share) {
        const blob = await fetch(dataUrl).then((r) => r.blob())
        const file = new File([blob], `truthbite-${result.productName}.png`, { type: 'image/png' })
        await navigator.share({ files: [file], title: `TruthBite: ${result.productName}` })
      } else {
        const a = document.createElement('a')
        a.href = dataUrl
        a.download = `truthbite-${result.productName.replace(/\s+/g, '-')}.png`
        a.click()
      }
    } catch {
      // user cancelled share or error — silent
    } finally {
      setSharing(false)
    }
  }, [result])

  /* 3-D tilt */
  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)
  const rotateX = useSpring(useTransform(rawY, [-0.5, 0.5], [7, -7]), { damping: 30, stiffness: 300 })
  const rotateY = useSpring(useTransform(rawX, [-0.5, 0.5], [-7, 7]), { damping: 30, stiffness: 300 })

  /* Glare position as motion values (reactive, no .get() in JSX) */
  const glareX = useTransform(rawX, [-0.5, 0.5], ['20%', '80%'])

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = cardRef.current!.getBoundingClientRect()
    rawX.set((e.clientX - rect.left) / rect.width - 0.5)
    rawY.set((e.clientY - rect.top) / rect.height - 0.5)
  }
  const handleMouseLeave = () => {
    rawX.set(0)
    rawY.set(0)
  }

  return (
    <motion.div
      className="flex flex-col gap-3 w-full"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >

      {/* ── 3D Hero card ─────────────────── */}
      <div style={{ perspective: '900px' }}>
        <motion.div
          ref={cardRef}
          className="rounded-2xl p-5 relative overflow-hidden"
          style={{
            background: vc.bg,
            border: `1px solid ${vc.border}`,
            rotateX,
            rotateY,
            transformStyle: 'preserve-3d',
            boxShadow: `0 0 40px ${vc.glow}`,
          }}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* Glare overlay — reactive motion value, no .get() */}
          <motion.div
            className="pointer-events-none absolute inset-0 rounded-2xl"
            style={{
              background: useTransform(
                glareX,
                (x) => `radial-gradient(circle at ${x} 30%, rgba(255,255,255,0.06) 0%, transparent 60%)`
              ),
            }}
          />

          {/* Product name */}
          <div className="mb-4">
            <h2
              className="font-display font-extrabold text-xl leading-tight text-white"
              style={{ fontFamily: 'var(--font-syne)' }}
            >
              {result.productName}
            </h2>
            {result.brand && (
              <p className="font-mono text-sm mt-0.5" style={{ color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>
                {result.brand}
              </p>
            )}
          </div>

          {/* Gauge */}
          <div className="flex justify-center">
            <ZonkMeter score={result.zonkScore} />
          </div>

          {/* Verdict banner */}
          <motion.div
            className="mt-4 py-2.5 rounded-xl text-center font-extrabold text-lg tracking-widest"
            style={{
              background: vc.color,
              color: '#050508',
              fontFamily: 'var(--font-syne)',
              boxShadow: `0 4px 20px ${vc.glow}`,
            }}
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{ delay: 0.8, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          >
            {result.zonkVerdict}
          </motion.div>

          <motion.p
            className="text-center mt-2 font-mono text-xs"
            style={{ color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.1 }}
          >
            Kepercayaan AI — {result.confidenceScore}%
          </motion.p>
        </motion.div>
      </div>

      {/* ── Warning banner ───────────────── */}
      {result.warningMessage && (
        <motion.div
          className="rounded-xl p-3.5"
          style={{ background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.3)' }}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5, duration: 0.4 }}
        >
          <p className="text-sm leading-relaxed" style={{ color: '#fca5a5', fontFamily: 'var(--font-dm)' }}>
            {result.warningMessage}
          </p>
        </motion.div>
      )}

      {/* ── Personal alerts ──────────────── */}
      {personalAlerts.length > 0 && (
        <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
          <PersonalAlertBanner alerts={personalAlerts} />
        </motion.div>
      )}

      {/* ── Stats row ────────────────────── */}
      <motion.div
        className="rounded-2xl flex divide-x divide-white/5"
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
        }}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.35 }}
      >
        <StatCounter value={result.sugarGramsPer100}  unit="g"    label="Gula / 100g"    />
        <StatCounter value={result.sodiumMgPer100}    decimals={0} unit="mg"   label="Sodium / 100g"  />
        <StatCounter value={result.caloriesPer100}    decimals={0} unit="kkal" label="Kalori / 100g"  />
      </motion.div>

      {/* ── Warning tags ─────────────────── */}
      {result.warningTags.length > 0 && (
        <motion.div
          className="flex flex-wrap gap-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          {result.warningTags.map((tag, i) => (
            <motion.span
              key={tag}
              className="px-2.5 py-1 rounded-full font-mono text-[0.62rem] tracking-wide uppercase"
              style={{
                background: 'rgba(244,63,94,0.1)',
                border: '1px solid rgba(244,63,94,0.3)',
                color: '#fca5a5',
              }}
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.45 + i * 0.06, type: 'spring', stiffness: 260 }}
            >
              {tag.replace(/_/g, ' ')}
            </motion.span>
          ))}
        </motion.div>
      )}

      {/* ── Sugar spoons ─────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <SugarSpoons
          spoons={result.sugarTspPerServing}
          gramsPerServing={result.sugarGramsPer100}
        />
      </motion.div>

      {/* ── Expandable: Translator Bahan ─── */}
      <ExpandableSection
        label="Translator Bahan"
        badge={result.ingredients?.length ?? 0}
        accentColor="#a3e635"
        defaultOpen
        delay={0.55}
      >
        <IngredientTranslator
          ingredients={result.ingredients ?? []}
          fallbackText={result.ingredientsBrief}
        />
      </ExpandableSection>

      {/* ── Expandable: Bahan Berbahaya ───── */}
      {result.harmfulAdditives.length > 0 && (
        <ExpandableSection
          label="Bahan Berbahaya"
          badge={result.harmfulAdditives.length}
          accentColor="#f43f5e"
          defaultOpen
          delay={0.6}
        >
          <div className="flex flex-col gap-2">
            {result.harmfulAdditives.map((a, i) => (
              <motion.div
                key={i}
                className="rounded-lg p-3"
                style={{
                  background: 'rgba(244,63,94,0.07)',
                  borderLeft: '3px solid rgba(244,63,94,0.55)',
                }}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.08 }}
              >
                <p className="font-bold text-sm" style={{ color: '#fca5a5', fontFamily: 'var(--font-syne)' }}>
                  {a.name}
                </p>
                <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--muted)', fontFamily: 'var(--font-dm)' }}>
                  {a.risk}
                </p>
              </motion.div>
            ))}
          </div>
        </ExpandableSection>
      )}

      {/* ── Expandable: Klaim Marketing ───── */}
      {result.marketingClaims.length > 0 && (
        <ExpandableSection
          label="Klaim Marketing"
          badge={result.marketingClaims.length}
          accentColor="#f59e0b"
          defaultOpen
          delay={0.65}
        >
          <div className="flex flex-col gap-2">
            {result.marketingClaims.map((c, i) => {
              const cs = CLAIM_STYLE[c.verdict]
              return (
                <motion.div
                  key={i}
                  className="rounded-lg p-3"
                  style={{ background: cs.bg, border: `1px solid ${cs.border}` }}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.08 }}
                >
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <p className="text-sm flex-1 leading-snug" style={{ color: 'var(--text)', fontFamily: 'var(--font-dm)' }}>
                      &ldquo;{c.claim}&rdquo;
                    </p>
                    <span
                      className="font-mono text-[0.58rem] font-semibold tracking-widest uppercase shrink-0 pt-0.5"
                      style={{ color: cs.color }}
                    >
                      {c.verdict}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--muted)', fontFamily: 'var(--font-dm)' }}>
                    {c.explanation}
                  </p>
                </motion.div>
              )
            })}
          </div>
        </ExpandableSection>
      )}

      {/* ── Expandable: Burn It Off ────────── */}
      <ExpandableSection
        label="Burn It Off"
        accentColor="#a3e635"
        defaultOpen
        delay={0.7}
      >
        <BurnItOffSwipe data={result.burnItOff} />
      </ExpandableSection>

      {/* ── Expandable: Tanya AI Mentor ────── */}
      <ExpandableSection
        label="Tanya AI Mentor"
        accentColor="#a3e635"
        delay={0.75}
      >
        <VoiceChat result={result} />
      </ExpandableSection>

      {/* ── Action row: Share + Reset ──────── */}
      <motion.div
        className="flex gap-2"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.85 }}
      >
        <motion.button
          onClick={handleShare}
          disabled={sharing}
          className="flex items-center justify-center gap-2 py-3.5 rounded-xl font-medium text-sm cursor-pointer disabled:opacity-50"
          style={{
            width: '52px',
            flexShrink: 0,
            border: '1px solid var(--border-bright)',
            color: 'var(--muted)',
          }}
          whileHover={{ backgroundColor: 'rgba(255,255,255,0.04)', color: 'var(--text)' }}
          whileTap={{ scale: 0.95 }}
        >
          {sharing ? (
            <motion.div
              className="w-4 h-4 rounded-full border-t-2"
              style={{ borderColor: '#a3e635' }}
              animate={{ rotate: 360 }}
              transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
            />
          ) : (
            <IconShare />
          )}
        </motion.button>

        <motion.button
          onClick={onReset}
          className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl font-medium text-sm cursor-pointer"
          style={{
            border: '1px solid var(--border-bright)',
            color: 'var(--muted)',
            fontFamily: 'var(--font-dm)',
          }}
          whileHover={{ backgroundColor: 'rgba(255,255,255,0.04)', color: 'var(--text)' }}
          whileTap={{ scale: 0.98 }}
        >
          <IconRefresh /> Scan Produk Lain
        </motion.button>
      </motion.div>
    </motion.div>
  )
}
