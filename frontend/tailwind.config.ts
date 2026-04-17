import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      borderRadius: { DEFAULT: '2px', sm: '2px', md: '2px', lg: '2px', xl: '2px' },
      colors: {
        bg: '#080808',
        surface: '#111111',
        card: '#141414',
        border: '#1f1f1f',
        'border-hover': '#2e2e2e',
        accent: '#00ff87',
        'accent-dim': '#00c465',
        warning: '#ff8c00',
        danger: '#ff3b3b',
        primary: '#f0f0f0',
        secondary: '#888888',
        muted: '#444444',
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
    },
  },
}
export default config
