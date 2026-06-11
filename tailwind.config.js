const { hairlineWidth } = require('nativewind/theme');

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      fontFamily: {
        IBMPlexSansRegular: ['IBMPlexSans-Regular', 'sans-serif'],
        IBMPlexSansMedium: ['IBMPlexSans-Medium', 'sans-serif'],
        IBMPlexSansSemiBold: ['IBMPlexSans-SemiBold', 'sans-serif'],
        IBMPlexSansBold: ['IBMPlexSans-Bold', 'sans-serif'],

        RobotoRegular: ['Roboto-Regular', 'sans-serif'],
        RobotoMedium: ['Roboto-Medium', 'sans-serif'],
        RobotoBold: ['Roboto-Bold', 'sans-serif'],
        RobotoSemibold: ['Roboto-SemiBold', 'sans-serif'],

        PoppinsRegular: ['Poppins-Regular', 'sans-serif'],
        PoppinsMedium: ['Poppins-Medium', 'sans-serif'],
        PoppinsSemiBold: ['Poppins-SemiBold', 'sans-serif'],
        PoppinsBold: ['Poppins-Bold', 'sans-serif'],
      },
      colors: {
        border: '#4b5563',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: {
          DEFAULT: '#FFFFF0D',
          dark: '#0D0F10',
          "dark-100": "#131619",
        },
        foreground: '#0B0A0A',
        foregroundMuted: '#595F67',
        foreground: {
          DEFAULT: '#000000',
          dark: '#F8F8F8',
          muted: '#595F67',
          "muted-dark": '#9ca3af',
        },
        brand: {
          DEFAULT: '#065f46',
          light: '#166534',
          foreground: "#f8f8f880"
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      borderWidth: {
        hairline: hairlineWidth(),
      },
      keyframes: {
        'accordion-down': {
          from: { height: '0' },
          to: { height: 'var(--radix-accordion-content-height)' },
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: '0' },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
      },
    },
  },
  future: {
    hoverOnlyWhenSupported: true,
  },
  plugins: [require('tailwindcss-animate')],
};