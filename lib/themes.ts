export type Theme = {
  id: string
  displayName: string
  colors: {
    // Tripletas HSL no formato: "h s% l%" (sem hsl())
    background: string
    primary: string
    secondary: string
    accent: string
    destructive: string
    ring: string
    border: string
    card?: string
    popover?: string
  }
}

// Util: parseia "h s% l%" em números
function parseHslTriplet(triplet: string) {
  // esperado: "240 6% 10%"
  const parts = triplet.trim().split(/\s+/)
  const h = Number(parts[0])
  const s = Number((parts[1] || "0").replace("%", ""))
  const l = Number((parts[2] || "0").replace("%", ""))
  return { h, s, l }
}

function clamp(n: number, min = 0, max = 100) {
  return Math.max(min, Math.min(max, n))
}

function toTripletString({ h, s, l }: { h: number; s: number; l: number }) {
  return `${Math.round(h)} ${Math.round(s)}% ${Math.round(l)}%`
}

function adjustLightness(triplet: string, delta: number) {
  const { h, s, l } = parseHslTriplet(triplet)
  return toTripletString({ h, s, l: clamp(l + delta) })
}

function isDarkBackground(triplet: string) {
  const { l } = parseHslTriplet(triplet)
  // L < 45% consideramos “escuro”
  return l < 45
}

// Foreground automático: branco em fundos escuros, quase-preto em fundos claros
function autoForegroundFor(background: string) {
  return isDarkBackground(background) ? "0 0% 98%" : "222 47% 11%" // white vs zinc-900 aprox
}

// Gera cores derivadas coerentes com o shadcn
function deriveVars(theme: Theme) {
  const bg = theme.colors.background
  const fg = autoForegroundFor(bg)

  const card = theme.colors.card ?? adjustLightness(bg, isDarkBackground(bg) ? 3 : -3)
  const popover = theme.colors.popover ?? card
  const muted = adjustLightness(bg, isDarkBackground(bg) ? 8 : -8)
  const mutedFg = adjustLightness(fg, isDarkBackground(bg) ? -35 : 35)

  const secondary = theme.colors.secondary
  const secondaryFg = autoForegroundFor(secondary)

  const accent = theme.colors.accent
  const accentFg = autoForegroundFor(accent)

  const primary = theme.colors.primary
  const primaryFg = autoForegroundFor(primary)

  const destructive = theme.colors.destructive
  const destructiveFg = autoForegroundFor(destructive)

  const border = theme.colors.border
  const input = border
  const ring = theme.colors.ring

  return {
    background: bg,
    foreground: fg,
    card,
    "card-foreground": autoForegroundFor(card),
    popover,
    "popover-foreground": autoForegroundFor(popover),
    primary,
    "primary-foreground": primaryFg,
    secondary,
    "secondary-foreground": secondaryFg,
    muted,
    "muted-foreground": mutedFg,
    accent,
    "accent-foreground": accentFg,
    destructive,
    "destructive-foreground": destructiveFg,
    border,
    input,
    ring,
  }
}

export const themes: Theme[] = [
  {
    id: "classic-dark",
    displayName: "Classic Dark",
    colors: {
      background: "224 8% 10%", // muito escuro
      primary: "142 71% 45%", // verde
      secondary: "248 15% 18%",
      accent: "27 95% 54%", // laranja
      destructive: "0 84% 60%",
      ring: "142 71% 45%",
      border: "220 8% 20%",
    },
  },
  {
    id: "graphite-dark",
    displayName: "Graphite",
    colors: {
      background: "220 6% 12%",
      primary: "0 0% 98%",
      secondary: "220 5% 20%",
      accent: "160 84% 39%",
      destructive: "0 84% 60%",
      ring: "160 84% 39%",
      border: "220 6% 22%",
    },
  },
  {
    id: "forest-dark",
    displayName: "Forest",
    colors: {
      background: "140 10% 12%",
      primary: "142 71% 45%",
      secondary: "140 7% 20%",
      accent: "48 96% 53%",
      destructive: "0 84% 60%",
      ring: "142 71% 45%",
      border: "140 7% 24%",
    },
  },
  {
    id: "sand-light",
    displayName: "Sand (Light)",
    colors: {
      background: "45 60% 96%",
      primary: "24 95% 56%",
      secondary: "45 40% 90%",
      accent: "142 50% 35%",
      destructive: "0 70% 45%",
      ring: "24 95% 56%",
      border: "45 20% 80%",
    },
  },
  {
    id: "slate-light",
    displayName: "Slate (Light)",
    colors: {
      background: "210 40% 98%",
      primary: "160 84% 39%",
      secondary: "210 30% 95%",
      accent: "27 95% 54%",
      destructive: "0 70% 45%",
      ring: "160 84% 39%",
      border: "210 20% 88%",
    },
  },
]

export const defaultThemeId = "classic-dark"

export function getTheme(id?: string | null): Theme {
  const found = themes.find((t) => t.id === id)
  return found ?? themes[0]
}

// Aplica o tema nas CSS vars do :root e alterna a classe 'dark' automaticamente
export function applyTheme(theme: Theme) {
  if (typeof document === "undefined") return
  const root = document.documentElement
  const vars = deriveVars(theme)

  // Alterna 'dark' conforme o background
  const dark = isDarkBackground(theme.colors.background)
  root.classList.toggle("dark", dark)

  // Marca o tema atual para depuração/seletores
  root.setAttribute("data-theme", theme.id)

  // Define todas as variáveis como tripletas HSL
  Object.entries(vars).forEach(([key, triplet]) => {
    root.style.setProperty(`--${key}`, `${triplet}`)
  })

  // Atualiza a cor do navegador (Android/Chrome)
  try {
    const bgHsl = `hsl(${vars.background})`
    let meta = document.querySelector('meta[name="theme-color"]') as HTMLMetaElement | null
    if (!meta) {
      meta = document.createElement("meta")
      meta.name = "theme-color"
      document.head.appendChild(meta)
    }
    meta.content = bgHsl
  } catch {
    // silencioso
  }
}
