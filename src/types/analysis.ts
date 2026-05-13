export type ZonkVerdict = 'AMAN' | 'WASPADA' | 'ZONK BANGET'
export type SafetyLevel = 'SAFE' | 'MODERATE' | 'CAUTION' | 'DANGER'

export interface Ingredient {
  name: string
  humanName: string
  explanation: string
  safetyLevel: SafetyLevel
}
export type WorthIt = 'YES' | 'NO' | 'MAYBE'
export type ClaimVerdict = 'TRUE' | 'MISLEADING' | 'FALSE'

export interface Exercise {
  name: string
  emoji: string
  durationMinutes: number
}

export interface BurnItOff {
  worthIt: WorthIt
  worthItReason: string
  sugarSpikeWarning: string | null
  exercises: Exercise[]
}

export interface HarmfulAdditive {
  name: string
  risk: string
}

export interface MarketingClaim {
  claim: string
  verdict: ClaimVerdict
  explanation: string
}

export interface AnalysisResult {
  productName: string
  brand: string
  zonkScore: number
  zonkVerdict: ZonkVerdict
  sugarGramsPer100: number
  sugarTspPerServing: number
  sodiumMgPer100: number
  caloriesPer100: number
  hiddenSugars: string[]
  harmfulAdditives: HarmfulAdditive[]
  marketingClaims: MarketingClaim[]
  ingredientsBrief: string
  warningMessage: string | null
  warningTags: string[]
  burnItOff: BurnItOff
  winnerIfComparison: 'A' | 'B' | null
  confidenceScore: number
  ingredients?: Ingredient[]
}
