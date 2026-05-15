import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'
import type { AnalysisResult } from '@/types/analysis'

const VOICE_SYSTEM = `Kamu adalah TruthBite Mentor, asisten nutrisi AI yang cerdas dan supportif.
Kamu baru saja menganalisis produk makanan dan sekarang menjawab pertanyaan pengguna tentang hasil scan tersebut.
Jawab dengan singkat (2-4 kalimat), dalam Bahasa Indonesia yang ramah dan mudah dipahami.
Fokus pada informasi yang relevan dengan pertanyaan. Gunakan data dari konteks scan yang diberikan.`

export async function POST(request: NextRequest) {
  try {
    const { question, context } = await request.json() as { question: string; context: AnalysisResult }

    if (!question || !context) {
      return NextResponse.json({ error: 'Data tidak lengkap' }, { status: 400 })
    }

    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_api_key') {
      await new Promise(r => setTimeout(r, 700))
      return NextResponse.json({
        answer: `Berdasarkan hasil scan ${context.productName}, produk ini mendapat skor Zonk ${context.zonkScore}/100. ${context.warningMessage ?? 'Konsumsi dengan bijak dan perhatikan porsinya.'}`
      })
    }

    const ctx = `Produk: ${context.productName} — ${context.brand}
Zonk Score: ${context.zonkScore}/100 (${context.zonkVerdict})
Gula: ${context.sugarGramsPer100}g/100g (${context.sugarTspPerServing} sdt/sajian)
Sodium: ${context.sodiumMgPer100}mg/100g | Kalori: ${context.caloriesPer100}kkal/100g
Bahan berbahaya: ${context.harmfulAdditives.map(a => a.name).join(', ') || 'tidak ada'}
Gula tersembunyi: ${context.hiddenSugars.join(', ') || 'tidak ada'}
Peringatan: ${context.warningMessage ?? 'tidak ada'}
Ringkasan: ${context.ingredientsBrief}`

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)
    const model = genAI.getGenerativeModel({ model: 'gemini-3-flash-preview' })
    const result = await model.generateContent([VOICE_SYSTEM, `\nKonteks:\n${ctx}\n\nPertanyaan: ${question}`])

    return NextResponse.json({ answer: result.response.text().trim() })
  } catch (error) {
    console.error('Voice chat error:', error)
    return NextResponse.json({ error: 'Gagal mendapatkan jawaban. Coba lagi.' }, { status: 500 })
  }
}
