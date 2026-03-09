"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Sparkles, Ticket, Eye } from "lucide-react"
import type { Raspadinha } from "@/lib/types"

function normalizeNumber(value: unknown): number {
  if (typeof value === "number" && Number.isFinite(value)) return value
  if (typeof value === "string") {
    const cleaned = value
      .replace(/\./g, "")
      .replace(",", ".")
      .replace(/[^\d.-]/g, "")
    const parsed = Number.parseFloat(cleaned)
    return Number.isFinite(parsed) ? parsed : 0
  }
  return 0
}

function formatBRL(value: unknown): string {
  const n = normalizeNumber(value)
  try {
    return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(n)
  } catch {
    return `R$ ${n.toFixed(2)}`
  }
}

interface RaspadinhaCardProps {
  raspadinha: Raspadinha | Record<string, any>
  onBuyClick?: () => void
  onRevealClick?: () => void
  ownedUnraspedCount?: number
}

function RaspadinhaCard({ raspadinha, onBuyClick, onRevealClick, ownedUnraspedCount = 0 }: RaspadinhaCardProps) {
  const titulo = (raspadinha as any)?.tipo || (raspadinha as any)?.nome || "Raspadinha"

  const imagem =
    (raspadinha as any)?.imageUrl ||
    (raspadinha as any)?.imagem ||
    (raspadinha as any)?.bannerUrl ||
    "/scratch-card.png"

  const precoRaw =
    (raspadinha as any)?.valor ??
    (raspadinha as any)?.preco ??
    (raspadinha as any)?.price ??
    (raspadinha as any)?.valor_unitario ??
    (raspadinha as any)?.valorNumero ??
    (raspadinha as any)?.valor_numero ??
    0

  const precoFormatado = formatBRL(precoRaw)
  const hasUnrasped = ownedUnraspedCount > 0

  return (
    <Card className="neon-card hover:border-primary/50 transition-all duration-300">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-bold text-primary flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-accent" />
          {titulo}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imagem || "/placeholder.svg?height=180&width=320&query=scratchcard-placeholder"}
          alt={`Imagem da raspadinha ${titulo}`}
          className="w-full h-40 object-cover rounded-lg border border-primary/20"
          onError={(e) => {
            e.currentTarget.src = "/scratch-card.png"
          }}
        />
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">Valor</span>
          <span className="font-bold text-primary">{precoFormatado}</span>
        </div>

        {hasUnrasped && (
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground text-sm">Disponíveis para revelar</span>
            <Badge variant="secondary" className="font-semibold">
              {ownedUnraspedCount}
            </Badge>
          </div>
        )}

        <div className="flex gap-2">
          {hasUnrasped ? (
            <>
              <Button onClick={onRevealClick} className="flex-1">
                <Eye className="h-4 w-4 mr-2" />
                Revelar
              </Button>
              <Button variant="outline" onClick={onBuyClick} className="flex-1 bg-transparent">
                <Ticket className="h-4 w-4 mr-2" />
                Comprar +1
              </Button>
            </>
          ) : (
            <Button onClick={onBuyClick} className="w-full">
              <Ticket className="h-4 w-4 mr-2" />
              Comprar
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

export { RaspadinhaCard }
export default RaspadinhaCard
