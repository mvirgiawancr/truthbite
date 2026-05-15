'use client'

import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { useScanHistory, type ScanRecord } from '@/store/scanHistory'

type FilterVerdict = 'ALL' | 'AMAN' | 'WASPADA' | 'ZONK BANGET'

const VERDICT_COLOR = {
  'AMAN':        { color: '#22c55e', bg: 'rgba(34,197,94,0.1)',  border: 'rgba(34,197,94,0.3)'  },
  'WASPADA':     { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.3)' },
  'ZONK BANGET': { color: '#f43f5e', bg: 'rgba(244,63,94,0.1)',  border: 'rgba(244,63,94,0.3)'  },
} as const

const IconBack = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="15 18 9 12 15 6" />
  </svg>
)

const IconTrash = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
  </svg>
)

const IconSearch = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
)

function formatRelativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)
  if (mins < 1) return 'Baru saja'
  if (mins < 60) return `${mins} menit lalu`
  if (hours < 24) return `${hours} jam lalu`
  if (days < 7) return `${days} hari lalu`
  return new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })
}

function ScanCard({ scan, onDelete }: { scan: ScanRecord; onDelete: () => void }) {
  const [expanded, setExpanded] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const r = scan.result
  const vc = VERDICT_COLOR[r.zonkVerdict]

  return (
    <motion.div
      layout
      className="rounded-2xl overflow-hidden"
      style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.3 }}
    >
      <button
        className="w-full flex items-center gap-3 px-4 py-3.5 text-left"
        onClick={() => setExpanded(!expanded)}
      >
        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 overflow-hidden"
          style={{ background: 'var(--surface-2)', border: '1px solid var(--border)' }}
        >
          {scan.thumbnail ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={scan.thumbnail} alt={r.productName} className="w-full h-full object-cover" />
          ) : (
            <span style={{ fontSize: '1.2rem' }}>🍱</span>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <p className="font-display font-bold text-sm text-white leading-snug truncate" style={{ fontFamily: 'var(--font-syne)' }}>
            {r.productName}
          </p>
          {r.brand && (
            <p className="font-mono text-[0.6rem] truncate mt-0.5" style={{ color: 'var(--muted)' }}>{r.brand}</p>
          )}
          <p className="font-mono text-[0.58rem] mt-0.5" style={{ color: 'rgba(255,255,255,0.22)' }}>
            {formatRelativeTime(scan.scannedAt)}
          </p>
        </div>

        <div className="flex flex-col items-end gap-1.5 shrink-0">
          <span
            className="tabular-nums font-bold"
            style={{
              fontSize: '1.4rem',
              fontFamily: 'var(--font-mono)',
              color: r.zonkScore > 60 ? '#f43f5e' : r.zonkScore > 30 ? '#f59e0b' : '#22c55e',
            }}
          >
            {r.zonkScore}
          </span>
          <span
            className="font-mono text-[0.52rem] tracking-wider uppercase px-1.5 py-0.5 rounded-md"
            style={{ background: vc.bg, border: `1px solid ${vc.border}`, color: vc.color }}
          >
            {r.zonkVerdict}
          </span>
        </div>
      </button>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            key="detail"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.4, 0, 0.2, 1] }}
            style={{ overflow: 'hidden' }}
          >
            <div className="px-4 pb-4 border-t" style={{ borderColor: 'var(--border)' }}>
              <div className="flex gap-3 py-3">
                {[
                  { label: 'Gula', val: `${r.sugarGramsPer100}g` },
                  { label: 'Sodium', val: `${r.sodiumMgPer100}mg` },
                  { label: 'Kalori', val: `${r.caloriesPer100}kkal` },
                ].map((s) => (
                  <div key={s.label} className="flex-1 text-center">
                    <p className="font-mono font-bold text-sm tabular-nums" style={{ color: 'var(--text)' }}>{s.val}</p>
                    <p className="font-mono text-[0.58rem] tracking-wide uppercase mt-0.5" style={{ color: 'var(--muted)' }}>{s.label}</p>
                  </div>
                ))}
              </div>

              {r.warningTags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {r.warningTags.slice(0, 4).map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded-full font-mono text-[0.58rem] tracking-wide uppercase"
                      style={{ background: 'rgba(244,63,94,0.08)', border: '1px solid rgba(244,63,94,0.25)', color: '#fca5a5' }}
                    >
                      {tag.replace(/_/g, ' ')}
                    </span>
                  ))}
                </div>
              )}

              <p className="text-xs leading-relaxed" style={{ color: 'var(--muted)', fontFamily: 'var(--font-dm)' }}>
                {r.ingredientsBrief}
              </p>

              <div className="flex items-center justify-end gap-2 mt-3 pt-3 border-t" style={{ borderColor: 'var(--border)' }}>
                {confirmDelete ? (
                  <>
                    <span className="font-mono text-[0.65rem]" style={{ color: 'var(--muted)' }}>Yakin hapus?</span>
                    <button
                      onClick={() => setConfirmDelete(false)}
                      className="px-3 py-1.5 rounded-lg font-mono text-[0.62rem] cursor-pointer"
                      style={{ color: 'var(--muted)', border: '1px solid var(--border)' }}
                    >
                      Batal
                    </button>
                    <button
                      onClick={onDelete}
                      className="px-3 py-1.5 rounded-lg font-mono text-[0.62rem] cursor-pointer"
                      style={{ background: 'rgba(244,63,94,0.15)', color: '#f43f5e', border: '1px solid rgba(244,63,94,0.3)' }}
                    >
                      Hapus
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => setConfirmDelete(true)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono text-[0.62rem] cursor-pointer transition-all"
                    style={{ color: 'var(--muted)', border: '1px solid var(--border)' }}
                  >
                    <IconTrash /> Hapus
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default function HistoryPage() {
  const { scans, removeScan, clear } = useScanHistory()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<FilterVerdict>('ALL')
  const [showClearConfirm, setShowClearConfirm] = useState(false)

  const filtered = useMemo(() => {
    return scans.filter((s) => {
      const matchSearch =
        s.result.productName.toLowerCase().includes(search.toLowerCase()) ||
        s.result.brand.toLowerCase().includes(search.toLowerCase())
      const matchFilter = filter === 'ALL' || s.result.zonkVerdict === filter
      return matchSearch && matchFilter
    })
  }, [scans, search, filter])

  const filterTabs: { key: FilterVerdict; label: string }[] = [
    { key: 'ALL', label: 'Semua' },
    { key: 'AMAN', label: 'Aman' },
    { key: 'WASPADA', label: 'Waspada' },
    { key: 'ZONK BANGET', label: 'Zonk' },
  ]

  const filterColor: Record<FilterVerdict, string> = {
    ALL: '#a3e635',
    AMAN: '#22c55e',
    WASPADA: '#f59e0b',
    'ZONK BANGET': '#f43f5e',
  }

  return (
    <main className="relative z-10 min-h-screen">
      <div className="max-w-sm mx-auto px-4 pt-10 pb-28">

        <header className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/scan"
              className="w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200"
              style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--muted)' }}
            >
              <IconBack />
            </Link>
            <div>
              <h1
                className="font-display text-2xl font-extrabold leading-none text-white"
                style={{ fontFamily: 'var(--font-syne)' }}
              >
                Riwayat Scan
              </h1>
              <p className="font-mono text-[0.62rem] tracking-[0.2em] uppercase mt-0.5" style={{ color: 'var(--muted)' }}>
                {scans.length} produk tersimpan
              </p>
            </div>
          </div>
          {scans.length > 0 && (
            <button
              onClick={() => setShowClearConfirm(true)}
              className="font-mono text-[0.6rem] tracking-widest uppercase px-2.5 py-1.5 rounded-lg cursor-pointer transition-all"
              style={{ color: 'var(--muted)', border: '1px solid var(--border)' }}
            >
              Hapus Semua
            </button>
          )}
        </header>

        <AnimatePresence>
          {showClearConfirm && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mb-4 px-4 py-3 rounded-xl flex items-center justify-between"
              style={{ background: 'rgba(244,63,94,0.08)', border: '1px solid rgba(244,63,94,0.25)' }}
            >
              <span className="font-mono text-[0.65rem]" style={{ color: '#fca5a5' }}>Hapus semua riwayat?</span>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowClearConfirm(false)}
                  className="px-3 py-1 rounded-lg font-mono text-[0.62rem] cursor-pointer"
                  style={{ color: 'var(--muted)', border: '1px solid var(--border)' }}
                >
                  Batal
                </button>
                <button
                  onClick={() => { clear(); setShowClearConfirm(false) }}
                  className="px-3 py-1 rounded-lg font-mono text-[0.62rem] cursor-pointer"
                  style={{ background: 'rgba(244,63,94,0.2)', color: '#f43f5e', border: '1px solid rgba(244,63,94,0.4)' }}
                >
                  Hapus
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {scans.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center gap-4 mt-20 text-center"
          >
            <span style={{ fontSize: '3rem', opacity: 0.3 }}>📋</span>
            <div>
              <p className="font-display font-bold text-lg text-white mb-1" style={{ fontFamily: 'var(--font-syne)' }}>
                Belum ada scan
              </p>
              <p className="text-sm" style={{ color: 'var(--muted)', fontFamily: 'var(--font-dm)' }}>
                Mulai scan produk untuk melihat riwayat di sini.
              </p>
            </div>
            <Link
              href="/scan"
              className="px-5 py-2.5 rounded-xl font-mono text-xs tracking-widest uppercase cursor-pointer"
              style={{ background: '#a3e635', color: '#0a0a0a' }}
            >
              Scan Sekarang
            </Link>
          </motion.div>
        ) : (
          <>
            {/* Search */}
            <div
              className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl mb-3"
              style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
            >
              <span style={{ color: 'var(--muted)' }}><IconSearch /></span>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari produk..."
                className="flex-1 text-sm outline-none bg-transparent"
                style={{ color: 'var(--text)', fontFamily: 'var(--font-dm)', caretColor: '#a3e635' }}
              />
              {search && (
                <button onClick={() => setSearch('')} className="cursor-pointer text-sm" style={{ color: 'var(--muted)' }}>✕</button>
              )}
            </div>

            {/* Filter tabs */}
            <div className="flex gap-1.5 mb-5 overflow-x-auto pb-1" style={{ scrollbarWidth: 'none' }}>
              {filterTabs.map((tab) => {
                const active = filter === tab.key
                return (
                  <button
                    key={tab.key}
                    onClick={() => setFilter(tab.key)}
                    className="shrink-0 px-3 py-1.5 rounded-full font-mono text-[0.62rem] tracking-widest uppercase cursor-pointer transition-all duration-150"
                    style={{
                      background: active ? filterColor[tab.key] + '18' : 'var(--surface)',
                      border: `1px solid ${active ? filterColor[tab.key] + '55' : 'var(--border)'}`,
                      color: active ? filterColor[tab.key] : 'var(--muted)',
                    }}
                  >
                    {tab.label}
                  </button>
                )
              })}
            </div>

            {filtered.length === 0 ? (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center text-sm mt-10"
                style={{ color: 'var(--muted)', fontFamily: 'var(--font-dm)' }}
              >
                Tidak ada hasil yang cocok.
              </motion.p>
            ) : (
              <motion.div className="flex flex-col gap-2">
                <AnimatePresence>
                  {filtered.map((scan) => (
                    <ScanCard key={scan.id} scan={scan} onDelete={() => removeScan(scan.id)} />
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
          </>
        )}
      </div>
    </main>
  )
}
