export type DietType = 'OMNIVORE' | 'VEGETARIAN' | 'VEGAN' | 'KETO' | 'LOW_CARB'
export type AllergenType = 'DAIRY' | 'GLUTEN' | 'NUTS' | 'SOY' | 'SEAFOOD' | 'EGGS' | 'CORN'

export interface HealthProfile {
  isDiabetic: boolean
  isHypertensive: boolean
  hasHeartCondition: boolean
  isPregnant: boolean
  hasKidneyIssue: boolean
  allergies: AllergenType[]
  dietType: DietType
  calorieGoal: number | null
  isOnboarded: boolean
}

export const ALLERGEN_LABEL: Record<AllergenType, string> = {
  DAIRY:    'Susu/Dairy',
  GLUTEN:   'Gluten',
  NUTS:     'Kacang',
  SOY:      'Kedelai',
  SEAFOOD:  'Seafood',
  EGGS:     'Telur',
  CORN:     'Jagung',
}

export const DIET_LABEL: Record<DietType, string> = {
  OMNIVORE:   'Omnivore (semua boleh)',
  VEGETARIAN: 'Vegetarian',
  VEGAN:      'Vegan',
  KETO:       'Keto / Low Carb',
  LOW_CARB:   'Rendah Karbohidrat',
}
