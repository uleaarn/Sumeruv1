import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        void: '#0e0e0e',
        dim: '#1a1a1a',
        bone: '#e8e0d0',
        gold: '#c9a84c',
        'gold-dim': '#8a6f2e',
        stone: '#8a7f72',
        'stone-light': '#b8b0a6',
        'stone-dark': '#4a4540',
        ash: '#2a2825',
      },
      fontFamily: {
        spectral: ['var(--font-spectral)', 'Georgia', 'serif'],
        inter: ['var(--font-inter)', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.6s ease-out forwards',
        'fade-out': 'fadeOut 0.4s ease-in forwards',
        'pulse-soft': 'pulseSoft 2s ease-in-out infinite',
        'threshold-shrink': 'thresholdShrink linear forwards',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: '0', transform: 'translateY(4px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        fadeOut: {
          from: { opacity: '1' },
          to: { opacity: '0' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '0.4' },
          '50%': { opacity: '0.8' },
        },
        thresholdShrink: {
          from: { strokeDashoffset: '0' },
          to: { strokeDashoffset: '283' },
        },
      },
      spacing: {
        '18': '4.5rem',
        '22': '5.5rem',
      },
      maxWidth: {
        'ritual': '420px',
      },
    },
  },
  plugins: [],
}

export default config
