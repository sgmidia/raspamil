"use client"

import { useEffect, useMemo, useState, useTransition } from "react"
import { themes as allThemes, getTheme, applyTheme } from "@/lib/themes"
import { useTheme } from "@/hooks/use-theme"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { Check } from "lucide-react"

function safeApplyTheme(themeId: string) {
  if (typeof window === "undefined") return
  try {
    const t = getTheme(themeId)
    applyTheme(t)
  } catch {
    // Evita quebrar a UI se algo falhar ao aplicar as vars
  }
}

export default function ThemeManager() {
  const { theme, setTheme } = useTheme()
  const [isPending, startTransition] = useTransition()

  const currentId = theme?.id
  const [previewId, setPreviewId] = useState<string | null>(null)

  // Tema visual em foco (prévia tem prioridade)
  const activeId = previewId ?? currentId ?? allThemes[0].id
  const activeTheme = useMemo(() => getTheme(activeId), [activeId])

  // Aplica PRÉVIA imediatamente ao selecionar um tema (client-only)
  useEffect(() => {
    if (!previewId) return
    safeApplyTheme(previewId)
    return () => {
      const id = currentId ?? allThemes[0].id
      safeApplyTheme(id)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [previewId])

  // Reaplica quando o tema do contexto muda (após "Aplicar tema")
  useEffect(() => {
    if (!currentId) return
    safeApplyTheme(currentId)
  }, [currentId])

  const onApply = () => {
    const id = activeId
    startTransition(() => {
      setTheme(id) // persiste e atualiza contexto
      safeApplyTheme(id) // reforça aplicação visual imediatamente
      setPreviewId(null)
    })
  }

  const onCancelPreview = () => {
    setPreviewId(null)
    const id = currentId ?? allThemes[0].id
    safeApplyTheme(id)
  }

  return (
    <div className="admin-scope container py-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Temas do Admin</h1>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={onCancelPreview} disabled={!previewId}>
            Cancelar prévia
          </Button>
          <Button onClick={onApply} disabled={isPending}>
            {isPending ? "Aplicando..." : "Aplicar tema"}
          </Button>
        </div>
      </div>

      <Card className="bg-card text-[length:inherit]">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span>Prévia</span>
            <span className="text-sm text-muted-foreground">({activeTheme.displayName})</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div
            className="rounded-md p-4 border"
            style={{
              background: "hsl(var(--background))",
              color: "hsl(var(--foreground))",
              borderColor: "hsl(var(--border))",
            }}
          >
            <p className="mb-2">Texto principal ajusta para branco/preto conforme o fundo.</p>
            <p className="text-muted-foreground mb-4">Texto sutil mantém legibilidade.</p>
            <div className="flex gap-2">
              <button
                className="px-3 py-2 rounded-md"
                style={{
                  background: "hsl(var(--primary))",
                  color: "hsl(var(--primary-foreground))",
                }}
              >
                Botão Primário
              </button>
              <button
                className="px-3 py-2 rounded-md"
                style={{
                  background: "hsl(var(--secondary))",
                  color: "hsl(var(--secondary-foreground))",
                }}
              >
                Botão Secundário
              </button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {allThemes.map((t) => {
          const isCurrent = currentId === t.id
          const isActive = activeId === t.id
          return (
            <button
              key={t.id}
              onClick={() => setPreviewId(t.id)}
              className={cn(
                "group relative rounded-lg border p-4 text-left transition hover:shadow",
                isActive ? "ring-2 ring-[hsl(var(--primary))]" : "border-[hsl(var(--border))]",
              )}
              style={{
                background: "hsl(var(--background))",
                color: "hsl(var(--foreground))",
              }}
              aria-pressed={isActive}
              aria-label={`Pré-visualizar tema ${t.displayName}`}
            >
              <div className="flex items-start justify-between">
                <div className="font-medium">{t.displayName}</div>
                {isCurrent && (
                  <span className="inline-flex items-center gap-1 text-sm text-muted-foreground">
                    <Check className="h-4 w-4" />
                    Atual
                  </span>
                )}
              </div>

              <div className="mt-3 grid grid-cols-4 gap-2">
                <Swatch label="Bg" hsl={t.colors.background} />
                <Swatch label="Fg" hsl={"auto"} />
                <Swatch label="Prim" hsl={t.colors.primary} />
                <Swatch label="Acc" hsl={t.colors.accent} />
              </div>

              <div className="mt-3 text-sm text-muted-foreground">Clique para pré-visualizar</div>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function Swatch({ label, hsl }: { label: string; hsl: string }) {
  const isAuto = hsl === "auto"
  return (
    <div className="flex flex-col items-center gap-1">
      <div
        className="h-8 w-8 rounded-md border"
        style={{
          background: isAuto ? "hsl(var(--foreground))" : `hsl(${hsl})`,
          borderColor: "hsl(var(--border))",
        }}
        aria-hidden
      />
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  )
}
