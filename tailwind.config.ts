import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cafe: {
          950: '#06030202',
          900: '#0a0605',
          800: '#120c0b',
          700: '#1a1009',
          600: '#231409',
          500: '#2d1a0e',
          400: '#3d2415',
          300: '#5a3520',
          200: '#8b5a3a',
          100: '#c48a68',
          50: '#f0d4bc',
        },
        brass: {
          900: '#3d2800',
          800: '#5a3c00',
          700: '#7a5200',
          600: '#9b6a00',
          500: '#c9941a',
          400: '#d4a843',
          300: '#e8c870',
          200: '#f0dda0',
          100: '#f8f0d8',
        },
        neon: {
          teal: '#4ecdc4',
          pink: '#ff6b9d',
          amber: '#ffb347',
          blue: '#74b9ff',
          green: '#a8e6cf',
        },
        display: {
          bg: '#0a1a14',
          glow: '#4ecdc4',
          text: '#c8f0e8',
        },
      },
      fontFamily: {
        pixel: ['"Press Start 2P"', 'monospace'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        neon: '0 0 10px currentColor, 0 0 20px currentColor, 0 0 40px currentColor',
        'neon-sm': '0 0 5px currentColor, 0 0 10px currentColor',
        jukebox:
          '0 20px 60px rgba(0,0,0,0.9), 0 0 0 2px rgba(201,148,26,0.3), inset 0 1px 0 rgba(255,255,255,0.1)',
        display:
          'inset 0 2px 8px rgba(0,0,0,0.8), 0 0 20px rgba(78,205,196,0.2)',
        'brass-inset': 'inset 2px 2px 4px rgba(255,255,255,0.15), inset -2px -2px 4px rgba(0,0,0,0.3)',
      },
      animation: {
        'rain-fall': 'rain-fall 1.2s linear infinite',
        'rain-fall-fast': 'rain-fall 0.8s linear infinite',
        'rain-fall-slow': 'rain-fall 1.6s linear infinite',
        'viz-1': 'viz-bounce 0.7s ease-in-out infinite',
        'viz-2': 'viz-bounce 0.9s ease-in-out infinite 0.1s',
        'viz-3': 'viz-bounce 0.6s ease-in-out infinite 0.2s',
        'viz-4': 'viz-bounce 0.8s ease-in-out infinite 0.15s',
        'viz-5': 'viz-bounce 0.75s ease-in-out infinite 0.05s',
        'glow-pulse': 'glow-pulse 2s ease-in-out infinite',
        'float': 'float 3s ease-in-out infinite',
        'spin-slow': 'spin 8s linear infinite',
      },
      keyframes: {
        'rain-fall': {
          '0%': { transform: 'translateY(-10px) translateX(0px)', opacity: '0' },
          '10%': { opacity: '0.6' },
          '90%': { opacity: '0.6' },
          '100%': { transform: 'translateY(110vh) translateX(-30px)', opacity: '0' },
        },
        'viz-bounce': {
          '0%, 100%': { transform: 'scaleY(0.3)' },
          '50%': { transform: 'scaleY(1)' },
        },
        'glow-pulse': {
          '0%, 100%': { opacity: '0.8' },
          '50%': { opacity: '1', filter: 'brightness(1.3)' },
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
      },
      backgroundImage: {
        'café-wall': 'linear-gradient(180deg, #1a0e0c 0%, #120c0b 60%, #0d0807 100%)',
        'wood-floor': 'repeating-linear-gradient(90deg, #2a1810 0px, #1e1208 8px, #2a1810 16px)',
        'brass-metal': 'linear-gradient(135deg, #e8c870 0%, #c9941a 40%, #8b6914 60%, #d4a843 100%)',
        'display-screen': 'radial-gradient(ellipse at center, #0f2218 0%, #0a1a14 100%)',
      },
    },
  },
  plugins: [],
} satisfies Config;
