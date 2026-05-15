import type { AnalysisResult } from './analysis'

export interface CompareResult {
  productA: AnalysisResult
  productB: AnalysisResult
  winner: 'A' | 'B'
  winnerReason: string
  radarA: RadarDimension
  radarB: RadarDimension
}

export interface RadarDimension {
  keamanan: number
  gula: number
  sodium: number
  bahanBerbahaya: number
  kejujuranMarketing: number
}
