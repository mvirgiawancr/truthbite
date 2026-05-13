import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { HealthProfile, AllergenType, DietType } from '@/types/healthProfile'

interface HealthProfileStore extends HealthProfile {
  setField: <K extends keyof HealthProfile>(key: K, value: HealthProfile[K]) => void
  toggleAllergy: (allergen: AllergenType) => void
  setDiet: (diet: DietType) => void
  markOnboarded: () => void
  reset: () => void
}

const defaults: HealthProfile = {
  isDiabetic:        false,
  isHypertensive:    false,
  hasHeartCondition: false,
  isPregnant:        false,
  hasKidneyIssue:    false,
  allergies:         [],
  dietType:          'OMNIVORE',
  calorieGoal:       null,
  isOnboarded:       false,
}

export const useHealthProfile = create<HealthProfileStore>()(
  persist(
    (set) => ({
      ...defaults,
      setField: (key, value) => set({ [key]: value } as Partial<HealthProfileStore>),
      toggleAllergy: (allergen) =>
        set((s) => ({
          allergies: s.allergies.includes(allergen)
            ? s.allergies.filter((a) => a !== allergen)
            : [...s.allergies, allergen],
        })),
      setDiet: (diet) => set({ dietType: diet }),
      markOnboarded: () => set({ isOnboarded: true }),
      reset: () => set(defaults),
    }),
    { name: 'truthbite-health-v1' }
  )
)
