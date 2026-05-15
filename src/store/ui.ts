import { create } from 'zustand'

interface UIStore {
  modalCount: number
  pushModal: () => void
  popModal: () => void
}

export const useUI = create<UIStore>((set) => ({
  modalCount: 0,
  pushModal: () => set((s) => ({ modalCount: s.modalCount + 1 })),
  popModal: () => set((s) => ({ modalCount: Math.max(0, s.modalCount - 1) })),
}))
