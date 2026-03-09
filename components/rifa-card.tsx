"use client"

import { useMemo, useState } from "react"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Calendar, Trophy, Eye, EyeOff, Tag, Ticket } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import type { Rifa } from "@/lib/types"

interface RifaCardProps {
  rifa: Rifa | Record<string, any>
}

function formatCurrencyBRL(value: number) {
  try {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
      maximumFractionDigits: 2,
      minimumFractionDigits: 2,
    }).format(isFinite(value) ? value : 0)
  } catch {
    return `R$ ${Number.isFinite(value) ? value.toFixed(2) : "0,00"}`
  }
}

function getCategoryEmoji(categoria?: string) {
  switch (categoria) {
    case "eletronico":
      return "📱"
    case "veiculo":
      return "🚗"
    case "pix":
      return "💰"
    case "casa":
      return "🏠"
    case "viagem":
      return "✈️"
    default:
      return "🎁"
  }
}

function getCategoryColor(categoria?: string) {
  switch (categoria) {
    case "eletronico":
      return "border-blue-500/30 text-blue-400"
    case "veiculo":
      return "border-green-500/30 text-green-400"
    case "pix":
      return "border-yellow-500/30 text-yellow-400"
    case "casa":
      return "border-purple-500/30 text-purple-400"
    case "viagem":
      return "border-cyan-500/30 text-cyan-400"
    default:
      return "border-primary/30 text-primary"
  }
}

/**
 * Card resiliente (sem .toFixed em dados indefinidos e tolerante a snake/camel case)
 */
function RifaCard({ rifa }: RifaCardProps) {
  const [showAllImages, setShowAllImages] = useState(false)

  const price = useMemo(() => {
    const raw = (rifa as any)?.valor_numero ?? (rifa as any)?.valorNumero ?? (rifa as any)?.price ?? 0
    const n = Number(raw)
    return Number.isFinite(n) ? n : 0
  }, [rifa])

  const totalTickets = useMemo(() => {
    const raw = (rifa as any)?.total_tickets ?? (rifa as any)?.totalTickets ?? 0
    const n = Number(raw)
    return Number.isFinite(n) && n > 0 ? n : 0
  }, [rifa])

  const sorteioLabel = useMemo(() => {
    const raw = (rifa as any)?.data_sorteio ?? (rifa as any)?.dataSorteio ?? null
    if (!raw) return null
    const d = new Date(raw)
    if (isNaN(d.getTime())) return null
    return d.toLocaleDateString("pt-BR")
  }, [rifa])

  const prizeImages: string[] = useMemo(() => {
    const imgs = Array.isArray((rifa as any)?.prize_images ?? (rifa as any)?.prizeImages)
      ? ((rifa as any)?.prize_images ?? (rifa as any)?.prizeImages).filter(Boolean)
      : []
    if (imgs.length > 0) return imgs as string[]
    if ((rifa as any)?.prize_image_url) return [String((rifa as any).prize_image_url)]
    if ((rifa as any)?.imageUrl) return [String((rifa as any).imageUrl)]
    return []
  }, [rifa])

  const hasMultipleImages = prizeImages.length > 1
  const displayImages = showAllImages ? prizeImages : prizeImages.slice(0, 1)

  return (
    <Card className="flex flex-col overflow-hidden">
      <CardHeader className="p-0">
        <div className="relative w-full h-40 bg-muted">
          <Image
            src={rifa.imageUrl || "/placeholder.svg?height=200&width=300&query=rifa-banner"}
            alt={rifa.titulo}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, (max-width:1200px) 50vw, 33vw"
            priority={false}
          />
        </div>
      </CardHeader>
      <CardContent className="flex-1 space-y-2 pt-4">
        <CardTitle className="text-lg font-bold text-primary glow-text group-hover:glow-text-bright line-clamp-2">
          {(rifa as any)?.titulo ?? "Rifa"}
        </CardTitle>
        {(rifa as any)?.descricao && (
          <p className="text-sm text-muted-foreground line-clamp-2">{(rifa as any).descricao}</p>
        )}
        <div className="flex items-center justify-between text-sm">
          <span className="inline-flex items-center gap-1 text-foreground">
            <Tag className="h-4 w-4 text-primary" />
            {"R$ "}
            {price.toFixed(2)}
            {" por número"}
          </span>
          <span className="inline-flex items-center gap-1 text-muted-foreground">
            <Ticket className="h-4 w-4" />
            {totalTickets} números
          </span>
        </div>
        {prizeImages.length > 0 ? (
          <div className="space-y-3">
            <div className="grid grid-cols-1 gap-2">
              {displayImages.map((img, index) => (
                <div key={index} className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img || "/placeholder.svg?height=192&width=320&query=prize%20image%20placeholder"}
                    alt={`${(rifa as any)?.premio ?? "Prêmio"} - Imagem ${index + 1}`}
                    className="w-full h-48 object-cover rounded-lg border border-primary/20"
                  />
                  {index === 0 && hasMultipleImages && !showAllImages && (
                    <div className="absolute top-2 right-2 bg-black/70 text-white px-2 py-1 rounded text-xs">
                      +{prizeImages.length - 1} foto{prizeImages.length - 1 !== 1 ? "s" : ""}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {hasMultipleImages && (
              <Button variant="outline" size="sm" onClick={() => setShowAllImages((v) => !v)} className="w-full">
                {showAllImages ? (
                  <>
                    <EyeOff className="h-4 w-4 mr-2" />
                    Mostrar menos
                  </>
                ) : (
                  <>
                    <Eye className="h-4 w-4 mr-2" />
                    Ver todas as {prizeImages.length} imagens
                  </>
                )}
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/blank-ticket.png"
                alt="Rifa sem imagem"
                className="w-full h-48 object-cover rounded-lg border border-primary/20"
              />
            </div>
          </div>
        )}

        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Trophy className="h-4 w-4 text-warning" />
            <span className="font-semibold text-warning">{(rifa as any)?.premio ?? "Prêmio principal"}</span>
          </div>

          {sorteioLabel && (
            <div className="flex items-center gap-2 text-sm">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">Sorteio: {sorteioLabel}</span>
            </div>
          )}

          {((rifa as any)?.prize_quantity ?? (rifa as any)?.prizeQuantity) > 1 && (
            <div className="neon-card p-2 border-warning/30">
              <p className="text-xs text-warning text-center">
                🏆 {((rifa as any)?.prize_quantity ?? (rifa as any)?.prizeQuantity) as number} prêmios disponíveis!
              </p>
            </div>
          )}
        </div>
      </CardContent>
      <CardFooter className="flex gap-2">
        <Link href={`/numeros?rifaId=${encodeURIComponent(String((rifa as any)?.id ?? ""))}`} className="w-full">
          <Button className="w-full neon-button group-hover:neon-button-bright">🎯 Participar da Rifa</Button>
        </Link>
      </CardFooter>
    </Card>
  )
}

export { RifaCard }
