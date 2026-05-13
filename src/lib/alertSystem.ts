import type { AnalysisResult } from '@/types/analysis'
import type { HealthProfile } from '@/types/healthProfile'

export interface PersonalAlert {
  message: string
  severity: 'warning' | 'danger'
}

export function getPersonalAlerts(
  result: AnalysisResult,
  profile: HealthProfile
): PersonalAlert[] {
  if (!profile.isOnboarded) return []

  const alerts: PersonalAlert[] = []
  const tags = result.warningTags

  if (profile.isDiabetic && (tags.includes('HIGH_SUGAR') || result.sugarGramsPer100 > 10)) {
    alerts.push({
      message: `Bahaya untuk Diabetes! Gula ${result.sugarGramsPer100}g/100g — jauh di atas toleransi harian penderita DM.`,
      severity: 'danger',
    })
  }

  if (profile.isHypertensive && (tags.includes('HIGH_SODIUM') || result.sodiumMgPer100 > 400)) {
    alerts.push({
      message: `Sodium ${result.sodiumMgPer100}mg/100g terlalu tinggi — berisiko untuk tekanan darah Anda.`,
      severity: 'danger',
    })
  }

  if (profile.hasHeartCondition && (tags.includes('HIGH_SODIUM') || tags.includes('HIGH_SUGAR') || tags.includes('HIGH_FAT'))) {
    alerts.push({
      message: 'Produk ini mengandung komponen yang berisiko untuk kondisi jantung Anda.',
      severity: 'danger',
    })
  }

  if (profile.isPregnant && (tags.includes('ARTIFICIAL_COLOR') || tags.some((t) => t.startsWith('ALLERGEN_')))) {
    alerts.push({
      message: 'Peringatan ibu hamil: terdeteksi pewarna buatan atau alergen yang perlu dihindari.',
      severity: 'warning',
    })
  }

  if (profile.hasKidneyIssue && tags.includes('HIGH_SODIUM')) {
    alerts.push({
      message: 'Sodium tinggi — berbahaya untuk fungsi ginjal. Batasi atau hindari produk ini.',
      severity: 'danger',
    })
  }

  const allergenTagMap: Record<string, string> = {
    DAIRY:   'ALLERGEN_DAIRY',
    GLUTEN:  'ALLERGEN_GLUTEN',
    NUTS:    'ALLERGEN_NUTS',
    SOY:     'ALLERGEN_SOY',
    SEAFOOD: 'ALLERGEN_SEAFOOD',
    EGGS:    'ALLERGEN_EGGS',
    CORN:    'ALLERGEN_CORN',
  }

  for (const allergen of profile.allergies) {
    const tag = allergenTagMap[allergen]
    if (tag && tags.includes(tag)) {
      alerts.push({
        message: `ALERGEN TERDETEKSI: Produk mengandung ${allergen.toLowerCase()} yang ada di profil alergi Anda!`,
        severity: 'danger',
      })
    }
  }

  return alerts
}
