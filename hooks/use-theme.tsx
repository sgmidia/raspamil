"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react"
import { themes, defaultThemeId, getTheme, type Theme, applyTheme } from "@/lib/themes"

type ThemeContextValue = {
  theme: Theme
  setTheme: (themeId: string) => void
  availableThemes: Theme[]
}

const STORAGE_KEY = "rifa_theme_id"
const ThemeContext = createContext<ThemeContextValue | undefined>(undefined)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(() => getTheme(defaultThemeId))

  useEffect(() => {
    if (typeof window === "undefined") return
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      const t = getTheme(saved || defaultThemeId)
      setThemeState(t)
      applyTheme(t)
    } catch {
      // fallback silencioso
      const t = getTheme(defaultThemeId)
      setThemeState(t)
      applyTheme(t)
    }
  }, [])

  const setTheme = useCallback((themeId: string) => {
    const t = getTheme(themeId)
    setThemeState(t)
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(STORAGE_KEY, themeId)
      } catch {
        // Silencioso se localStorage não estiver disponível
      }
    }
    applyTheme(t)
  }, [])

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      setTheme,
      availableThemes: themes,
    }),
    [theme, setTheme],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) {
    throw new Error("useTheme must be used within ThemeProvider")
  }
  return ctx
}

export default ThemeProvider
