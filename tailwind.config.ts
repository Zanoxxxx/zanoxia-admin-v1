import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#FF6B35',
          dark: '#E5521A',
          light: '#FFF0EB',
        },
        zanoxia: {
          50: '#fff4ef',
          100: '#ffe4d4',
          200: '#ffc5a0',
          300: '#ffa06b',
          400: '#ff7d42',
          500: '#FF6B35',
          600: '#E5521A',
          700: '#c44215',
          800: '#9e3516',
          900: '#7f2e14',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

export default config
