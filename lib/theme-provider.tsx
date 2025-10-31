"use client"

import * as React from "react"
import { ThemeProvider as NextThemesProvider } from "next-themes"
import { type ThemeProviderProps } from "next-themes/dist/types"
import { THEME, generateCSSVars } from "./design-system"

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
  }, [])

  React.useEffect(() => {
    if (mounted) {
      // Apply CSS custom properties based on current theme
      const root = document.documentElement
      const currentTheme = document.documentElement.classList.contains('dark') ? 'dark' : 'light'
      const cssVars = generateCSSVars(currentTheme)
      
      Object.entries(cssVars).forEach(([property, value]) => {
        root.style.setProperty(property, value)
      })
    }
  }, [mounted])

  if (!mounted) {
    return <>{children}</>
  }

  return <NextThemesProvider {...props}>{children}</NextThemesProvider>
}
