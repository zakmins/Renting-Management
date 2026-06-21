/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Nunito', 'system-ui', 'sans-serif'],
      },
      colors: {
        // ───────────────────────────────────────────────────────────────
        // Modern "Violet + Charcoal" palette.
        // Token NAMES are kept from the original theme to avoid churn, but
        // their ROLES are now:
        //   cream → cool light neutrals (page bg / subtle surfaces, light mode)
        //   card  → white card surface (light mode)
        //   clay  → PRIMARY (violet)
        //   rose  → DANGER / outstanding / unpaid
        //   amber → WARNING / partial
        //   sage  → SUCCESS / paid (emerald)
        //   brown → text + muted grays (slate/zinc)
        //   night → charcoal surfaces (dark mode)
        // ───────────────────────────────────────────────────────────────

        // Cool light neutrals (light-mode backgrounds; also used as light text in dark mode)
        cream: {
          50: '#FFFFFF',
          100: '#F7F7FB', // app background (light)
          200: '#EEEEF4',
          300: '#E1E1EC',
        },
        card: '#FFFFFF', // card surface (light)

        // PRIMARY — violet
        clay: {
          50: '#F5F3FF',
          100: '#EDE9FE',
          200: '#DDD6FE',
          300: '#C4B5FD',
          400: '#A78BFA',
          500: '#7C3AED', // primary
          600: '#6D28D9', // primary hover
          700: '#5B21B6',
          800: '#4C1D95',
          900: '#2E1065',
        },

        // DANGER / outstanding / unpaid — rose
        rose: {
          50: '#FFF1F2',
          100: '#FFE4E6',
          200: '#FECDD3',
          300: '#FDA4AF',
          400: '#FB7185',
          500: '#F43F5E',
          600: '#E11D48',
          700: '#BE123C',
          800: '#9F1239',
          900: '#881337',
        },

        // WARNING / partial — amber
        amber: {
          DEFAULT: '#F59E0B',
          soft: '#FEF3C7',
        },

        // SUCCESS / paid — emerald
        sage: {
          DEFAULT: '#10B981',
          soft: '#D1FAE5',
          deep: '#047857',
        },

        // Text + muted grays (slate/zinc)
        brown: {
          50: '#F3F3F6',
          100: '#D6D6DF', // muted text (dark mode)
          300: '#A0A0AE',
          500: '#6A6A78',
          700: '#3D3D49',
          900: '#17171F', // primary text (light)
        },

        // Charcoal surfaces (dark mode; never cold pure black)
        night: {
          50: '#3A3A49',
          100: '#2A2A38',
          200: '#212130', // borders / hover (dark)
          300: '#17171F', // card (dark)
          400: '#121218',
          500: '#0E0E13', // background (dark)
        },
      },
      borderRadius: {
        '2xl': '1.1rem',
        '3xl': '1.6rem',
      },
      boxShadow: {
        cozy: '0 2px 4px rgba(15, 15, 25, 0.04), 0 8px 24px rgba(15, 15, 25, 0.08)',
        'cozy-lg': '0 4px 8px rgba(15, 15, 25, 0.06), 0 16px 40px rgba(15, 15, 25, 0.14)',
        'cozy-sm': '0 1px 2px rgba(15, 15, 25, 0.06), 0 2px 8px rgba(15, 15, 25, 0.06)',
        glow: '0 0 0 1px rgba(124, 58, 237, 0.4), 0 8px 30px rgba(124, 58, 237, 0.25)',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.97) translateY(6px)' },
          '100%': { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
        'slide-in': {
          '0%': { opacity: '0', transform: 'translateX(-12px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.25s ease-out',
        'scale-in': 'scale-in 0.2s ease-out',
        'slide-in': 'slide-in 0.3s ease-out',
      },
    },
  },
  plugins: [],
}
