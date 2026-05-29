/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Syne', 'sans-serif'],
        body:    ['DM Sans', 'sans-serif'],
        mono:    ['"JetBrains Mono"', '"Fira Code"', 'monospace'],
      },
      colors: {
        cyan:    '#00D4FF',
        lime:    '#CCFF00',
        magenta: '#FF00E5',
        orange:  '#FF6B00',
        neon:    '#00C853',
        red:     '#FF1744',
      },
      borderRadius: {
        DEFAULT: '0px',
        sm: '2px',
        md: '4px',
      },
      boxShadow: {
        'np':    '4px 4px 0px var(--color-border)',
        'np-sm': '3px 3px 0px var(--color-border)',
        'np-lg': '6px 6px 0px var(--color-border)',
        'np-xl': '8px 8px 0px var(--color-border)',
        'np-act':'1px 1px 0px var(--color-border)',
        'np-cyan':    '4px 4px 0px #00D4FF',
        'np-lime':    '4px 4px 0px #CCFF00',
        'np-magenta': '4px 4px 0px #FF00E5',
        'np-orange':  '4px 4px 0px #FF6B00',
      },
      animation: {
        'march': 'march 0.4s linear infinite',
        'pulse-neon': 'pulseNeon 1.5s ease-in-out infinite',
      },
      keyframes: {
        march: { to: { strokeDashoffset: '-20' } },
        pulseNeon: {
          '0%, 100%': { opacity: 1 },
          '50%': { opacity: 0.6 },
        },
      },
    },
  },
  plugins: [],
};
