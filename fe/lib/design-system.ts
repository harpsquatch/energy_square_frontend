/**
 * Centralized Design System Configuration
 * 
 * This file contains all design tokens, theme configurations, and component variants
 * for the Energy Square application. Modify values here to update the entire app's design.
 */

// ============================================================================
// BRAND CONFIGURATION
// ============================================================================

export const BRAND = {
  name: 'Energy Square',
  description: 'Smart Energy Management Platform',
  version: '1.0.0',
  logo: {
    primary: '🌱',
    fallback: '⚡'
  }
} as const

// ============================================================================
// COLOR SYSTEM
// ============================================================================

export const COLORS = {
  // Primary brand colors
  primary: {
    50: 'oklch(0.95 0.02 142)',
    100: 'oklch(0.9 0.05 142)',
    200: 'oklch(0.8 0.1 142)',
    300: 'oklch(0.7 0.15 142)',
    400: 'oklch(0.6 0.18 142)',
    500: 'oklch(0.55 0.2 142)', // Main brand color
    600: 'oklch(0.5 0.22 142)',
    700: 'oklch(0.45 0.24 142)',
    800: 'oklch(0.35 0.2 142)',
    900: 'oklch(0.25 0.15 142)',
    950: 'oklch(0.15 0.1 142)',
  },
  
  // Secondary colors
  secondary: {
    50: 'oklch(0.95 0.02 200)',
    100: 'oklch(0.9 0.05 200)',
    200: 'oklch(0.8 0.1 200)',
    300: 'oklch(0.7 0.15 200)',
    400: 'oklch(0.6 0.18 200)',
    500: 'oklch(0.5 0.2 200)',
    600: 'oklch(0.4 0.22 200)',
    700: 'oklch(0.3 0.24 200)',
    800: 'oklch(0.2 0.2 200)',
    900: 'oklch(0.1 0.15 200)',
    950: 'oklch(0.05 0.1 200)',
  },

  // Energy-specific colors
  energy: {
    solar: 'oklch(0.7 0.2 60)',      // Yellow/Orange for solar
    wind: 'oklch(0.6 0.15 200)',     // Blue for wind
    hydro: 'oklch(0.5 0.2 240)',     // Blue for hydro
    battery: 'oklch(0.4 0.25 300)',  // Purple for battery
    grid: 'oklch(0.5 0.2 0)',        // Gray for grid
  },

  // Status colors
  status: {
    success: 'oklch(0.6 0.15 142)',
    warning: 'oklch(0.7 0.2 60)',
    error: 'oklch(0.6 0.2 20)',
    info: 'oklch(0.6 0.15 200)',
  },

  // Neutral colors
  neutral: {
    50: 'oklch(0.98 0 0)',
    100: 'oklch(0.95 0 0)',
    200: 'oklch(0.9 0 0)',
    300: 'oklch(0.8 0 0)',
    400: 'oklch(0.6 0 0)',
    500: 'oklch(0.5 0 0)',
    600: 'oklch(0.4 0 0)',
    700: 'oklch(0.3 0 0)',
    800: 'oklch(0.2 0 0)',
    900: 'oklch(0.1 0 0)',
    950: 'oklch(0.05 0 0)',
  }
} as const

// ============================================================================
// TYPOGRAPHY SYSTEM
// ============================================================================

export const TYPOGRAPHY = {
  fontFamily: {
    sans: ['Geist', 'system-ui', 'sans-serif'],
    mono: ['Geist Mono', 'Consolas', 'monospace'],
  },
  
  fontSize: {
    xs: '0.75rem',      // 12px
    sm: '0.875rem',     // 14px
    base: '1rem',       // 16px
    lg: '1.125rem',     // 18px
    xl: '1.25rem',      // 20px
    '2xl': '1.5rem',    // 24px
    '3xl': '1.875rem',  // 30px
    '4xl': '2.25rem',   // 36px
    '5xl': '3rem',      // 48px
    '6xl': '3.75rem',   // 60px
  },
  
  fontWeight: {
    light: '300',
    normal: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    extrabold: '800',
  },
  
  lineHeight: {
    tight: '1.25',
    snug: '1.375',
    normal: '1.5',
    relaxed: '1.625',
    loose: '2',
  }
} as const

// ============================================================================
// SPACING SYSTEM
// ============================================================================

export const SPACING = {
  0: '0',
  1: '0.25rem',   // 4px
  2: '0.5rem',    // 8px
  3: '0.75rem',   // 12px
  4: '1rem',      // 16px
  5: '1.25rem',   // 20px
  6: '1.5rem',    // 24px
  8: '2rem',      // 32px
  10: '2.5rem',   // 40px
  12: '3rem',     // 48px
  16: '4rem',     // 64px
  20: '5rem',     // 80px
  24: '6rem',     // 96px
  32: '8rem',     // 128px
  40: '10rem',    // 160px
  48: '12rem',    // 192px
  56: '14rem',    // 224px
  64: '16rem',    // 256px
} as const

// ============================================================================
// BORDER RADIUS SYSTEM
// ============================================================================

export const BORDER_RADIUS = {
  none: '0',
  sm: '0.125rem',    // 2px
  base: '0.25rem',   // 4px
  md: '0.375rem',    // 6px
  lg: '0.5rem',      // 8px
  xl: '0.75rem',     // 12px
  '2xl': '1rem',     // 16px
  '3xl': '1.5rem',   // 24px
  full: '9999px',
} as const

// ============================================================================
// SHADOW SYSTEM
// ============================================================================

export const SHADOWS = {
  sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
  base: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
  md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
  lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
  xl: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
  '2xl': '0 25px 50px -12px rgb(0 0 0 / 0.25)',
  inner: 'inset 0 2px 4px 0 rgb(0 0 0 / 0.05)',
  none: 'none',
} as const

// ============================================================================
// BREAKPOINTS
// ============================================================================

export const BREAKPOINTS = {
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px',
} as const

// ============================================================================
// COMPONENT VARIANTS
// ============================================================================

export const COMPONENT_VARIANTS = {
  button: {
    size: {
      sm: 'h-8 px-3 text-sm',
      md: 'h-10 px-4 text-base',
      lg: 'h-12 px-6 text-lg',
      xl: 'h-14 px-8 text-xl',
    },
    variant: {
      primary: 'bg-primary-500 text-white hover:bg-primary-600',
      secondary: 'bg-secondary-500 text-white hover:bg-secondary-600',
      outline: 'border border-primary-500 text-primary-500 hover:bg-primary-50',
      ghost: 'text-primary-500 hover:bg-primary-50',
      destructive: 'bg-red-500 text-white hover:bg-red-600',
    }
  },
  
  card: {
    variant: {
      default: 'bg-white border border-gray-200',
      elevated: 'bg-white shadow-md',
      outlined: 'bg-white border-2 border-primary-200',
    }
  },
  
  input: {
    size: {
      sm: 'h-8 px-3 text-sm',
      md: 'h-10 px-4 text-base',
      lg: 'h-12 px-6 text-lg',
    },
    variant: {
      default: 'border border-gray-300 focus:border-primary-500 focus:ring-primary-500',
      error: 'border border-red-500 focus:border-red-500 focus:ring-red-500',
      success: 'border border-green-500 focus:border-green-500 focus:ring-green-500',
    }
  }
} as const

// ============================================================================
// ANIMATION CONFIGURATION
// ============================================================================

export const ANIMATIONS = {
  duration: {
    fast: '150ms',
    normal: '300ms',
    slow: '500ms',
  },
  
  easing: {
    linear: 'linear',
    ease: 'ease',
    easeIn: 'ease-in',
    easeOut: 'ease-out',
    easeInOut: 'ease-in-out',
  },
  
  transitions: {
    default: 'all 300ms ease-in-out',
    fast: 'all 150ms ease-in-out',
    slow: 'all 500ms ease-in-out',
  }
} as const

// ============================================================================
// THEME CONFIGURATION
// ============================================================================

export const THEME = {
  light: {
    background: COLORS.neutral[50],
    foreground: COLORS.neutral[900],
    card: COLORS.neutral[50],
    cardForeground: COLORS.neutral[900],
    popover: COLORS.neutral[50],
    popoverForeground: COLORS.neutral[900],
    primary: COLORS.primary[500],
    primaryForeground: COLORS.neutral[50],
    secondary: COLORS.secondary[500],
    secondaryForeground: COLORS.neutral[50],
    muted: COLORS.neutral[100],
    mutedForeground: COLORS.neutral[500],
    accent: COLORS.primary[100],
    accentForeground: COLORS.primary[900],
    destructive: COLORS.status.error,
    destructiveForeground: COLORS.neutral[50],
    border: COLORS.neutral[200],
    input: COLORS.neutral[200],
    ring: COLORS.primary[500],
  },
  
  dark: {
    background: COLORS.neutral[950],
    foreground: COLORS.neutral[50],
    card: COLORS.neutral[900],
    cardForeground: COLORS.neutral[50],
    popover: COLORS.neutral[900],
    popoverForeground: COLORS.neutral[50],
    primary: COLORS.primary[500],
    primaryForeground: COLORS.neutral[950],
    secondary: COLORS.secondary[500],
    secondaryForeground: COLORS.neutral[950],
    muted: COLORS.neutral[800],
    mutedForeground: COLORS.neutral[400],
    accent: COLORS.primary[900],
    accentForeground: COLORS.primary[100],
    destructive: COLORS.status.error,
    destructiveForeground: COLORS.neutral[50],
    border: COLORS.neutral[800],
    input: COLORS.neutral[800],
    ring: COLORS.primary[500],
  }
} as const

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Get CSS custom property value for a design token
 */
export function getCSSVar(token: string): string {
  return `var(--${token})`
}

/**
 * Generate CSS custom properties for the design system
 */
export function generateCSSVars(theme: 'light' | 'dark' = 'light'): Record<string, string> {
  const themeConfig = THEME[theme]
  const cssVars: Record<string, string> = {}
  
  Object.entries(themeConfig).forEach(([key, value]) => {
    cssVars[`--${key}`] = value
  })
  
  return cssVars
}

/**
 * Get responsive breakpoint value
 */
export function getBreakpoint(breakpoint: keyof typeof BREAKPOINTS): string {
  return BREAKPOINTS[breakpoint]
}

/**
 * Get spacing value
 */
export function getSpacing(size: keyof typeof SPACING): string {
  return SPACING[size]
}

/**
 * Get border radius value
 */
export function getBorderRadius(size: keyof typeof BORDER_RADIUS): string {
  return BORDER_RADIUS[size]
}

/**
 * Get shadow value
 */
export function getShadow(size: keyof typeof SHADOWS): string {
  return SHADOWS[size]
}
