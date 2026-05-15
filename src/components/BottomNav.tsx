'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useUI } from '@/store/ui'

const IconScan = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 7V5a2 2 0 0 1 2-2h2" />
    <path d="M17 3h2a2 2 0 0 1 2 2v2" />
    <path d="M21 17v2a2 2 0 0 1-2 2h-2" />
    <path d="M7 21H5a2 2 0 0 1-2-2v-2" />
    <rect x="7" y="7" width="10" height="10" rx="1" />
  </svg>
)

const IconCompare = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="3" width="9" height="18" rx="2" />
    <rect x="13" y="3" width="9" height="18" rx="2" />
  </svg>
)

const IconHistory = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
)

const tabs = [
  { href: '/scan',    label: 'Scan',    icon: <IconScan /> },
  { href: '/compare', label: 'Compare', icon: <IconCompare /> },
  { href: '/history', label: 'Riwayat', icon: <IconHistory /> },
]

export default function BottomNav() {
  const pathname   = usePathname()
  const modalCount = useUI((s) => s.modalCount)

  if (pathname === '/' || modalCount > 0) return null

  const activeIndex = tabs.findIndex(t => t.href === pathname)

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50"
      style={{
        background: 'rgba(6,6,9,0.92)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
      }}
    >
      {/* Full-width separator */}
      <div className="absolute inset-x-0 top-0 h-px" style={{ background: 'rgba(255,255,255,0.07)' }} />

      <div className="max-w-sm mx-auto flex relative">
        {/* Single indicator — lives in the flex container so percentages are relative to its width */}
        {activeIndex >= 0 && (
          <div
            className="absolute top-0 h-0.5 w-8 rounded-full pointer-events-none"
            style={{
              background: '#a3e635',
              left: `calc(${activeIndex} * 100% / ${tabs.length} + 100% / ${tabs.length * 2} - 1rem)`,
              transition: 'left 280ms cubic-bezier(0.4, 0, 0.2, 1)',
            }}
          />
        )}

        {tabs.map((tab) => {
          const active = pathname === tab.href
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className="flex-1 flex flex-col items-center gap-1 py-3 transition-colors duration-150"
              style={{ color: active ? '#a3e635' : '#6e6e7a' }}
            >
              <span style={{ opacity: active ? 1 : 0.65 }}>{tab.icon}</span>
              <span
                className="font-mono tracking-wider"
                style={{ fontSize: '0.58rem', letterSpacing: '0.1em', textTransform: 'uppercase' }}
              >
                {tab.label}
              </span>
            </Link>
          )
        })}
      </div>
      <div style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }} />
    </nav>
  )
}
