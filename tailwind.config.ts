import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['var(--font-syne)', 'Syne', 'sans-serif'],
        mono:    ['var(--font-mono)', 'JetBrains Mono', 'monospace'],
        sans:    ['var(--font-dm)', 'DM Sans', 'sans-serif'],
      },
      colors: {
        'zonk-green':  '#22c55e',
        'zonk-yellow': '#f59e0b',
        'zonk-red':    '#f43f5e',
        'lime-accent': '#a3e635',
      },
    },
  },
  plugins: [],
}
export default config
