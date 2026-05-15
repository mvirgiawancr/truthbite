'use client'

import { useRef, useState, useCallback } from 'react'
import { motion } from 'framer-motion'

interface SlotState {
  preview: string | null
  file: File | null
}

interface Props {
  onBothSelected: (a: File, b: File) => void
  disabled?: boolean
}

const IconUpload = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
    <circle cx="8.5" cy="8.5" r="1.5" />
    <polyline points="21 15 16 10 5 21" />
  </svg>
)

const IconCheck = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
)

function UploadSlot({ label, slot, onFile }: { label: string; slot: SlotState; onFile: (f: File) => void }) {
  const inputRef = useRef<HTMLInputElement>(null)

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (f) onFile(f)
    e.target.value = ''
  }, [onFile])

  return (
    <div className="flex-1 flex flex-col gap-2">
      <span className="font-mono text-[0.62rem] tracking-widest uppercase text-center" style={{ color: 'var(--muted)' }}>
        {label}
      </span>

      <motion.button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="relative w-full rounded-xl overflow-hidden cursor-pointer flex flex-col items-center justify-center gap-2"
        style={{
          aspectRatio: '3/4',
          background: slot.preview ? 'transparent' : 'var(--surface)',
          border: slot.preview ? 'none' : '1.5px dashed rgba(255,255,255,0.12)',
          color: 'var(--muted)',
        }}
        whileHover={{ borderColor: 'rgba(163,230,53,0.35)' }}
        whileTap={{ scale: 0.98 }}
      >
        {slot.preview ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={slot.preview} alt={label} className="w-full h-full object-cover rounded-xl" />
            <div className="absolute inset-0 rounded-xl" style={{ background: 'rgba(0,0,0,0.3)' }} />
            <div
              className="absolute bottom-2 right-2 w-7 h-7 rounded-full flex items-center justify-center"
              style={{ background: 'var(--lime)', color: '#0a0a0a' }}
            >
              <IconCheck />
            </div>
            <span
              className="absolute top-2 left-2 px-2 py-0.5 rounded-full font-mono text-[0.6rem] tracking-wide"
              style={{ background: 'rgba(0,0,0,0.7)', color: 'var(--lime)', border: '1px solid rgba(163,230,53,0.4)' }}
            >
              Ganti
            </span>
          </>
        ) : (
          <>
            <IconUpload />
            <span className="font-body text-xs text-center px-2" style={{ color: 'var(--muted)' }}>
              Tap untuk<br />pilih foto
            </span>
          </>
        )}
      </motion.button>

      <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={handleChange} />
    </div>
  )
}

export default function CompareScanner({ onBothSelected, disabled = false }: Props) {
  const [slotA, setSlotA] = useState<SlotState>({ preview: null, file: null })
  const [slotB, setSlotB] = useState<SlotState>({ preview: null, file: null })

  const setFileA = useCallback((file: File) => setSlotA({ preview: URL.createObjectURL(file), file }), [])
  const setFileB = useCallback((file: File) => setSlotB({ preview: URL.createObjectURL(file), file }), [])
  const bothReady = !!(slotA.file && slotB.file)

  return (
    <div className="flex flex-col gap-5 w-full">
      <div className="flex gap-3">
        <UploadSlot label="Produk A" slot={slotA} onFile={setFileA} />
        <div className="flex items-center justify-center">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center font-display font-bold text-sm shrink-0"
            style={{ background: 'var(--surface-2)', color: 'var(--muted)', border: '1px solid var(--border)' }}
          >
            VS
          </div>
        </div>
        <UploadSlot label="Produk B" slot={slotB} onFile={setFileB} />
      </div>

      <motion.button
        onClick={() => slotA.file && slotB.file && onBothSelected(slotA.file, slotB.file)}
        disabled={!bothReady || disabled}
        className="w-full py-3.5 rounded-xl font-display font-bold text-sm cursor-pointer transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        style={{
          background: bothReady ? 'var(--lime)' : 'var(--surface)',
          color: bothReady ? '#0a0a0a' : 'var(--muted)',
          border: bothReady ? 'none' : '1px solid var(--border)',
        }}
        whileHover={bothReady ? { opacity: 0.9 } : {}}
        whileTap={bothReady ? { scale: 0.98 } : {}}
      >
        {bothReady ? 'Bandingkan Sekarang' : 'Upload kedua produk terlebih dahulu'}
      </motion.button>
    </div>
  )
}
