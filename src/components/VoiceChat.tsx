'use client'

import { useState, useCallback, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { AnalysisResult } from '@/types/analysis'
import { getSuggestedQuestions } from '@/lib/suggestedQuestions'
import { useHealthProfile } from '@/store/healthProfile'

interface Props {
  result: AnalysisResult
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnySpeechRecognition = any

declare global {
  interface Window {
    SpeechRecognition: AnySpeechRecognition
    webkitSpeechRecognition: AnySpeechRecognition
  }
}

const IconMic = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
    <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
    <line x1="12" y1="19" x2="12" y2="23" />
    <line x1="8" y1="23" x2="16" y2="23" />
  </svg>
)

const IconMicOff = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="1" y1="1" x2="23" y2="23" />
    <path d="M9 9v3a3 3 0 0 0 5.12 2.12M15 9.34V4a3 3 0 0 0-5.94-.6" />
    <path d="M17 16.95A7 7 0 0 1 5 12v-2m14 0v2a7 7 0 0 1-.11 1.23" />
    <line x1="12" y1="19" x2="12" y2="23" />
    <line x1="8" y1="23" x2="16" y2="23" />
  </svg>
)

const IconSend = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="22" y1="2" x2="11" y2="13" />
    <polygon points="22 2 15 22 11 13 2 9 22 2" />
  </svg>
)

export default function VoiceChat({ result }: Props) {
  const profile = useHealthProfile()
  const [inputText, setInputText] = useState('')
  const [answer, setAnswer] = useState<string | null>(null)
  const [askedQuestion, setAskedQuestion] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [listening, setListening] = useState(false)
  const [speaking, setSpeaking] = useState(false)
  const [speechSupported, setSpeechSupported] = useState(false)
  const [ttsSupported, setTtsSupported] = useState(false)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null)

  const chips = getSuggestedQuestions(result, profile)

  useEffect(() => {
    const SR = typeof window !== 'undefined'
      ? (window.SpeechRecognition || window.webkitSpeechRecognition)
      : null
    setSpeechSupported(!!SR)
    setTtsSupported(typeof window !== 'undefined' && !!window.speechSynthesis)
  }, [])

  const askQuestion = useCallback(async (q: string) => {
    if (!q.trim()) return
    setLoading(true)
    setAnswer(null)
    setAskedQuestion(q)
    setInputText('')
    try {
      const res = await fetch('/api/voice-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q, context: result }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setAnswer(data.answer)

      if (ttsSupported && data.answer) {
        window.speechSynthesis.cancel()
        const utt = new SpeechSynthesisUtterance(data.answer)
        utt.lang = 'id-ID'
        utt.rate = 0.95
        utt.onstart = () => setSpeaking(true)
        utt.onend = () => setSpeaking(false)
        utt.onerror = () => setSpeaking(false)
        window.speechSynthesis.speak(utt)
      }
    } catch {
      setAnswer('Maaf, gagal mendapatkan jawaban. Coba lagi.')
    } finally {
      setLoading(false)
    }
  }, [result, ttsSupported])

  const startListening = useCallback(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) return
    const recognition = new SR()
    recognition.lang = 'id-ID'
    recognition.interimResults = false
    recognition.maxAlternatives = 1
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (e: any) => {
      askQuestion(e.results[0][0].transcript)
    }
    recognition.onend = () => setListening(false)
    recognition.onerror = () => setListening(false)
    recognitionRef.current = recognition
    recognition.start()
    setListening(true)
  }, [askQuestion])

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop()
    setListening(false)
  }, [])

  return (
    <div className="flex flex-col gap-3">

      {/* Chips */}
      <div className="flex flex-col gap-2">
        <p className="font-mono text-[0.6rem] tracking-widest uppercase" style={{ color: 'var(--muted)' }}>
          Pertanyaan Cepat
        </p>
        <div className="flex flex-wrap gap-1.5">
          {chips.map((chip) => (
            <button
              key={chip}
              onClick={() => askQuestion(chip)}
              disabled={loading}
              className="px-3 py-1.5 rounded-full text-xs text-left cursor-pointer transition-all duration-150 disabled:opacity-40"
              style={{
                background: 'rgba(163,230,53,0.06)',
                border: '1px solid rgba(163,230,53,0.22)',
                color: '#a3e635',
                fontFamily: 'var(--font-dm)',
              }}
            >
              {chip}
            </button>
          ))}
        </div>
      </div>

      {/* Input row */}
      <div className="flex gap-2 items-center">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && !loading && askQuestion(inputText)}
          placeholder={listening ? 'Mendengarkan...' : 'Ketik pertanyaan...'}
          className="flex-1 px-3.5 py-2.5 rounded-xl text-sm outline-none"
          style={{
            background: 'var(--surface-2)',
            border: `1px solid ${listening ? 'rgba(244,63,94,0.4)' : 'var(--border)'}`,
            color: 'var(--text)',
            fontFamily: 'var(--font-dm)',
            caretColor: '#a3e635',
          }}
          disabled={loading || listening}
        />
        {speechSupported ? (
          <motion.button
            onClick={listening ? stopListening : startListening}
            disabled={loading}
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-40"
            style={{
              background: listening ? 'rgba(244,63,94,0.18)' : 'var(--surface-2)',
              border: `1px solid ${listening ? 'rgba(244,63,94,0.5)' : 'var(--border)'}`,
              color: listening ? '#f43f5e' : 'var(--muted)',
            }}
            animate={listening ? { scale: [1, 1.1, 1] } : {}}
            transition={{ repeat: Infinity, duration: 1.2 }}
          >
            {listening ? <IconMicOff /> : <IconMic />}
          </motion.button>
        ) : (
          <button
            onClick={() => askQuestion(inputText)}
            disabled={loading || !inputText.trim()}
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-40 transition-all"
            style={{
              background: inputText.trim() ? '#a3e635' : 'var(--surface-2)',
              border: '1px solid var(--border)',
              color: inputText.trim() ? '#0a0a0a' : 'var(--muted)',
            }}
          >
            <IconSend />
          </button>
        )}
      </div>

      {/* Loading */}
      <AnimatePresence>
        {loading && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl"
            style={{ background: 'var(--surface-2)', border: '1px solid var(--border)' }}
          >
            <div className="flex gap-1">
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ background: '#a3e635' }}
                  animate={{ opacity: [0.2, 1, 0.2], y: [0, -3, 0] }}
                  transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.2 }}
                />
              ))}
            </div>
            <span className="font-mono text-[0.63rem] tracking-wide" style={{ color: 'var(--muted)' }}>
              TruthBite Mentor sedang berpikir...
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Answer */}
      <AnimatePresence>
        {answer && !loading && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="rounded-2xl overflow-hidden"
            style={{ background: 'rgba(163,230,53,0.05)', border: '1px solid rgba(163,230,53,0.18)' }}
          >
            {askedQuestion && (
              <div
                className="px-4 py-2 border-b"
                style={{ borderColor: 'rgba(163,230,53,0.1)', background: 'rgba(163,230,53,0.04)' }}
              >
                <p className="font-mono text-[0.62rem]" style={{ color: 'rgba(163,230,53,0.6)' }}>
                  &ldquo;{askedQuestion}&rdquo;
                </p>
              </div>
            )}
            <div className="px-4 py-3 flex items-start gap-2.5">
              <div
                className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 font-mono font-bold"
                style={{ background: '#a3e635', color: '#0a0a0a', fontSize: '0.6rem' }}
              >
                AI
              </div>
              <div className="flex-1">
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text)', fontFamily: 'var(--font-dm)' }}>
                  {answer}
                </p>
                {speaking && ttsSupported && (
                  <button
                    onClick={() => { window.speechSynthesis?.cancel(); setSpeaking(false) }}
                    className="mt-2 flex items-center gap-1.5 cursor-pointer opacity-60 hover:opacity-100 transition-opacity"
                  >
                    <span className="font-mono text-[0.6rem] tracking-widest uppercase" style={{ color: '#a3e635' }}>
                      ⏹ Hentikan Suara
                    </span>
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
