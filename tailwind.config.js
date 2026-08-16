/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      backgroundColor: {
        'dark-bg': '#0F172A',
        'dark-card': 'rgba(15, 23, 42, 0.6)',
      },
      colors: {
        'cyan': '#06B6D4',
        'dark-primary': '#0F172A',
        'dark-text': '#F8FAFC',
        brand: {
          50: '#f5f3ff',
          100: '#ede9fe',
          200: '#ddd6fe',
          300: '#c4b5fd',
          400: '#a78bfa',
          500: '#8b5cf6',
          600: '#7c3aed',
          700: '#6d28d9',
          800: '#5b21b6',
          900: '#4c1d95',
          950: '#2e1065',
        },
        category: {
          academic: {
            bg: '#eff6ff',
            text: '#1d4ed8',
            border: '#bfdbfe',
            badge: '#2563eb'
          },
          cultural: {
            bg: '#fdf2f8',
            text: '#be185d',
            border: '#fbcfe8',
            badge: '#db2777'
          },
          sports: {
            bg: '#fff7ed',
            text: '#c2410c',
            border: '#ffedd5',
            badge: '#ea580c'
          },
          workshop: {
            bg: '#f0fdf4',
            text: '#15803d',
            border: '#bbf7d0',
            badge: '#16a34a'
          },
          seminar: {
            bg: '#ecfeff',
            text: '#0e7490',
            border: '#cffafe',
            badge: '#0891b2'
          },
          meeting: {
            bg: '#f5f3ff',
            text: '#6d28d9',
            border: '#ddd6fe',
            badge: '#7c3aed'
          },
          exam: {
            bg: '#fef2f2',
            text: '#b91c1c',
            border: '#fecaca',
            badge: '#dc2626'
          },
          holiday: {
            bg: '#faf5ff',
            text: '#7e22ce',
            border: '#f3e8ff',
            badge: '#9333ea'
          }
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
      },
      boxShadow: {
        'glass': '0 8px 32px 0 rgba(31, 38, 135, 0.07)',
        'card-hover': '0 20px 25px -5px rgba(124, 58, 237, 0.1), 0 8px 10px -6px rgba(124, 58, 237, 0.05)',
        'glow': '0 0 20px rgba(124, 58, 237, 0.3)',
        'glow-blue': '0 0 15px rgba(37, 99, 235, 0.25)',
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'glow': 'glow 3s ease-in-out infinite',
        'slide-in': 'slideIn 0.5s ease-out',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        glow: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(124, 58, 237, 0.2)' },
          '50%': { boxShadow: '0 0 30px rgba(124, 58, 237, 0.4)' },
        },
        slideIn: {
          'from': { opacity: '0', transform: 'translateY(10px)' },
          'to': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
}
