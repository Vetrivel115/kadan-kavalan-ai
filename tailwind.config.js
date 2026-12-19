/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: {
          950: '#07050D',
          900: '#0A0812',
          850: '#0E0B18',
          800: '#131021',
          750: '#181429',
          700: '#1F1A36',
          600: '#2A2347',
        },
        navy: {
          950: '#07050D',
          900: '#0C0916',
          850: '#110D1F',
          800: '#17122A',
          700: '#231C3E',
        },
        royal: {
          700: '#6D28D9',
          600: '#7C3AED',
          500: '#8B5CF6',
          400: '#A78BFA',
          300: '#C4B5FD',
        },
        electric: {
          700: '#4F46E5',
          600: '#6366F1',
          500: '#818CF8',
          400: '#A5B4FC',
        },
        shield: {
          cyan: '#38BDF8',
          pink: '#E879F9',
          rose: '#FB7185',
          emerald: '#34D399',
          teal: '#2DD4BF',
          lavender: '#1C1633',
          ice: '#221B3D',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Noto Sans Tamil', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        soft: '0 8px 32px -8px rgba(0, 0, 0, 0.55), inset 0 1px 0 0 rgba(255, 255, 255, 0.04)',
        elevated: '0 18px 48px -12px rgba(0, 0, 0, 0.72), 0 0 0 1px rgba(139, 92, 246, 0.14)',
        glow: '0 0 0 1px rgba(167, 139, 250, 0.35), 0 8px 28px -6px rgba(139, 92, 246, 0.55)',
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(135deg, #1B1233 0%, #130F24 55%, #0F0C1D 100%)',
        'kpi-gradient': 'radial-gradient(120% 100% at 15% 0%, rgba(139, 92, 246, 0.22) 0%, rgba(20, 16, 35, 0.96) 62%)',
        'kpi-gradient-pink': 'radial-gradient(120% 100% at 15% 0%, rgba(232, 121, 249, 0.18) 0%, rgba(20, 16, 35, 0.96) 62%)',
        'kpi-gradient-indigo': 'radial-gradient(120% 100% at 15% 0%, rgba(99, 102, 241, 0.20) 0%, rgba(20, 16, 35, 0.96) 62%)',
        'accent-gradient': 'linear-gradient(135deg, #8B5CF6 0%, #7C3AED 55%, #A855F7 100%)',
        'nav-active': 'linear-gradient(90deg, rgba(139, 92, 246, 0.65) 0%, rgba(109, 40, 217, 0.26) 75%, rgba(109, 40, 217, 0.05) 100%)',
        'surface-lavender': 'linear-gradient(135deg, rgba(139, 92, 246, 0.12) 0%, rgba(19, 16, 33, 0.95) 100%)',
      },
    },
  },
  plugins: [],
};
