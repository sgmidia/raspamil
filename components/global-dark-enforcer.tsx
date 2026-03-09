"use client"

import { useEffect } from "react"
import { useTheme } from "@/hooks/use-theme"
import { applyTheme } from "@/lib/themes"

/**
 * Aplica o tema selecionado e garante consistência visual.
 * Removido o enforcement forçado para permitir troca de temas.
 */
export default function GlobalDarkEnforcer() {
  const { theme } = useTheme()

  useEffect(() => {
    if (theme) {
      applyTheme(theme)
    }
  }, [theme])

  return null
}
