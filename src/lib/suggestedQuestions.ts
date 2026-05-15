import type { AnalysisResult } from '@/types/analysis'
import type { HealthProfile } from '@/types/healthProfile'

export function getSuggestedQuestions(result: AnalysisResult, profile: Partial<HealthProfile>): string[] {
  const questions: string[] = []

  questions.push(`Apakah ${result.productName} aman dikonsumsi setiap hari?`)

  if (result.sugarGramsPer100 > 10) {
    questions.push('Berapa batas aman konsumsi gula harian untuk orang dewasa?')
  }
  if (result.harmfulAdditives.length > 0) {
    questions.push(`Seberapa berbahaya ${result.harmfulAdditives[0].name} bagi kesehatan?`)
  }
  if (profile.isDiabetic) {
    questions.push('Apakah produk ini aman untuk penderita diabetes?')
  }
  if (profile.isHypertensive) {
    questions.push('Apakah kadar sodiumnya berbahaya untuk hipertensi?')
  }
  if (result.hiddenSugars.length > 0) {
    questions.push('Apa itu gula tersembunyi dan kenapa berbahaya?')
  }
  if (result.burnItOff.worthIt === 'NO') {
    questions.push('Ada alternatif snack yang lebih sehat dengan kalori sama?')
  }
  if (result.marketingClaims.some(c => c.verdict === 'MISLEADING' || c.verdict === 'FALSE')) {
    questions.push('Kenapa klaim marketingnya bisa menyesatkan konsumen?')
  }

  return questions.slice(0, 4)
}
