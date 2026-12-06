import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#101010',
          bg: '#F5F3ED',
          blue: '#2455FF',
          lime: '#C4FF45',
          white: '#FFFFFF',
          muted: '#737373',
          border: '#D9D9D9',
          success: '#16A34A',
          error: '#DC2626',
        },
      },
      fontFamily: {
        display: ['"Anton"', 'sans-serif'],
        heading: ['"Space Grotesk"', 'sans-serif'],
        sans: ['"Inter"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
      animation: {
        marquee: 'marquee 28s linear infinite',
      },
    },
  },
  plugins: [],
} satisfies Config;
