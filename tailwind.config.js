/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        ink: {
          950: '#0a0a0b',
          900: '#0e0e10',
          850: '#121214',
          800: '#161618',
          750: '#1c1c1f',
          700: '#232327',
          600: '#2e2e33',
          500: '#3a3a40',
          400: '#52525b',
          300: '#71717a',
          200: '#a1a1aa',
          100: '#d4d4d8',
          50: '#e4e4e7',
        },
        accent: {
          DEFAULT: '#c8a96a',
          soft: '#d4b886',
          dim: '#9a8050',
          muted: '#6b5a3e',
        },
        success: '#7fa67a',
        warning: '#c8a96a',
        error: '#c47a6a',
      },
      animation: {
        'fade-in': 'fadeIn 250ms ease-out',
        'slide-in': 'slideIn 300ms ease-out',
        'zoom-in': 'zoomIn 350ms ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideIn: {
          '0%': { opacity: '0', transform: 'translateX(-12px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        zoomIn: {
          '0%': { opacity: '0', transform: 'scale(0.97)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },
    },
  },
  plugins: [],
};
