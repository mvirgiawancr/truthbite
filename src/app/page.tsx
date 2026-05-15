'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { motion, useInView, useMotionValue, useTransform, animate } from 'framer-motion'

/* ── SVG Icons ─────────────────────────────────────────────── */
const IconScan = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/>
    <path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/>
    <rect x="7" y="7" width="10" height="10" rx="1"/>
  </svg>
)
const IconCompare = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="3" width="9" height="18" rx="2"/><rect x="13" y="3" width="9" height="18" rx="2"/>
  </svg>
)
const IconShield = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
  </svg>
)
const IconMic = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
    <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
    <line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/>
  </svg>
)
const IconArrow = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
  </svg>
)
const IconCheck = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
)
const IconZap = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
  </svg>
)

/* ── Animated counter ──────────────────────────────────────── */
function AnimatedNumber({ target, suffix = '' }: { target: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true })
  const mv = useMotionValue(0)
  const display = useTransform(mv, (v) => Math.round(v).toLocaleString('id-ID') + suffix)

  useEffect(() => {
    if (!inView) return
    const ctrl = animate(mv, target, { duration: 1.6, ease: 'easeOut' })
    return ctrl.stop
  }, [inView, mv, target])

  return <motion.span ref={ref}>{display}</motion.span>
}

/* ── Phone Mockup ──────────────────────────────────────────── */
function PhoneMockup() {
  const [shown, setShown] = useState(false)
  useEffect(() => { const t = setTimeout(() => setShown(true), 400); return () => clearTimeout(t) }, [])

  return (
    <div className="relative flex items-center justify-center" style={{ perspective: '1000px' }}>
      {/* Glow */}
      <div className="absolute inset-0 rounded-full" style={{
        background: 'radial-gradient(ellipse 60% 80% at 50% 50%, rgba(163,230,53,0.18) 0%, transparent 70%)',
        filter: 'blur(24px)',
      }} />

      {/* Phone frame */}
      <motion.div
        className="relative rounded-[2.8rem] overflow-hidden shadow-2xl"
        style={{
          width: 'min(280px, 72vw)',
          height: 'min(560px, 144vw)',
          background: '#0a0a0d',
          border: '2px solid rgba(255,255,255,0.12)',
          boxShadow: '0 32px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.04)',
        }}
        initial={{ rotateY: -15, opacity: 0, y: 30 }}
        animate={shown ? { rotateY: -8, opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* Notch */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-6 rounded-b-2xl z-10"
             style={{ background: '#0a0a0d' }} />

        {/* Status bar */}
        <div className="flex items-center justify-between px-6 pt-2 pb-1">
          <span className="font-mono text-[0.55rem]" style={{ color: 'rgba(255,255,255,0.4)' }}>9:41</span>
          <div className="flex gap-1">
            {[3, 2, 1].map(i => (
              <div key={i} className="w-1 rounded-sm" style={{ height: `${i * 4 + 2}px`, background: 'rgba(255,255,255,0.4)' }} />
            ))}
            <div className="w-4 h-2.5 rounded-sm border ml-1" style={{ borderColor: 'rgba(255,255,255,0.4)' }}>
              <div className="h-full w-2/3 rounded-sm" style={{ background: '#a3e635' }} />
            </div>
          </div>
        </div>

        {/* App content */}
        <div className="px-3 pb-3 flex flex-col gap-2 overflow-hidden" style={{ height: 'calc(100% - 48px)' }}>
          {/* Header */}
          <div className="flex items-center justify-between px-1">
            <span className="font-display font-extrabold" style={{ fontSize: '1.1rem', color: '#f2f2f2', fontFamily: 'var(--font-syne)' }}>TruthBite</span>
            <div className="w-6 h-6 rounded-full flex items-center justify-center"
                 style={{ background: 'rgba(163,230,53,0.15)', border: '1px solid rgba(163,230,53,0.3)' }}>
              <div className="w-1.5 h-1.5 rounded-full" style={{ background: '#a3e635' }} />
            </div>
          </div>

          {/* Score card */}
          <motion.div
            className="rounded-2xl p-3 relative overflow-hidden"
            style={{ background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.3)' }}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={shown ? { opacity: 1, scale: 1 } : {}}
            transition={{ delay: 0.5, duration: 0.4 }}
          >
            <p className="font-display font-bold text-white text-xs mb-0.5" style={{ fontFamily: 'var(--font-syne)' }}>Mie Goreng Instan</p>
            <p className="font-mono text-[0.5rem] mb-2" style={{ color: 'rgba(255,255,255,0.4)' }}>Generic Brand</p>

            {/* Mini gauge */}
            <div className="flex items-center gap-2">
              <div className="relative w-12 h-12">
                <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                  <circle cx="18" cy="18" r="14" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="3" />
                  <motion.circle
                    cx="18" cy="18" r="14" fill="none"
                    stroke="#f43f5e" strokeWidth="3"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 14}`}
                    initial={{ strokeDashoffset: 2 * Math.PI * 14 }}
                    animate={shown ? { strokeDashoffset: 2 * Math.PI * 14 * (1 - 0.74) } : {}}
                    transition={{ delay: 0.8, duration: 1.2, ease: 'easeOut' }}
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="font-mono font-bold text-sm" style={{ color: '#f43f5e' }}>74</span>
                </div>
              </div>
              <div>
                <motion.div
                  className="font-display font-bold text-sm px-2 py-1 rounded-lg"
                  style={{ background: '#f43f5e', color: '#fff', fontFamily: 'var(--font-syne)', fontSize: '0.65rem' }}
                  initial={{ scaleX: 0 }}
                  animate={shown ? { scaleX: 1 } : {}}
                  transition={{ delay: 1, duration: 0.35 }}
                >
                  ZONK BANGET
                </motion.div>
              </div>
            </div>
          </motion.div>

          {/* Stats */}
          <motion.div
            className="rounded-xl flex divide-x"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', borderColor: 'rgba(255,255,255,0.07)' }}
            initial={{ opacity: 0 }}
            animate={shown ? { opacity: 1 } : {}}
            transition={{ delay: 0.7 }}
          >
            {[['18g', 'Gula'], ['720mg', 'Sodium'], ['450', 'kkal']].map(([val, lbl]) => (
              <div key={lbl} className="flex-1 py-1.5 text-center">
                <p className="font-mono font-bold text-xs" style={{ color: '#f2f2f2' }}>{val}</p>
                <p className="font-mono" style={{ fontSize: '0.45rem', color: 'rgba(255,255,255,0.35)' }}>{lbl}</p>
              </div>
            ))}
          </motion.div>

          {/* Warning tags */}
          <motion.div
            className="flex flex-wrap gap-1"
            initial={{ opacity: 0 }}
            animate={shown ? { opacity: 1 } : {}}
            transition={{ delay: 0.9 }}
          >
            {['TINGGI SODIUM', 'PENGAWET', 'MSG'].map((tag) => (
              <span key={tag} className="font-mono px-1.5 py-0.5 rounded-full"
                    style={{ fontSize: '0.45rem', background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.25)', color: '#fca5a5' }}>
                {tag}
              </span>
            ))}
          </motion.div>

          {/* Ingredient brief */}
          <motion.div
            className="rounded-xl p-2"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}
            initial={{ opacity: 0 }}
            animate={shown ? { opacity: 1 } : {}}
            transition={{ delay: 1.1 }}
          >
            <p className="font-mono mb-1" style={{ fontSize: '0.48rem', color: 'rgba(163,230,53,0.7)', letterSpacing: '0.12em' }}>
              TRANSLATOR BAHAN
            </p>
            <p style={{ fontSize: '0.52rem', color: 'rgba(255,255,255,0.45)', fontFamily: 'var(--font-dm)', lineHeight: 1.5 }}>
              Mengandung MSG, TBHQ (pengawet sintetik), dan kadar sodium sangat tinggi.
            </p>
          </motion.div>
        </div>

        {/* Home indicator */}
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-20 h-1 rounded-full"
             style={{ background: 'rgba(255,255,255,0.2)' }} />
      </motion.div>
    </div>
  )
}

/* ── Feature card ──────────────────────────────────────────── */
function FeatureCard({ icon, title, desc, color, delay }: {
  icon: React.ReactNode
  title: string
  desc: string
  color: string
  delay: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })

  return (
    <motion.div
      ref={ref}
      className="rounded-2xl p-5 flex flex-col gap-3 cursor-default"
      style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
      initial={{ opacity: 0, y: 24 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ delay, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ borderColor: color + '40', boxShadow: `0 0 24px ${color}12` }}
    >
      <div className="w-10 h-10 rounded-xl flex items-center justify-center"
           style={{ background: color + '18', color, border: `1px solid ${color}30` }}>
        {icon}
      </div>
      <div>
        <h3 className="font-display font-bold text-white mb-1.5" style={{ fontFamily: 'var(--font-syne)', fontSize: '1rem' }}>
          {title}
        </h3>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)', fontFamily: 'var(--font-dm)' }}>
          {desc}
        </p>
      </div>
    </motion.div>
  )
}

/* ── Step card ─────────────────────────────────────────────── */
function StepCard({ num, title, desc, delay }: { num: string; title: string; desc: string; delay: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })
  return (
    <motion.div
      ref={ref}
      className="flex gap-4 items-start"
      initial={{ opacity: 0, x: -20 }}
      animate={inView ? { opacity: 1, x: 0 } : {}}
      transition={{ delay, duration: 0.4 }}
    >
      <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 font-display font-bold text-sm"
           style={{ background: '#a3e635', color: '#0a0a0a', fontFamily: 'var(--font-syne)' }}>
        {num}
      </div>
      <div>
        <h3 className="font-display font-bold text-white mb-1" style={{ fontFamily: 'var(--font-syne)' }}>{title}</h3>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)', fontFamily: 'var(--font-dm)' }}>{desc}</p>
      </div>
    </motion.div>
  )
}

/* ── Main Landing Page ─────────────────────────────────────── */
export default function LandingPage() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>

      {/* ── Navbar ───────────────────────────────────────────── */}
      <nav
        className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
        style={{
          background: scrolled ? 'rgba(6,6,9,0.92)' : 'transparent',
          borderBottom: scrolled ? '1px solid rgba(255,255,255,0.07)' : '1px solid transparent',
          backdropFilter: scrolled ? 'blur(20px)' : 'none',
        }}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
          <div className="flex items-end gap-1.5">
            <span className="font-display font-extrabold text-2xl text-white" style={{ fontFamily: 'var(--font-syne)' }}>
              TruthBite
            </span>
            <span className="mb-0.5 w-2 h-5 animate-blink" style={{ background: '#a3e635', display: 'inline-block' }} aria-hidden="true" />
          </div>
          <div className="flex items-center gap-3">
            <Link href="/scan"
              className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-xl font-mono text-xs tracking-widest uppercase cursor-pointer transition-all duration-200"
              style={{ color: 'var(--muted)', border: '1px solid var(--border)' }}
            >
              Buka App
            </Link>
            <Link href="/scan"
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-display font-bold text-sm cursor-pointer transition-all duration-200"
              style={{ background: '#a3e635', color: '#0a0a0a', fontFamily: 'var(--font-syne)' }}
            >
              Mulai Scan
              <IconArrow />
            </Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="relative min-h-screen flex items-center pt-16 overflow-hidden">
        {/* Background elements */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full"
               style={{ background: 'radial-gradient(circle, rgba(163,230,53,0.06) 0%, transparent 70%)' }} />
          {/* Grid pattern */}
          <div className="absolute inset-0 opacity-[0.03]"
               style={{ backgroundImage: 'linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 w-full">
          <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16">

            {/* Text content */}
            <div className="flex-1 text-center lg:text-left order-2 lg:order-1">
              {/* Badge */}
              <motion.div
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-6"
                style={{ background: 'rgba(163,230,53,0.08)', border: '1px solid rgba(163,230,53,0.25)' }}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
              >
                <span style={{ color: '#a3e635' }}><IconZap /></span>
                <span className="font-mono text-[0.65rem] tracking-widest uppercase" style={{ color: '#a3e635' }}>
                  Powered by Google Gemini AI
                </span>
              </motion.div>

              {/* Headline */}
              <motion.h1
                className="font-display font-extrabold leading-none mb-6"
                style={{ fontFamily: 'var(--font-syne)', fontSize: 'clamp(2.4rem, 6vw, 4rem)', color: '#f2f2f2' }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1, duration: 0.5 }}
              >
                Ungkap Kebenaran<br />
                <span style={{ color: '#a3e635' }}>Di Balik Label</span><br />
                Makananmu
              </motion.h1>

              <motion.p
                className="text-lg leading-relaxed mb-8 max-w-lg mx-auto lg:mx-0"
                style={{ color: 'rgba(255,255,255,0.55)', fontFamily: 'var(--font-dm)' }}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.5 }}
              >
                Foto label makanan → AI analisis bahan berbahaya, klaim marketing menyesatkan,
                dan risiko kesehatan yang sengaja disembunyikan dari kamu.
              </motion.p>

              {/* CTAs */}
              <motion.div
                className="flex flex-col sm:flex-row items-center gap-3 justify-center lg:justify-start"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.5 }}
              >
                <Link href="/scan"
                  className="w-full sm:w-auto flex items-center justify-center gap-2 px-7 py-4 rounded-2xl font-display font-bold text-base cursor-pointer transition-all duration-200 hover:opacity-90 active:scale-95"
                  style={{ background: '#a3e635', color: '#0a0a0a', fontFamily: 'var(--font-syne)', boxShadow: '0 0 30px rgba(163,230,53,0.25)' }}
                >
                  Scan Sekarang — Gratis
                  <IconArrow />
                </Link>
                <Link href="/compare"
                  className="w-full sm:w-auto flex items-center justify-center gap-2 px-7 py-4 rounded-2xl font-medium text-base cursor-pointer transition-all duration-200 hover:border-white/20"
                  style={{ border: '1px solid rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.7)', fontFamily: 'var(--font-dm)' }}
                >
                  Coba Compare Mode
                </Link>
              </motion.div>

              {/* Trust points */}
              <motion.div
                className="flex flex-wrap items-center gap-4 mt-8 justify-center lg:justify-start"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
              >
                {['Gratis selamanya', 'Tanpa daftar', 'Analisis real-time'].map((item) => (
                  <div key={item} className="flex items-center gap-1.5">
                    <span className="w-4 h-4 rounded-full flex items-center justify-center"
                          style={{ background: 'rgba(163,230,53,0.15)', color: '#a3e635' }}>
                      <IconCheck />
                    </span>
                    <span className="font-mono text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>{item}</span>
                  </div>
                ))}
              </motion.div>
            </div>

            {/* Phone mockup */}
            <motion.div
              className="flex-1 flex justify-center order-1 lg:order-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
            >
              <PhoneMockup />
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── Stats strip ──────────────────────────────────────── */}
      <section className="py-12 border-y" style={{ borderColor: 'rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.015)' }}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-10 sm:gap-8 text-center">
            {[
              { value: 5000, suffix: '+', label: 'Total Scan' },
              { value: 98, suffix: '%', label: 'Akurasi AI' },
              { value: 1000, suffix: '+', label: 'Bahan Dikenali' },
              { value: 24, suffix: '/7', label: 'Selalu Online' },
            ].map(({ value, suffix, label }) => (
              <div key={label}>
                <div className="font-display font-extrabold mb-2" style={{ fontFamily: 'var(--font-syne)', fontSize: 'clamp(1.6rem, 4vw, 2.4rem)', color: '#a3e635' }}>
                  <AnimatedNumber target={value} suffix={suffix} />
                </div>
                <p className="font-mono text-xs tracking-widest uppercase" style={{ color: 'rgba(255,255,255,0.35)' }}>{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ─────────────────────────────────────────── */}
      <section className="py-20 sm:py-28">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-14">
            <p className="font-mono text-xs tracking-widest uppercase mb-3" style={{ color: 'rgba(163,230,53,0.6)' }}>Fitur Unggulan</p>
            <h2 className="font-display font-extrabold text-white mb-4"
                style={{ fontFamily: 'var(--font-syne)', fontSize: 'clamp(1.8rem, 4vw, 2.8rem)' }}>
              Semua yang kamu butuhkan<br className="hidden sm:block" /> untuk makan lebih cerdas
            </h2>
            <p className="text-base max-w-2xl mx-auto" style={{ color: 'rgba(255,255,255,0.45)', fontFamily: 'var(--font-dm)' }}>
              Empat fitur powerful yang bekerja bersama untuk membantu kamu membuat keputusan konsumsi yang lebih baik.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <FeatureCard
              icon={<IconScan />}
              title="Scanner AI"
              desc="Upload foto label → Gemini menganalisis semua bahan, kandungan gizi, dan risiko kesehatan dalam detik."
              color="#a3e635"
              delay={0}
            />
            <FeatureCard
              icon={<IconCompare />}
              title="Compare Mode"
              desc="Duel dua produk secara head-to-head. Radar chart 5 dimensi dan winner verdict objektif dari AI."
              color="#22c55e"
              delay={0.1}
            />
            <FeatureCard
              icon={<IconShield />}
              title="Health Guard"
              desc="Input kondisi kesehatanmu — diabetes, hipertensi, alergi — dan dapatkan alert personal saat bahaya terdeteksi."
              color="#f59e0b"
              delay={0.2}
            />
            <FeatureCard
              icon={<IconMic />}
              title="Voice AI Mentor"
              desc="Tanya pertanyaan via suara atau teks setelah scan. AI menjawab dengan konteks produk yang tepat."
              color="#a78bfa"
              delay={0.3}
            />
          </div>
        </div>
      </section>

      {/* ── How it works ─────────────────────────────────────── */}
      <section className="py-20 sm:py-28" style={{ background: 'rgba(255,255,255,0.015)', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col lg:flex-row gap-12 lg:gap-20 items-start">
            <div className="flex-1">
              <p className="font-mono text-xs tracking-widest uppercase mb-3" style={{ color: 'rgba(163,230,53,0.6)' }}>Cara Kerja</p>
              <h2 className="font-display font-extrabold text-white mb-4"
                  style={{ fontFamily: 'var(--font-syne)', fontSize: 'clamp(1.8rem, 4vw, 2.8rem)' }}>
                3 langkah<br />menuju keputusan<br />
                <span style={{ color: '#a3e635' }}>yang lebih bijak</span>
              </h2>
              <p className="text-base" style={{ color: 'rgba(255,255,255,0.45)', fontFamily: 'var(--font-dm)' }}>
                Tidak perlu daftar, tidak perlu install. Buka browser, scan, dan dapatkan analisis mendalam dalam hitungan detik.
              </p>
            </div>

            <div className="flex-1 flex flex-col gap-8">
              <StepCard
                num="1"
                title="Upload atau Foto Label"
                desc="Ambil foto langsung dari kamera atau upload gambar label makanan dari galeri kamu."
                delay={0}
              />
              <div className="w-px h-6 rounded-full ml-5" style={{ background: 'linear-gradient(to bottom, rgba(163,230,53,0.4), transparent)' }} />
              <StepCard
                num="2"
                title="AI Analisis Mendalam"
                desc="Google Gemini memproses setiap bahan, membandingkan dengan database nutrisi, dan mendeteksi taktik marketing menyesatkan."
                delay={0.15}
              />
              <div className="w-px h-6 rounded-full ml-5" style={{ background: 'linear-gradient(to bottom, rgba(163,230,53,0.4), transparent)' }} />
              <StepCard
                num="3"
                title="Keputusan Berbasis Data"
                desc="Dapatkan ZonkScore, alert personal, dan rekomendasi konkret. Share hasilnya ke keluarga dan teman."
                delay={0.3}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ── Warning section ──────────────────────────────────── */}
      <section className="py-16 sm:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <motion.div
            className="rounded-3xl p-8 sm:p-12 text-center"
            style={{
              background: 'linear-gradient(135deg, rgba(244,63,94,0.08) 0%, rgba(163,230,53,0.04) 100%)',
              border: '1px solid rgba(244,63,94,0.2)',
            }}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-6"
                 style={{ background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.3)' }}>
              <span className="font-mono text-xs tracking-widest uppercase" style={{ color: '#f43f5e' }}>
                Tahukah kamu?
              </span>
            </div>
            <h2 className="font-display font-extrabold text-white mb-4"
                style={{ fontFamily: 'var(--font-syne)', fontSize: 'clamp(1.5rem, 3.5vw, 2.2rem)' }}>
              Rata-rata orang mengonsumsi <span style={{ color: '#f43f5e' }}>22 sendok teh gula</span> per hari
            </h2>
            <p className="text-base max-w-2xl mx-auto mb-8" style={{ color: 'rgba(255,255,255,0.5)', fontFamily: 'var(--font-dm)' }}>
              Padahal WHO merekomendasikan maksimal 6 sendok teh per hari. Sebagian besar gula tersembunyi dalam produk yang terlihat &quot;sehat&quot;. TruthBite mengungkap semuanya.
            </p>
            <Link href="/scan"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl font-display font-bold cursor-pointer transition-all hover:opacity-90"
              style={{ background: '#a3e635', color: '#0a0a0a', fontFamily: 'var(--font-syne)', boxShadow: '0 0 30px rgba(163,230,53,0.2)' }}
            >
              Cek Produk yang Kamu Punya
              <IconArrow />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ── Final CTA ────────────────────────────────────────── */}
      <section className="py-20 sm:py-28" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="font-display font-extrabold text-white mb-4"
                style={{ fontFamily: 'var(--font-syne)', fontSize: 'clamp(2rem, 5vw, 3.5rem)', lineHeight: 1.1 }}>
              Mulai Scan Sekarang.<br />
              <span style={{ color: '#a3e635' }}>100% Gratis.</span>
            </h2>
            <p className="text-lg mb-10" style={{ color: 'rgba(255,255,255,0.4)', fontFamily: 'var(--font-dm)' }}>
              Tidak perlu daftar. Tidak perlu install. Langsung dari browser kamu.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/scan"
                className="w-full sm:w-auto flex items-center justify-center gap-3 px-10 py-5 rounded-2xl font-display font-bold text-lg cursor-pointer transition-all hover:opacity-90 active:scale-95"
                style={{ background: '#a3e635', color: '#0a0a0a', fontFamily: 'var(--font-syne)', boxShadow: '0 0 48px rgba(163,230,53,0.3)' }}
              >
                Scan Produk Pertamamu
                <IconArrow />
              </Link>
              <Link href="/compare"
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-5 rounded-2xl font-medium text-base cursor-pointer transition-all hover:border-white/20"
                style={{ border: '1px solid rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.6)', fontFamily: 'var(--font-dm)' }}
              >
                Atau coba Compare Mode
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Footer ───────────────────────────────────────────── */}
      <footer className="py-10 border-t" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-end gap-1.5">
            <span className="font-display font-extrabold text-xl text-white" style={{ fontFamily: 'var(--font-syne)' }}>TruthBite</span>
            <span className="mb-0.5 w-1.5 h-4" style={{ background: '#a3e635', display: 'inline-block' }} />
          </div>
          <p className="font-mono text-xs text-center" style={{ color: 'rgba(255,255,255,0.25)' }}>
            Scan · Reveal · Decide — Powered by Google Gemini AI
          </p>
          <div className="flex gap-4">
            <Link href="/scan" className="font-mono text-xs transition-colors cursor-pointer" style={{ color: 'rgba(255,255,255,0.3)' }}>Scan</Link>
            <Link href="/compare" className="font-mono text-xs transition-colors cursor-pointer" style={{ color: 'rgba(255,255,255,0.3)' }}>Compare</Link>
            <Link href="/history" className="font-mono text-xs transition-colors cursor-pointer" style={{ color: 'rgba(255,255,255,0.3)' }}>History</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
