/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          50: '#f4f1ea',
          100: '#e9e5dc',
          200: '#cfd3dc',
          300: '#9aa3b5',
          400: '#6d778b',
          700: '#1b2438',
          800: '#111a2c',
          900: '#0b1220',
          950: '#070b14',
        },
        accent: {
          DEFAULT: '#7cc4f5',
          warm: '#ffd9b8',
        },
      },
      fontFamily: {
        display: ['"Instrument Serif"', 'ui-serif', 'Georgia', 'serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        fadeInUp: {
          '0%': { opacity: 0, transform: 'translateY(20px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-in-up': 'fadeInUp 0.6s ease-out forwards',
      }
    },
  },
  plugins: [],
}
