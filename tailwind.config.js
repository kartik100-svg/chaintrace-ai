/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        void: '#080B10',
        panel: '#0F141C',
        'panel-raised': '#141B26',
        inset: '#0A0E14',
        line: '#1E2733',
        'line-soft': '#171F2A',
        'text-hi': '#DCE4EC',
        'text-mid': '#8A97A8',
        'text-dim': '#68768A',
        'text-dim2': '#4C5768',
        cyan: '#22C7E0',
        'cyan-dim': '#0E5A66',
        amber: '#F0A83C',
        'amber-dim': '#5A4318',
        green: '#3FD180',
        'green-dim': '#164D30',
        red: '#F04B4B',
        'red-dim': '#5A1B1B',
        violet: '#9B7CF0'
      },
      fontFamily: {
        mono: ['"IBM Plex Mono"', '"SF Mono"', 'Consolas', 'monospace'],
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif']
      },
      boxShadow: {
        glow: '0 0 8px currentColor'
      },
      keyframes: {
        pulseDot: {
          '0%, 100%': { opacity: 1 },
          '50%': { opacity: 0.35 }
        },
        fadeIn: {
          from: { opacity: 0, transform: 'translateY(4px)' },
          to: { opacity: 1, transform: 'translateY(0)' }
        },
        boot: {
          from: { width: '0%' },
          to: { width: '100%' }
        }
      },
      animation: {
        pulseDot: 'pulseDot 2s infinite',
        fadeIn: 'fadeIn .25s ease',
        boot: 'boot 1.3s ease forwards'
      }
    }
  },
  plugins: []
}
