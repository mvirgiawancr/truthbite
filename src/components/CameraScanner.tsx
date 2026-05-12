'use client'

import { useRef, useState, useCallback, useEffect } from 'react'
import { motion } from 'framer-motion'

interface CameraScannerProps {
  onImageSelected: (file: File) => void
  disabled?: boolean
}

const IconCamera = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
    <circle cx="12" cy="13" r="4"/>
  </svg>
)

const IconUpload = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
    <circle cx="8.5" cy="8.5" r="1.5"/>
    <polyline points="21 15 16 10 5 21"/>
  </svg>
)

const IconRefresh = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="1 4 1 10 7 10"/>
    <path d="M3.51 15a9 9 0 1 0 .49-3.5"/>
  </svg>
)

const IconScan = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
  </svg>
)

export default function CameraScanner({ onImageSelected, disabled = false }: CameraScannerProps) {
  const videoRef    = useRef<HTMLVideoElement>(null)
  const canvasRef   = useRef<HTMLCanvasElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const streamRef   = useRef<MediaStream | null>(null)

  const [cameraActive, setCameraActive] = useState(false)
  const [cameraError, setCameraError]   = useState<string | null>(null)
  const [preview, setPreview]           = useState<string | null>(null)
  const [previewFile, setPreviewFile]   = useState<File | null>(null)

  const startCamera = useCallback(async () => {
    try {
      setCameraError(null)
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
      })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
        setCameraActive(true)
      }
    } catch {
      setCameraError('Kamera tidak dapat diakses. Gunakan tombol unggah foto.')
    }
  }, [])

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach(t => t.stop())
    streamRef.current = null
    setCameraActive(false)
  }, [])

  useEffect(() => { startCamera(); return () => stopCamera() }, [startCamera, stopCamera])

  const capturePhoto = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return
    const v = videoRef.current, c = canvasRef.current
    c.width = v.videoWidth; c.height = v.videoHeight
    c.getContext('2d')!.drawImage(v, 0, 0)
    c.toBlob(blob => {
      if (!blob) return
      const file = new File([blob], 'capture.jpg', { type: 'image/jpeg' })
      setPreviewFile(file)
      setPreview(URL.createObjectURL(blob))
      stopCamera()
    }, 'image/jpeg', 0.9)
  }, [stopCamera])

  const handleFileUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setPreviewFile(file)
    setPreview(URL.createObjectURL(file))
    stopCamera()
  }, [stopCamera])

  const handleConfirm = useCallback(() => { if (previewFile) onImageSelected(previewFile) }, [previewFile, onImageSelected])

  const handleRetake = useCallback(() => { setPreview(null); setPreviewFile(null); startCamera() }, [startCamera])

  /* ── Preview state ───────────────────────── */
  if (preview) {
    return (
      <motion.div
        className="flex flex-col gap-4 w-full"
        initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
      >
        <div
          className="relative w-full rounded-2xl overflow-hidden"
          style={{ border: '1px solid var(--border-bright)' }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={preview} alt="Preview label makanan" className="w-full object-cover" />
          {/* lime corner accents */}
          {[
            'top-2 left-2 border-t-2 border-l-2',
            'top-2 right-2 border-t-2 border-r-2',
            'bottom-2 left-2 border-b-2 border-l-2',
            'bottom-2 right-2 border-b-2 border-r-2',
          ].map((cls, i) => (
            <div key={i} className={`absolute w-6 h-6 rounded-sm ${cls}`}
                 style={{ borderColor: 'var(--lime)' }} />
          ))}
        </div>

        <div className="flex gap-3">
          <button
            onClick={handleRetake}
            disabled={disabled}
            className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl font-body font-medium text-sm cursor-pointer transition-colors duration-200 hover:bg-white/5 disabled:opacity-50"
            style={{ border: '1px solid var(--border-bright)', color: 'var(--muted)' }}
          >
            <IconRefresh /> Ulangi
          </button>
          <button
            onClick={handleConfirm}
            disabled={disabled}
            className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl font-display font-bold text-sm cursor-pointer transition-all duration-200 hover:opacity-90 active:scale-[0.98] disabled:opacity-50"
            style={{ background: 'var(--lime)', color: '#0a0a0a' }}
          >
            <IconScan /> Scan Sekarang
          </button>
        </div>
      </motion.div>
    )
  }

  /* ── Camera/upload state ─────────────────── */
  return (
    <div className="flex flex-col gap-4 w-full">
      {/* Viewfinder */}
      <div
        className="relative w-full rounded-2xl overflow-hidden"
        style={{ aspectRatio: '3/4', background: '#0a0a0e', border: '1px solid var(--border)' }}
      >
        {cameraActive ? (
          <>
            <video
              ref={videoRef}
              className="absolute inset-0 w-full h-full object-cover"
              muted playsInline
            />
            {/* Scanner overlay */}
            <div className="absolute inset-0 pointer-events-none">
              {/* Corner brackets */}
              {[
                { pos: 'top-5 left-5', b: 'border-t-2 border-l-2' },
                { pos: 'top-5 right-5', b: 'border-t-2 border-r-2' },
                { pos: 'bottom-5 left-5', b: 'border-b-2 border-l-2' },
                { pos: 'bottom-5 right-5', b: 'border-b-2 border-r-2' },
              ].map(({ pos, b }, i) => (
                <div key={i} className={`absolute w-8 h-8 rounded-sm ${pos} ${b}`}
                     style={{ borderColor: 'var(--lime)' }} />
              ))}

              {/* Animated scan line */}
              <motion.div
                className="absolute left-6 right-6 h-px"
                style={{ background: 'linear-gradient(90deg, transparent, var(--lime), transparent)' }}
                animate={{ top: ['8%', '92%'] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: 'linear', repeatType: 'reverse' }}
              />

              {/* Dim vignette */}
              <div className="absolute inset-0"
                   style={{ background: 'radial-gradient(ellipse 70% 70% at 50% 50%, transparent 40%, rgba(6,6,9,0.5) 100%)' }} />
            </div>

            <p className="absolute bottom-4 inset-x-0 text-center text-xs font-mono"
               style={{ color: 'rgba(163,230,53,0.7)' }}>
              Arahkan ke label makanan
            </p>
          </>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3"
               style={{ color: 'var(--muted)' }}>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
              <circle cx="12" cy="13" r="4"/>
            </svg>
            <p className="text-sm font-body text-center px-6">
              {cameraError ?? 'Memuat kamera...'}
            </p>
          </div>
        )}
      </div>

      {/* Buttons */}
      <div className="flex gap-3">
        <button
          onClick={capturePhoto}
          disabled={!cameraActive || disabled}
          className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl font-display font-bold text-sm cursor-pointer transition-all duration-200 hover:opacity-90 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed"
          style={{ background: 'var(--lime)', color: '#0a0a0a' }}
        >
          <IconCamera /> Ambil Foto
        </button>
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled}
          className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl font-body font-medium text-sm cursor-pointer transition-colors duration-200 hover:bg-white/5 disabled:opacity-40"
          style={{ border: '1px solid var(--border-bright)', color: 'var(--muted)' }}
        >
          <IconUpload /> Unggah Foto
        </button>
      </div>

      <canvas ref={canvasRef} className="hidden" />
      <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
    </div>
  )
}
