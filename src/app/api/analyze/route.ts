import { NextRequest, NextResponse } from 'next/server'
import { getGeminiModel, SYSTEM_PROMPT, MOCK_RESPONSE } from '@/lib/gemini'
import { checkRateLimit, getClientIp } from '@/lib/rateLimit'
import type { AnalysisResult } from '@/types/analysis'

export async function POST(request: NextRequest) {
  const ip = getClientIp(request)
  const rl = checkRateLimit(ip, 1)
  if (!rl.allowed) {
    const hours = Math.ceil(rl.retryAfterSecs / 3600)
    return NextResponse.json(
      { error: `Batas scan tercapai (5 scan / 4 jam). Coba lagi dalam ${hours} jam.`, retryAfterSecs: rl.retryAfterSecs },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfterSecs), 'X-RateLimit-Remaining': '0' } }
    )
  }

  try {
    const formData = await request.formData()
    const imageFile = formData.get('image') as File | null

    if (!imageFile) {
      return NextResponse.json({ error: 'No image provided' }, { status: 400 })
    }

    // Use mock in development if no API key
    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_api_key') {
      await new Promise(resolve => setTimeout(resolve, 1500)) // simulate latency
      return NextResponse.json(MOCK_RESPONSE)
    }

    const imageBytes = await imageFile.arrayBuffer()
    const imageBase64 = Buffer.from(imageBytes).toString('base64')
    const mimeType = imageFile.type as 'image/jpeg' | 'image/png' | 'image/webp'

    const model = getGeminiModel()
    const result = await model.generateContent([
      SYSTEM_PROMPT,
      {
        inlineData: {
          data: imageBase64,
          mimeType,
        },
      },
    ])

    const text = result.response.text().trim()

    // Strip markdown code blocks if present
    const jsonText = text.replace(/^```json\n?/, '').replace(/\n?```$/, '').trim()

    const analysis: AnalysisResult = JSON.parse(jsonText)
    return NextResponse.json(analysis)
  } catch (error) {
    console.error('Analysis error:', error)

    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { error: 'Gagal memproses respons AI. Coba lagi.' },
        { status: 422 }
      )
    }

    return NextResponse.json(
      { error: 'Terjadi kesalahan. Silakan coba lagi.' },
      { status: 500 }
    )
  }
}
