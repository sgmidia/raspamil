"use client"

import { useEffect } from "react"
import { useTheme } from "@/hooks/use-theme"
import { applyTheme, getTheme } from "@/lib/themes"

/**
 * AdminThemeEnforcer
 * - Não altera o id do tema escolhido.
 * - Apenas re-aplica as variáveis do tema atual quando o Admin carrega ou o tema muda.
 * - Garante antialias no <html>.
 */
export function AdminThemeEnforcer() {
  const { theme } = useTheme()

  useEffect(() => {
    if (typeof document === "undefined") return
    document.documentElement.classList.add("antialiased")
  }, [])

  useEffect(() => {
    const id = typeof theme === "string" ? theme : theme?.id
    if (!id) return
    try {
      const t = getTheme(id)
      applyTheme(t)
      if (typeof document !== "undefined") {
        document.body.dataset.theme = t.id
      }
    } catch {
      // silencioso
    }
  }, [theme])

  return null
}

export default AdminThemeEnforcer
