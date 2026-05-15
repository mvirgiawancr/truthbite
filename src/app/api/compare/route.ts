import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { checkRateLimit, getClientIp } from '@/lib/rateLimit'
import type { AnalysisResult } from '@/types/analysis'
import type { CompareResult, RadarDimension } from '@/types/compare'

const COMPARE_PROMPT = `Kamu adalah TruthBite, AI ahli gizi yang membandingkan DUA produk makanan secara objektif.

PENTING: Semua teks HARUS dalam Bahasa Indonesia. Nama kimia/teknis boleh dalam bahasa aslinya.

Kamu menerima DUA gambar label makanan (Produk A dan Produk B). Analisis keduanya dan tentukan produk mana yang lebih baik.

Return ONLY valid JSON. No markdown. No text outside JSON.

{
  "productA": {
    "productName": "string", "brand": "string", "zonkScore": number,
    "zonkVerdict": "AMAN | WASPADA | ZONK BANGET",
    "sugarGramsPer100": number, "sugarTspPerServing": number,
    "sodiumMgPer100": number, "caloriesPer100": number,
    "hiddenSugars": [], "harmfulAdditives": [{"name":"string","risk":"string"}],
    "marketingClaims": [{"claim":"string","verdict":"TRUE|MISLEADING|FALSE","explanation":"string"}],
    "ingredientsBrief": "string", "warningMessage": "string|null", "warningTags": [],
    "burnItOff": {"worthIt":"YES|NO|MAYBE","worthItReason":"string","sugarSpikeWarning":"string|null","exercises":[{"name":"string","emoji":"string","durationMinutes":number}]},
    "winnerIfComparison": "A|B", "confidenceScore": number,
    "ingredients": [{"name":"string","humanName":"string","explanation":"string","safetyLevel":"SAFE|MODERATE|CAUTION|DANGER"}]
  },
  "productB": { "...sama seperti productA, dengan winnerIfComparison diisi pemenang..." },
  "winner": "A | B",
  "winnerReason": "penjelasan 1-2 kalimat dalam Bahasa Indonesia mengapa produk ini lebih baik"
}`

function buildRadar(r: AnalysisResult): RadarDimension {
  const trueClaims = r.marketingClaims.filter(c => c.verdict === 'TRUE').length
  return {
    keamanan: Math.max(0, 100 - r.zonkScore),
    gula: Math.max(0, Math.round(100 - Math.min((r.sugarGramsPer100 / 25) * 100, 100))),
    sodium: Math.max(0, Math.round(100 - Math.min((r.sodiumMgPer100 / 1500) * 100, 100))),
    bahanBerbahaya: Math.max(0, Math.round(100 - Math.min((r.harmfulAdditives.length / 5) * 100, 100))),
    kejujuranMarketing: r.marketingClaims.length > 0 ? Math.round((trueClaims / r.marketingClaims.length) * 100) : 75,
  }
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request)
  const rl = checkRateLimit(ip, 2) // compare costs 2 credits
  if (!rl.allowed) {
    const hours = Math.ceil(rl.retryAfterSecs / 3600)
    return NextResponse.json(
      { error: `Batas scan tercapai (5 scan / 4 jam). Coba lagi dalam ${hours} jam.`, retryAfterSecs: rl.retryAfterSecs },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfterSecs), 'X-RateLimit-Remaining': '0' } }
    )
  }

  try {
    const formData = await request.formData()
    const imageA = formData.get('imageA') as File | null
    const imageB = formData.get('imageB') as File | null

    if (!imageA || !imageB) {
      return NextResponse.json({ error: 'Dua gambar diperlukan' }, { status: 400 })
    }

    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_api_key') {
      const { MOCK_RESPONSE } = await import('@/lib/gemini')
      await new Promise(r => setTimeout(r, 2000))
      const mockA = { ...MOCK_RESPONSE, productName: 'Produk A (Demo)', winnerIfComparison: 'B' as const } as unknown as AnalysisResult
      const mockB = { ...MOCK_RESPONSE, productName: 'Produk B (Demo)', zonkScore: 42, zonkVerdict: 'WASPADA' as const, sugarGramsPer100: 7.5, harmfulAdditives: [], winnerIfComparison: 'B' as const } as unknown as AnalysisResult
      return NextResponse.json({
        productA: mockA, productB: mockB,
        winner: 'B',
        winnerReason: 'Produk B memiliki skor zonk lebih rendah (42 vs 74), kandungan gula yang lebih sedikit, dan tidak mengandung bahan berbahaya.',
        radarA: buildRadar(mockA),
        radarB: buildRadar(mockB),
      } as CompareResult)
    }

    const [bytesA, bytesB] = await Promise.all([imageA.arrayBuffer(), imageB.arrayBuffer()])
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)
    const model = genAI.getGenerativeModel({ model: 'gemini-3-flash-preview' })

    const result = await model.generateContent([
      COMPARE_PROMPT,
      { text: 'Gambar ini adalah Produk A:' },
      { inlineData: { data: Buffer.from(bytesA).toString('base64'), mimeType: imageA.type as 'image/jpeg' } },
      { text: 'Gambar ini adalah Produk B:' },
      { inlineData: { data: Buffer.from(bytesB).toString('base64'), mimeType: imageB.type as 'image/jpeg' } },
    ])

    const text = result.response.text().trim()
    const jsonText = text.replace(/^```json\n?/, '').replace(/\n?```$/, '').trim()
    const parsed = JSON.parse(jsonText) as Omit<CompareResult, 'radarA' | 'radarB'>

    return NextResponse.json({
      ...parsed,
      radarA: buildRadar(parsed.productA),
      radarB: buildRadar(parsed.productB),
    } as CompareResult)
  } catch (error) {
    console.error('Compare error:', error)
    if (error instanceof SyntaxError) return NextResponse.json({ error: 'Gagal memproses respons AI.' }, { status: 422 })
    return NextResponse.json({ error: 'Terjadi kesalahan. Silakan coba lagi.' }, { status: 500 })
  }
}
