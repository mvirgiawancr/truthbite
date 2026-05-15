import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AnalysisResult } from '@/types/analysis'

export interface ScanRecord {
  id: string
  result: AnalysisResult
  thumbnail?: string
  scannedAt: string
}

interface ScanHistoryStore {
  scans: ScanRecord[]
  addScan: (result: AnalysisResult, thumbnail?: string) => void
  removeScan: (id: string) => void
  clear: () => void
}

export const useScanHistory = create<ScanHistoryStore>()(
  persist(
    (set) => ({
      scans: [],
      addScan: (result, thumbnail) =>
        set((s) => ({
          scans: [
            {
              id: typeof crypto !== 'undefined' ? crypto.randomUUID() : Date.now().toString(),
              result,
              thumbnail,
              scannedAt: new Date().toISOString(),
            },
            ...s.scans,
          ].slice(0, 50),
        })),
      removeScan: (id) => set((s) => ({ scans: s.scans.filter((scan) => scan.id !== id) })),
      clear: () => set({ scans: [] }),
    }),
    { name: 'truthbite-history-v1' }
  )
)
