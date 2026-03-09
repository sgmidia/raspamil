"use client"

import { useEffect } from "react"
import { useTheme } from "@/hooks/use-theme"

// Aplica classes e CSS vars reativas ao tema selecionado no contexto
export function ThemeBodyClassApplier() {
  const { theme } = useTheme()

  useEffect(() => {
    if (typeof document === "undefined") return

    const body = document.body
    const root = document.documentElement

    // Limpa classes antigas do body do padrão "theme-*"
    body.className = body.className.replace(/theme-\S+/g, "").trim()

    // Caso o tema seja uma string simples (ex.: "dark", "light")
    if (typeof theme === "string") {
      body.classList.add(`theme-${theme}`)
      body.dataset.theme = theme
      return
    }

    // Caso o tema seja um objeto (com { id, name, colors })
    const name = theme.name || theme.id || "default"
    body.classList.add(`theme-${name}`)
    body.dataset.theme = theme.id || name

    const colors: Record<string, string | undefined> = theme.colors || {}
    const setVar = (k: string, v?: string) => {
      if (v) root.style.setProperty(k, v)
    }

    const suggestForeground = (hsl?: string) => {
      if (!hsl) return undefined
      try {
        const parts = hsl.split(" ")
        const l = Number((parts[2] || "50%").replace("%", "")) || 50
        return l < 50 ? "0 0% 100%" : "222 84% 5%"
      } catch {
        return "222 84% 5%"
      }
    }

    // Variáveis base esperadas pelo Tailwind (hsl(var(--...)))
    setVar("--background", colors.background)
    setVar("--foreground", colors.foreground)
    setVar("--muted", colors.muted)
    const mutedFg = suggestForeground(colors.muted)
    if (mutedFg) setVar("--muted-foreground", mutedFg)
    setVar("--border", colors.border)
    setVar("--input", colors.border)
    setVar("--ring", colors.primary)

    setVar("--primary", colors.primary)
    const primaryFg = suggestForeground(colors.primary)
    if (primaryFg) setVar("--primary-foreground", primaryFg)
    setVar("--secondary", colors.secondary)
    const secondaryFg = suggestForeground(colors.secondary)
    if (secondaryFg) setVar("--secondary-foreground", secondaryFg)
    setVar("--accent", colors.accent)
    const accentFg = suggestForeground(colors.accent)
    if (accentFg) setVar("--accent-foreground", accentFg)

    // Extras usados em vários componentes
    setVar("--primary-dark", colors.primary)
    setVar("--secondary-dark", colors.secondary)
    setVar("--destructive", "0 84% 60%")
    setVar("--destructive-foreground", "0 0% 100%")
    setVar("--destructive-dark", "0 84% 50%")
    setVar("--success", "142 76% 36%")
    setVar("--success-foreground", "210 40% 98%")
    setVar("--warning", "48 96% 50%")
    setVar("--warning-foreground", "222 84% 5%")
  }, [theme])

  return null
}

export default ThemeBodyClassApplier
