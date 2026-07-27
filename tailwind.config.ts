import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class'],
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        manrope: ['var(--font-inter)', 'sans-serif'], // Redirect old manrope references to Inter
        inter: ['var(--font-inter)', 'sans-serif'],
      },
      colors: {
        navy: {
          DEFAULT: '#0F172A',
          50: '#F8FAFC',
          100: '#F1F5F9',
          200: '#E2E8F0',
          300: '#CBD5E1',
          400: '#94A3B8',
          500: '#64748B',
          600: '#475569',
          700: '#334155',
          800: '#1E293B',
          900: '#0F172A',
        },
        gold: {
          DEFAULT: '#2563EB', // Primary action color
          light: '#60A5FA',
          dark: '#1D4ED8',
          muted: '#DBEAFE',
        },
        accent: {
          DEFAULT: '#F59E0B', // Accent color
          light: '#FCD34D',
          dark: '#D97706',
          muted: '#FEF3C7',
        },
        slate: {
          custom: '#5E6B7A',
        },
        mist: {
          DEFAULT: '#F8FAFC',
          dark: '#F1F5F9',
        },
        green: {
          export: '#10B981',
          light: '#E6F4EA',
        },
        text: {
          heading: '#0F172A',
          body: '#334155',
          secondary: '#64748B',
          muted: '#94A3B8',
        },
      },
      spacing: {
        '18': '4.5rem',
        '22': '5.5rem',
        '30': '7.5rem',
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      boxShadow: {
        'soft': '0 2px 15px -3px rgba(15, 39, 71, 0.06), 0 4px 6px -2px rgba(15, 39, 71, 0.04)',
        'medium': '0 10px 40px -10px rgba(15, 39, 71, 0.10), 0 4px 16px -4px rgba(15, 39, 71, 0.06)',
        'large': '0 20px 60px -15px rgba(15, 39, 71, 0.15), 0 8px 24px -6px rgba(15, 39, 71, 0.08)',
        'card': '0 1px 3px rgba(15, 39, 71, 0.04), 0 4px 20px rgba(15, 39, 71, 0.06)',
        'card-hover': '0 4px 8px rgba(15, 39, 71, 0.06), 0 12px 32px rgba(15, 39, 71, 0.10)',
        'gold': '0 4px 20px -4px rgba(199, 154, 59, 0.25)',
        'navy': '0 8px 30px -6px rgba(15, 39, 71, 0.30)',
      },
      animation: {
        'fade-up': 'fadeUp 0.6s ease-out forwards',
        'fade-in': 'fadeIn 0.5s ease-out forwards',
        'shimmer': 'shimmer 2s infinite',
        'pulse-soft': 'pulseSoft 2s ease-in-out infinite',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.7' },
        },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'noise': "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E\")",
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};

export default config;
