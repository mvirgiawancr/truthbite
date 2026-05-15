import type { AnalysisResult } from '@/types/analysis'

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + r)
  ctx.lineTo(x + w, y + h - r)
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  ctx.lineTo(x + r, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number): number {
  const words = text.split(' ')
  let line = ''
  let currentY = y
  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + ' '
    if (ctx.measureText(testLine).width > maxWidth && i > 0) {
      ctx.fillText(line.trim(), x, currentY)
      line = words[i] + ' '
      currentY += lineHeight
    } else {
      line = testLine
    }
  }
  ctx.fillText(line.trim(), x, currentY)
  return currentY
}

export async function generateShareCard(result: AnalysisResult): Promise<string> {
  const W = 800
  const H = 800
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!

  ctx.fillStyle = '#060609'
  ctx.fillRect(0, 0, W, H)

  const grd = ctx.createRadialGradient(W / 2, 0, 0, W / 2, 0, W * 0.75)
  grd.addColorStop(0, 'rgba(163,230,53,0.07)')
  grd.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = grd
  ctx.fillRect(0, 0, W, H)

  ctx.strokeStyle = 'rgba(255,255,255,0.07)'
  ctx.lineWidth = 2
  roundRect(ctx, 1, 1, W - 2, H - 2, 28)
  ctx.stroke()

  // Logo pill
  ctx.fillStyle = 'rgba(163,230,53,0.12)'
  roundRect(ctx, 40, 40, 148, 42, 21)
  ctx.fill()
  ctx.strokeStyle = 'rgba(163,230,53,0.3)'
  ctx.lineWidth = 1.5
  roundRect(ctx, 40, 40, 148, 42, 21)
  ctx.stroke()
  ctx.font = 'bold 22px system-ui, sans-serif'
  ctx.fillStyle = '#a3e635'
  ctx.textAlign = 'left'
  ctx.fillText('TruthBite', 64, 68)

  // Score circle
  const scoreColor = result.zonkScore > 60 ? '#f43f5e' : result.zonkScore > 30 ? '#f59e0b' : '#22c55e'
  ctx.beginPath()
  ctx.arc(W - 80, 72, 52, 0, Math.PI * 2)
  ctx.fillStyle = scoreColor + '1a'
  ctx.fill()
  ctx.strokeStyle = scoreColor + '55'
  ctx.lineWidth = 2
  ctx.stroke()
  ctx.font = 'bold 44px system-ui, sans-serif'
  ctx.fillStyle = scoreColor
  ctx.textAlign = 'center'
  ctx.fillText(result.zonkScore.toString(), W - 80, 84)
  ctx.font = '13px monospace'
  ctx.fillStyle = 'rgba(255,255,255,0.35)'
  ctx.fillText('/ 100', W - 80, 104)

  // Product name
  ctx.textAlign = 'left'
  ctx.font = 'bold 40px system-ui, sans-serif'
  ctx.fillStyle = '#f2f2f2'
  const nameY = wrapText(ctx, result.productName, 40, 188, W - 170, 50)

  ctx.font = '20px system-ui, sans-serif'
  ctx.fillStyle = '#6e6e7a'
  ctx.fillText(result.brand, 40, nameY + 36)

  // Verdict badge
  const verdictMap = {
    AMAN:          { bg: 'rgba(34,197,94,0.14)',  border: 'rgba(34,197,94,0.45)',  text: '#22c55e' },
    WASPADA:       { bg: 'rgba(245,158,11,0.14)', border: 'rgba(245,158,11,0.45)', text: '#f59e0b' },
    'ZONK BANGET': { bg: 'rgba(244,63,94,0.14)',  border: 'rgba(244,63,94,0.45)',  text: '#f43f5e' },
  } as const
  const vc = verdictMap[result.zonkVerdict]
  const badgeY = nameY + 64
  ctx.fillStyle = vc.bg
  roundRect(ctx, 40, badgeY, 240, 52, 26)
  ctx.fill()
  ctx.strokeStyle = vc.border
  ctx.lineWidth = 1.5
  roundRect(ctx, 40, badgeY, 240, 52, 26)
  ctx.stroke()
  ctx.font = 'bold 20px system-ui, sans-serif'
  ctx.fillStyle = vc.text
  ctx.textAlign = 'center'
  ctx.fillText(result.zonkVerdict, 40 + 120, badgeY + 33)

  // Divider
  const divY = badgeY + 80
  ctx.strokeStyle = 'rgba(255,255,255,0.07)'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(40, divY)
  ctx.lineTo(W - 40, divY)
  ctx.stroke()

  // Stats row
  const stats = [
    { label: 'Gula', value: `${result.sugarGramsPer100}g`, unit: '/100g' },
    { label: 'Sodium', value: `${result.sodiumMgPer100}mg`, unit: '/100g' },
    { label: 'Kalori', value: `${result.caloriesPer100}kkal`, unit: '/100g' },
  ]
  const colW = (W - 80) / 3
  stats.forEach((stat, i) => {
    const cx = 40 + i * colW + colW / 2
    const sy = divY + 64
    ctx.font = 'bold 34px monospace'
    ctx.fillStyle = '#f2f2f2'
    ctx.textAlign = 'center'
    ctx.fillText(stat.value, cx, sy)
    ctx.font = '16px monospace'
    ctx.fillStyle = '#6e6e7a'
    ctx.fillText(stat.label + stat.unit, cx, sy + 28)
    if (i < 2) {
      ctx.strokeStyle = 'rgba(255,255,255,0.07)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(40 + (i + 1) * colW, divY + 20)
      ctx.lineTo(40 + (i + 1) * colW, divY + 110)
      ctx.stroke()
    }
  })

  // Warning tags
  if (result.warningTags.length > 0) {
    const tagAreaY = divY + 140
    let tagX = 40
    ctx.font = '13px monospace'
    for (const tag of result.warningTags.slice(0, 4)) {
      const label = tag.replace(/_/g, ' ').toUpperCase()
      const tw = ctx.measureText(label).width + 28
      if (tagX + tw > W - 40) break
      ctx.fillStyle = 'rgba(244,63,94,0.1)'
      roundRect(ctx, tagX, tagAreaY, tw, 30, 15)
      ctx.fill()
      ctx.strokeStyle = 'rgba(244,63,94,0.35)'
      ctx.lineWidth = 1
      roundRect(ctx, tagX, tagAreaY, tw, 30, 15)
      ctx.stroke()
      ctx.fillStyle = '#fca5a5'
      ctx.textAlign = 'center'
      ctx.fillText(label, tagX + tw / 2, tagAreaY + 20)
      ctx.textAlign = 'left'
      tagX += tw + 8
    }
  }

  // Bottom branding
  ctx.font = '14px monospace'
  ctx.fillStyle = 'rgba(255,255,255,0.18)'
  ctx.textAlign = 'center'
  ctx.fillText('Scanned with TruthBite · Honest Shopper AI · Powered by Gemini', W / 2, H - 40)

  return canvas.toDataURL('image/png')
}
