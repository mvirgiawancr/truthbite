'use client'

import {
  Radar, RadarChart, PolarGrid, PolarAngleAxis,
  ResponsiveContainer, Legend,
} from 'recharts'
import type { RadarDimension } from '@/types/compare'

interface Props {
  dataA: RadarDimension
  dataB: RadarDimension
  nameA: string
  nameB: string
}

const LABELS: Record<keyof RadarDimension, string> = {
  keamanan:           'Keamanan',
  gula:               'Rendah Gula',
  sodium:             'Rendah Sodium',
  bahanBerbahaya:     'Bahan Aman',
  kejujuranMarketing: 'Jujur Marketing',
}

export default function CompareRadarChart({ dataA, dataB, nameA, nameB }: Props) {
  const chartData = (Object.keys(LABELS) as (keyof RadarDimension)[]).map(key => ({
    subject: LABELS[key],
    A: dataA[key],
    B: dataB[key],
  }))

  return (
    <div className="w-full rounded-2xl p-4" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
      <p className="font-mono text-[0.62rem] tracking-widest uppercase mb-4" style={{ color: 'var(--muted)' }}>
        Perbandingan 5 Dimensi
      </p>
      <ResponsiveContainer width="100%" height={240}>
        <RadarChart data={chartData} margin={{ top: 8, right: 20, bottom: 8, left: 20 }}>
          <PolarGrid stroke="rgba(255,255,255,0.07)" />
          <PolarAngleAxis
            dataKey="subject"
            tick={{ fill: 'rgba(255,255,255,0.45)', fontSize: 10, fontFamily: 'var(--font-mono)' }}
          />
          <Radar
            name={nameA}
            dataKey="A"
            stroke="rgba(244,63,94,0.9)"
            fill="rgba(244,63,94,0.15)"
            strokeWidth={2}
          />
          <Radar
            name={nameB}
            dataKey="B"
            stroke="rgba(163,230,53,0.9)"
            fill="rgba(163,230,53,0.12)"
            strokeWidth={2}
          />
          <Legend
            formatter={(v) => (
              <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: 11, fontFamily: 'var(--font-mono)' }}>
                {v}
              </span>
            )}
          />
        </RadarChart>
      </ResponsiveContainer>
      <p className="font-mono text-[0.58rem] text-center mt-1" style={{ color: 'rgba(255,255,255,0.2)' }}>
        Nilai lebih tinggi = lebih baik
      </p>
    </div>
  )
}
