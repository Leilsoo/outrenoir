/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        noir: {
          DEFAULT: 'rgb(var(--color-noir) / <alpha-value>)',
          soft: 'rgb(var(--color-noir-soft) / <alpha-value>)',
          deep: 'rgb(var(--color-noir-deep) / <alpha-value>)',
        },
        anthracite: {
          DEFAULT: 'rgb(var(--color-anthracite) / <alpha-value>)',
          light: 'rgb(var(--color-anthracite-light) / <alpha-value>)',
          medium: 'rgb(var(--color-anthracite-medium) / <alpha-value>)',
        },
        gris: {
          DEFAULT: 'rgb(var(--color-gris) / <alpha-value>)',
          clair: 'rgb(var(--color-gris-clair) / <alpha-value>)',
          pale: 'rgb(var(--color-gris-pale) / <alpha-value>)',
        },
        beige: {
          DEFAULT: 'rgb(var(--color-beige) / <alpha-value>)',
          pale: 'rgb(var(--color-beige-pale) / <alpha-value>)',
        },
        blanc: {
          DEFAULT: 'rgb(var(--color-blanc) / <alpha-value>)',
          pur: 'rgb(var(--color-blanc-pur) / <alpha-value>)',
          casse: 'rgb(var(--color-blanc-casse) / <alpha-value>)',
        },
        or: {
          DEFAULT: 'rgb(var(--color-or) / <alpha-value>)',
          clair: 'rgb(var(--color-or-clair) / <alpha-value>)',
          deep: 'rgb(var(--color-or-deep) / <alpha-value>)',
          champagne: 'rgb(var(--color-or-champagne) / <alpha-value>)',
        },
      },
      fontFamily: {
        cormorant: ['var(--font-cormorant)', 'Cormorant Garamond', 'Georgia', 'serif'],
        inter: ['var(--font-inter)', 'Inter', 'system-ui', 'sans-serif'],
        display: ['var(--font-cormorant)', 'Cormorant Garamond', 'Georgia', 'serif'],
      },
      fontSize: {
        'display-xl': ['clamp(3.5rem, 8vw, 7rem)', { lineHeight: '1.05', letterSpacing: '-0.02em' }],
        'display-lg': ['clamp(2.5rem, 5vw, 5rem)', { lineHeight: '1.1', letterSpacing: '-0.02em' }],
        'display-md': ['clamp(2rem, 4vw, 3.5rem)', { lineHeight: '1.15', letterSpacing: '-0.01em' }],
        'display-sm': ['clamp(1.5rem, 3vw, 2.5rem)', { lineHeight: '1.2', letterSpacing: '-0.01em' }],
      },
      spacing: {
        '18': '4.5rem',
        '22': '5.5rem',
        '88': '22rem',
        '128': '32rem',
      },
      animation: {
        'fade-in': 'fadeIn 0.6s ease-out forwards',
        'slide-up': 'slideUp 0.6s ease-out forwards',
        'shimmer': 'shimmer 2s infinite',
        'spin-slow': 'spin 3s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      transitionTimingFunction: {
        'luxury': 'cubic-bezier(0.25, 0.1, 0.25, 1)',
        'expo-out': 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
      backdropBlur: {
        xs: '2px',
      },
      borderWidth: {
        '0.5': '0.5px',
      },
    },
  },
  plugins: [],
};
