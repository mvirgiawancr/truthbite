'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useHealthProfile } from '@/store/healthProfile'
import { useUI } from '@/store/ui'
import type { AllergenType, DietType } from '@/types/healthProfile'
import { ALLERGEN_LABEL, DIET_LABEL } from '@/types/healthProfile'

const IconX = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
  </svg>
)
const IconCheck = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
)
const IconArrowRight = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
  </svg>
)
const IconArrowLeft = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" />
  </svg>
)

const CONDITION_FIELDS = [
  { key: 'isDiabetic'        as const, label: 'Diabetes / Gula Darah Tinggi', desc: 'Monitor gula, hindari high-glycemic foods' },
  { key: 'isHypertensive'    as const, label: 'Hipertensi / Tekanan Darah',   desc: 'Batasi sodium, hindari makanan asin' },
  { key: 'hasHeartCondition' as const, label: 'Penyakit Jantung',             desc: 'Perlu perhatian ekstra pada lemak & sodium' },
  { key: 'isPregnant'        as const, label: 'Sedang Hamil',                 desc: 'Hindari pewarna buatan & alergen tertentu' },
  { key: 'hasKidneyIssue'    as const, label: 'Masalah Ginjal',               desc: 'Sodium & kalium harus dipantau ketat' },
]

const ALLERGENS: AllergenType[] = ['DAIRY', 'GLUTEN', 'NUTS', 'SOY', 'SEAFOOD', 'EGGS', 'CORN']
const DIETS: DietType[]         = ['OMNIVORE', 'VEGETARIAN', 'VEGAN', 'KETO', 'LOW_CARB']
const STEP_LABELS               = ['Kondisi', 'Alergi', 'Pola Makan']

const stepVariants = {
  enter:  (d: number) => ({ x: d > 0 ? 56 : -56, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit:   (d: number) => ({ x: d < 0 ? 56 : -56, opacity: 0 }),
}

export default function HealthProfileModal({ onClose }: { onClose: () => void }) {
  const store              = useHealthProfile()
  const [step, setStep]    = useState(0)
  const [dir, setDir]      = useState(1)

  // Register with UI store so BottomNav auto-hides while modal is open
  useEffect(() => {
    const { pushModal, popModal } = useUI.getState()
    pushModal()
    return () => popModal()
  }, [])

  const go = (d: number) => { setDir(d); setStep((s) => s + d) }

  const handleSave = () => { store.markOnboarded(); onClose() }
  const handleSkip = () => { store.markOnboarded(); onClose() }

  return (
    <>
      {/* Backdrop — z-[60] sits above bottom nav (z-50) */}
      <motion.div
        className="fixed inset-0 z-[60]"
        style={{ background: 'rgba(6,6,9,0.82)', backdropFilter: 'blur(6px)' }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />

      {/* Bottom sheet */}
      <motion.div
        className="fixed bottom-0 left-0 right-0 z-[70] rounded-t-[28px]"
        style={{ background: '#13131a', border: '1px solid rgba(255,255,255,0.09)', maxHeight: '92dvh', display: 'flex', flexDirection: 'column' }}
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 30, stiffness: 280 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-1 shrink-0">
          <div className="w-10 h-1 rounded-full" style={{ background: 'rgba(255,255,255,0.14)' }} />
        </div>

        {/* Scrollable body — footer is rendered as a sibling below, so it never gets clipped */}
        <div className="px-5 pt-3 pb-4 overflow-y-auto flex-1 min-h-0">
          {/* Header */}
          <div className="flex items-start justify-between mb-5">
            <div>
              <h2 className="font-display text-[1.35rem] font-extrabold text-white leading-tight" style={{ fontFamily: 'var(--font-syne)' }}>
                Profil Kesehatanmu
              </h2>
              <p className="text-xs mt-0.5" style={{ color: 'var(--muted)', fontFamily: 'var(--font-dm)' }}>
                Agar TruthBite bisa beri peringatan personal
              </p>
            </div>
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                onClick={handleSkip}
                className="text-xs cursor-pointer"
                style={{ color: 'var(--muted)', fontFamily: 'var(--font-dm)' }}
              >
                Lewati
              </button>
              <button
                onClick={onClose}
                className="flex items-center justify-center w-8 h-8 rounded-full cursor-pointer"
                style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', color: 'var(--muted)' }}
                aria-label="Tutup modal"
              >
                <IconX />
              </button>
            </div>
          </div>

          {/* Step progress */}
          <div className="flex gap-2 mb-6">
            {STEP_LABELS.map((label, i) => (
              <div key={i} className="flex-1">
                <motion.div
                  className="h-0.5 rounded-full mb-1"
                  animate={{ background: i <= step ? '#a3e635' : 'rgba(255,255,255,0.07)' }}
                  transition={{ duration: 0.3 }}
                />
                <span className="font-mono text-[0.55rem] tracking-wide uppercase" style={{ color: i === step ? '#a3e635' : 'var(--muted)' }}>
                  {label}
                </span>
              </div>
            ))}
          </div>

          {/* Step content */}
          <div className="relative overflow-hidden" style={{ minHeight: '280px' }}>
            <AnimatePresence initial={false} custom={dir} mode="wait">
              <motion.div
                key={step}
                custom={dir}
                variants={stepVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
              >
                {/* ── Step 0: Conditions ── */}
                {step === 0 && (
                  <div className="flex flex-col gap-2.5">
                    <p className="font-mono text-[0.6rem] tracking-[0.16em] uppercase mb-1" style={{ color: 'var(--muted)' }}>
                      Pilih kondisi yang berlaku (boleh lebih dari satu)
                    </p>
                    {CONDITION_FIELDS.map(({ key, label, desc }) => {
                      const checked = !!store[key]
                      return (
                        <motion.button
                          key={key}
                          onClick={() => store.setField(key, !checked as never)}
                          className="flex items-center gap-3 p-3.5 rounded-xl text-left w-full cursor-pointer"
                          style={{
                            background: checked ? 'rgba(163,230,53,0.07)' : 'var(--surface-2)',
                            border: `1px solid ${checked ? 'rgba(163,230,53,0.4)' : 'var(--border)'}`,
                          }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <span
                            className="flex items-center justify-center w-5 h-5 rounded shrink-0 transition-all duration-200"
                            style={{
                              background: checked ? '#a3e635' : 'transparent',
                              border: `1.5px solid ${checked ? '#a3e635' : 'var(--border-bright)'}`,
                              color: '#050508',
                            }}
                          >
                            {checked && <IconCheck />}
                          </span>
                          <div>
                            <p className="text-sm font-medium" style={{ color: 'var(--text)', fontFamily: 'var(--font-dm)' }}>{label}</p>
                            <p className="text-[0.63rem] mt-0.5" style={{ color: 'var(--muted)', fontFamily: 'var(--font-dm)' }}>{desc}</p>
                          </div>
                        </motion.button>
                      )
                    })}
                  </div>
                )}

                {/* ── Step 1: Allergies ── */}
                {step === 1 && (
                  <div>
                    <p className="font-mono text-[0.6rem] tracking-[0.16em] uppercase mb-3" style={{ color: 'var(--muted)' }}>
                      Pilih alergi yang kamu miliki
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {ALLERGENS.map((a) => {
                        const selected = store.allergies.includes(a)
                        return (
                          <motion.button
                            key={a}
                            onClick={() => store.toggleAllergy(a)}
                            className="flex items-center gap-2.5 p-3 rounded-xl cursor-pointer text-left"
                            style={{
                              background: selected ? 'rgba(163,230,53,0.07)' : 'var(--surface-2)',
                              border: `1px solid ${selected ? 'rgba(163,230,53,0.4)' : 'var(--border)'}`,
                            }}
                            whileTap={{ scale: 0.96 }}
                          >
                            <span
                              className="flex items-center justify-center w-4 h-4 rounded shrink-0 transition-all duration-200"
                              style={{
                                background: selected ? '#a3e635' : 'transparent',
                                border: `1.5px solid ${selected ? '#a3e635' : 'var(--border-bright)'}`,
                                color: '#050508',
                              }}
                            >
                              {selected && <IconCheck />}
                            </span>
                            <span className="text-sm" style={{ color: selected ? 'var(--text)' : 'var(--muted)', fontFamily: 'var(--font-dm)' }}>
                              {ALLERGEN_LABEL[a]}
                            </span>
                          </motion.button>
                        )
                      })}
                    </div>
                    {store.allergies.length === 0 && (
                      <p className="text-center text-xs mt-3" style={{ color: 'var(--muted)', fontFamily: 'var(--font-dm)' }}>
                        Tidak ada yang dipilih = tidak ada alergi
                      </p>
                    )}
                  </div>
                )}

                {/* ── Step 2: Diet ── */}
                {step === 2 && (
                  <div className="flex flex-col gap-2.5">
                    <p className="font-mono text-[0.6rem] tracking-[0.16em] uppercase mb-1" style={{ color: 'var(--muted)' }}>
                      Pola makan utamamu
                    </p>
                    {DIETS.map((d) => {
                      const selected = store.dietType === d
                      return (
                        <motion.button
                          key={d}
                          onClick={() => store.setDiet(d)}
                          className="flex items-center gap-3 p-3.5 rounded-xl cursor-pointer text-left w-full"
                          style={{
                            background: selected ? 'rgba(163,230,53,0.07)' : 'var(--surface-2)',
                            border: `1px solid ${selected ? 'rgba(163,230,53,0.4)' : 'var(--border)'}`,
                          }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <span
                            className="w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 transition-all duration-200"
                            style={{ borderColor: selected ? '#a3e635' : 'var(--border-bright)', background: selected ? '#a3e635' : 'transparent' }}
                          >
                            {selected && <span className="w-1.5 h-1.5 rounded-full" style={{ background: '#050508' }} />}
                          </span>
                          <span className="text-sm" style={{ color: selected ? 'var(--text)' : 'var(--muted)', fontFamily: 'var(--font-dm)' }}>
                            {DIET_LABEL[d]}
                          </span>
                        </motion.button>
                      )
                    })}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Sticky footer nav — outside the scroll area so it's always visible */}
        <div
          className="px-5 pt-3 shrink-0"
          style={{
            background: '#13131a',
            borderTop: '1px solid rgba(255,255,255,0.06)',
            paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom, 1.25rem))',
          }}
        >
          <div className="flex gap-3">
            {step > 0 && (
              <button
                onClick={() => go(-1)}
                className="flex items-center gap-1.5 px-4 py-3 rounded-xl font-medium text-sm cursor-pointer"
                style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', color: 'var(--muted)', fontFamily: 'var(--font-dm)' }}
              >
                <IconArrowLeft /> Kembali
              </button>
            )}
            {step < 2 ? (
              <button
                onClick={() => go(1)}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm cursor-pointer"
                style={{ background: '#a3e635', color: '#050508', fontFamily: 'var(--font-syne)' }}
              >
                Lanjut <IconArrowRight />
              </button>
            ) : (
              <motion.button
                onClick={handleSave}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm cursor-pointer"
                style={{ background: '#a3e635', color: '#050508', fontFamily: 'var(--font-syne)' }}
                whileTap={{ scale: 0.97 }}
              >
                <IconCheck /> Simpan Profil
              </motion.button>
            )}
          </div>
        </div>
      </motion.div>
    </>
  )
}
