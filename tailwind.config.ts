import type { Config } from "tailwindcss"
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOWS, BREAKPOINTS, ANIMATIONS } from "./lib/design-system"

const config: Config = {
  darkMode: ["class"],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        // Design system colors
        primary: {
          DEFAULT: COLORS.primary[500],
          foreground: "hsl(var(--primary-foreground))",
          50: COLORS.primary[50],
          100: COLORS.primary[100],
          200: COLORS.primary[200],
          300: COLORS.primary[300],
          400: COLORS.primary[400],
          500: COLORS.primary[500],
          600: COLORS.primary[600],
          700: COLORS.primary[700],
          800: COLORS.primary[800],
          900: COLORS.primary[900],
          950: COLORS.primary[950],
        },
        secondary: {
          DEFAULT: COLORS.secondary[500],
          foreground: "hsl(var(--secondary-foreground))",
          50: COLORS.secondary[50],
          100: COLORS.secondary[100],
          200: COLORS.secondary[200],
          300: COLORS.secondary[300],
          400: COLORS.secondary[400],
          500: COLORS.secondary[500],
          600: COLORS.secondary[600],
          700: COLORS.secondary[700],
          800: COLORS.secondary[800],
          900: COLORS.secondary[900],
          950: COLORS.secondary[950],
        },
        energy: {
          solar: COLORS.energy.solar,
          wind: COLORS.energy.wind,
          hydro: COLORS.energy.hydro,
          battery: COLORS.energy.battery,
          grid: COLORS.energy.grid,
        },
        status: {
          success: COLORS.status.success,
          warning: COLORS.status.warning,
          error: COLORS.status.error,
          info: COLORS.status.info,
        },
        neutral: {
          50: COLORS.neutral[50],
          100: COLORS.neutral[100],
          200: COLORS.neutral[200],
          300: COLORS.neutral[300],
          400: COLORS.neutral[400],
          500: COLORS.neutral[500],
          600: COLORS.neutral[600],
          700: COLORS.neutral[700],
          800: COLORS.neutral[800],
          900: COLORS.neutral[900],
          950: COLORS.neutral[950],
        },
        // CSS variables for theme switching
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        // Sidebar colors
        sidebar: {
          DEFAULT: "hsl(var(--sidebar))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },
        // Chart colors
        chart: {
          "1": "hsl(var(--chart-1))",
          "2": "hsl(var(--chart-2))",
          "3": "hsl(var(--chart-3))",
          "4": "hsl(var(--chart-4))",
          "5": "hsl(var(--chart-5))",
        },
      },
      fontFamily: {
        sans: TYPOGRAPHY.fontFamily.sans,
        mono: TYPOGRAPHY.fontFamily.mono,
      },
      fontSize: TYPOGRAPHY.fontSize,
      fontWeight: TYPOGRAPHY.fontWeight,
      lineHeight: TYPOGRAPHY.lineHeight,
      spacing: SPACING,
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        ...BORDER_RADIUS,
      },
      boxShadow: {
        ...SHADOWS,
      },
      screens: BREAKPOINTS,
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "fade-in": "fade-in 0.3s ease-in-out",
        "fade-out": "fade-out 0.3s ease-in-out",
        "slide-in": "slide-in 0.3s ease-in-out",
        "slide-out": "slide-out 0.3s ease-in-out",
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "bounce-slow": "bounce 2s infinite",
        "spin-slow": "spin 3s linear infinite",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "fade-out": {
          "0%": { opacity: "1" },
          "100%": { opacity: "0" },
        },
        "slide-in": {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(0)" },
        },
        "slide-out": {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-100%)" },
        },
      },
      transitionDuration: ANIMATIONS.duration,
      transitionTimingFunction: ANIMATIONS.easing,
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config

export default config
