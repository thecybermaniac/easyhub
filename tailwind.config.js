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
        border: '#7575758e',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: {
          DEFAULT: '#dcdadaa8',
          dark: "#131619",
          brand: '#F9EFE5',
          brandDark: "#0D0F10"
        },
        foreground: '#0B0A0A',
        foregroundMuted: '#595F67',
        primary: {
          DEFAULT: '#000000',
          foreground: '#F8F8F8',
          foregroundMuted: '#f8f8f880',
        },
        brand: {
          DEFAULT: '#065f46',
          light: '#166534'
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