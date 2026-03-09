"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Eye, Trophy, Gift, Hand, Sparkles } from "lucide-react"
import type { Prize, PrizeWon, Raspadinha, User, UserRaspadinha } from "@/lib/types"
import { getUserByIdLocal, shouldWinBySequence, getScratchWinsGlobalEnabled } from "@/lib/data"

type Props = {
  userScratchcard: UserRaspadinha
  scratchcardConfig: Raspadinha
  onScratchComplete: (scratchedCard: UserRaspadinha) => void
}

type Cell =
  | { kind: "try-again"; label: string }
  | { kind: "bonus2"; label: string }
  | { kind: "product"; prize: Prize; imageUrl: string; title: string }

const clamp01 = (n: number) => Math.max(0, Math.min(1, n))
const BRL = (n: number) => `R$ ${n.toFixed(2)}`
const FALLBACK_PRODUCT_IMAGE = "/generic-prize-drawing.png"
const BONUS_2_PRIZE: Prize = { id: "bonus-2-reais", description: "Bônus de R$ 2,00", amount: 2, chance: 0 }

export default function RaspadinhaInterativa({ userScratchcard, scratchcardConfig, onScratchComplete }: Props) {
  const [scratchedPercent, setScratchedPercent] = useState(0)
  const [isRevealed, setIsRevealed] = useState(false)
  const [isCompleted, setIsCompleted] = useState(false)

  const [grid, setGrid] = useState<Cell[]>([])
  const [winners, setWinners] = useState<Prize[]>([])
  const [totalPrize, setTotalPrize] = useState(0)

  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const boardRef = useRef<HTMLDivElement | null>(null)

  const user: User | undefined = useMemo(() => getUserByIdLocal(userScratchcard.user_id), [userScratchcard.user_id])
  const winsGloballyEnabled = useMemo(() => getScratchWinsGlobalEnabled(), [])
  const winsAllowedForUser = useMemo(
    () => winsGloballyEnabled || !!user?.allow_scratch_wins,
    [winsGloballyEnabled, user?.allow_scratch_wins],
  )

  function effectiveChance(p: Prize, u?: User, allowed = true) {
    if (!allowed) return 0
    const base = clamp01(p.chance || 0)
    let depositBonus = 0
    if (p.gatingMode === "deposit-chance" && p.depositUnit && p.perUnitChancePercent != null && u) {
      const units = Math.floor((u.total_deposits || 0) / Math.max(1, p.depositUnit))
      depositBonus = clamp01((units * (p.perUnitChancePercent || 0)) / 100)
    }
    const userBonus = clamp01(u?.scratch_win_chance_bonus || 0)
    return clamp01(base + depositBonus + userBonus)
  }

  function shuffle<T>(arr: T[]): T[] {
    const a = [...arr]
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[a[i], a[j]] = [a[j], a[i]]
    }
    return a
  }

  const generateGrid = () => {
    const prizes = scratchcardConfig.prizes || []

    // Separar prêmios
    const productPrizes = prizes.filter((p) => (p.amount || 0) <= 0)
    const monetaryPrizes = prizes.filter((p) => (p.amount || 0) > 0)

    // Chances efetivas para “ganhar” (apenas se permitido)
    const productChances = productPrizes.map((p) => ({
      prize: p,
      chance: effectiveChance(p, user, winsAllowedForUser),
    }))
    const bonusChance = clamp01(monetaryPrizes.reduce((s, p) => s + effectiveChance(p, user, winsAllowedForUser), 0))

    // Verificador de sequência: vitória garantida naquele produto se elegível
    let forceWinProduct: Prize | null = null
    if (winsAllowedForUser) {
      const seqEligible = productPrizes
        .filter(
          (p) =>
            p.gatingMode === "sequence" && p.sequenceUnitAmount && p.sequenceCycle && p.sequenceWins != null && user,
        )
        .filter((p) =>
          shouldWinBySequence(
            userScratchcard.user_id,
            p.id,
            user?.total_deposits || 0,
            p.sequenceUnitAmount!,
            p.sequenceCycle!,
            p.sequenceWins!,
          ),
        )
        .sort((a, b) => (b.amount || 0) - (a.amount || 0))
      if (seqEligible.length > 0) forceWinProduct = seqEligible[0]
    }

    // 1) Layout base padronizado para TODAS as raspadinhas:
    //    - 1 produto (escolha visual)
    //    - 2 bônus R$2
    //    - 6 "tente novamente"
    const pickProductVisual = () => {
      // Preferir produto com maior chance visualmente, senão qualquer um
      const byChance = [...productChances].sort((a, b) => b.chance - a.chance)
      return (byChance[0]?.prize as Prize) || productPrizes[0] || null
    }
    const visualProduct = pickProductVisual()

    const indices = shuffle([...Array(9).keys()])
    const productIndex = indices[0]
    const bonusIndex1 = indices[1]
    const bonusIndex2 = indices[2]

    const baseSlots: Cell[] = new Array(9).fill({ kind: "try-again", label: "Tente novamente" })
    if (visualProduct) {
      baseSlots[productIndex] = {
        kind: "product",
        prize: visualProduct,
        imageUrl: visualProduct.imageUrl || FALLBACK_PRODUCT_IMAGE,
        title: visualProduct.description || "Prêmio",
      }
    }
    baseSlots[bonusIndex1] = { kind: "bonus2", label: "Bônus de R$ 2,00" }
    baseSlots[bonusIndex2] = { kind: "bonus2", label: "Bônus de R$ 2,00" }

    // 2) Decidir se haverá vitória (3 iguais) conforme probabilidades do Admin
    //    Regra: se "forceWinProduct" (sequência) -> 3 do produto
    //           senão, rolagens independentes: algum produto passa (random < chance) OU bônus passa (random < bonusChance)
    //           Em caso de múltiplos, prioriza produto com maior chance.
    let winningTarget: { type: "product"; prize: Prize } | { type: "bonus" } | null = null

    if (winsAllowedForUser) {
      if (forceWinProduct) {
        winningTarget = { type: "product", prize: forceWinProduct }
      } else {
        const productPass = productChances
          .filter((pc) => pc.chance > 0)
          .filter(() => true)
          .map((pc) => ({ ...pc, pass: Math.random() < pc.chance }))
          .filter((pc) => pc.pass)

        const bonusPass = Math.random() < bonusChance

        if (productPass.length > 0) {
          // escolher o produto com maior chance (mais “merecido”)
          productPass.sort((a, b) => b.chance - a.chance)
          winningTarget = { type: "product", prize: productPass[0].prize }
        } else if (bonusPass) {
          winningTarget = { type: "bonus" }
        }
      }
    }

    // 3) Se houver vitória, promover casas do layout base para fechar trio do símbolo
    const slots = [...baseSlots]
    const remainingTryAgain = slots
      .map((c, i) => ({ c, i }))
      .filter((x) => x.c.kind === "try-again")
      .map((x) => x.i)

    if (winningTarget) {
      if (winningTarget.type === "product") {
        // Precisamos de 3 produtos: já temos 1 (visual) — promover +2
        const need = 2
        const toPromote = shuffle(remainingTryAgain).slice(0, need)
        toPromote.forEach((idx) => {
          slots[idx] = {
            kind: "product",
            prize: winningTarget!.prize,
            imageUrl: winningTarget!.prize.imageUrl || FALLBACK_PRODUCT_IMAGE,
            title: winningTarget!.prize.description || "Prêmio",
          }
        })
      } else if (winningTarget.type === "bonus") {
        // Precisamos de 3 bônus: já temos 2 — promover +1
        const need = 1
        const toPromote = shuffle(remainingTryAgain).slice(0, need)
        toPromote.forEach((idx) => {
          slots[idx] = { kind: "bonus2", label: "Bônus de R$ 2,00" }
        })
      }
    }

    // 4) Calcular vencedores (somente quando houver 3 iguais e ganhos permitidos)
    const productCounts = new Map<string, { prize: Prize; count: number }>()
    let bonusCount = 0
    for (const c of slots) {
      if (c.kind === "product") {
        const id = c.prize.id
        const cur = productCounts.get(id) || { prize: c.prize, count: 0 }
        cur.count++
        productCounts.set(id, cur)
      } else if (c.kind === "bonus2") {
        bonusCount++
      }
    }

    const winnersList: Prize[] = []
    if (winsAllowedForUser) {
      if (bonusCount >= 3) winnersList.push(BONUS_2_PRIZE)
      productCounts.forEach(({ prize, count }) => {
        if (count >= 3) winnersList.push(prize)
      })
    }

    const total = winnersList.reduce((sum, p) => sum + Math.max(0, p.amount || 0), 0)
    setGrid(slots)
    setWinners(winnersList)
    setTotalPrize(total)
  }

  // Inicializa grid e cobertura
  useEffect(() => {
    generateGrid()
    setScratchedPercent(0)
    setIsRevealed(false)
    setIsCompleted(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    scratchcardConfig?.id,
    user?.total_deposits,
    winsGloballyEnabled,
    user?.allow_scratch_wins,
    user?.scratch_win_chance_bonus,
  ])

  // Desenha cobertura 100% opaca
  const drawCover = () => {
    const canvas = canvasRef.current
    const board = boardRef.current
    if (!canvas || !board) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    const dpr = Math.max(1, Math.floor(window.devicePixelRatio || 1))
    const rect = board.getBoundingClientRect()
    const width = Math.max(200, Math.floor(rect.width))
    const height = Math.max(180, Math.floor(rect.height))

    canvas.width = width * dpr
    canvas.height = height * dpr
    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`

    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.scale(dpr, dpr)

    const grad = ctx.createLinearGradient(0, 0, width, height)
    grad.addColorStop(0, "#1f2937")
    grad.addColorStop(0.5, "#111827")
    grad.addColorStop(1, "#0b0f19")
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, width, height)

    ctx.strokeStyle = "rgba(255,255,255,0.22)"
    ctx.lineWidth = 10
    for (let i = -height; i < width * 2; i += 28) {
      ctx.beginPath()
      ctx.moveTo(i, 0)
      ctx.lineTo(i - height, height)
      ctx.stroke()
    }

    ctx.fillStyle = "rgba(255,255,255,0.9)"
    ctx.font = "700 16px system-ui, -apple-system, Segoe UI, Inter, Roboto, sans-serif"
    ctx.textAlign = "center"
    ctx.fillText("Raspe para revelar", width / 2, height / 2)
  }

  useEffect(() => {
    if (!isRevealed) {
      drawCover()
      const ro = new ResizeObserver(() => !isRevealed && drawCover())
      if (boardRef.current) ro.observe(boardRef.current)
      return () => {
        try {
          ro.disconnect()
        } catch {}
      }
    }
  }, [isRevealed])

  // Lógica de raspar
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || isRevealed) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    let down = false
    let lastCheck = 0

    const getPos = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      return { x: e.clientX - rect.left, y: e.clientY - rect.top }
    }
    const scratchAt = (x: number, y: number) => {
      ctx.globalCompositeOperation = "destination-out"
      ctx.beginPath()
      ctx.arc(x, y, 24, 0, Math.PI * 2)
      ctx.fill()
      ctx.globalCompositeOperation = "source-over"
    }
    const estimate = () => {
      try {
        const w = canvas.width
        const h = canvas.height
        const step = 8
        const data = ctx.getImageData(0, 0, w, h).data
        let total = 0
        let cleared = 0
        for (let y = 0; y < h; y += step) {
          for (let x = 0; x < w; x += step) {
            const a = data[(y * w + x) * 4 + 3]
            total++
            if (a === 0) cleared++
          }
        }
        const pct = (cleared / total) * 100
        setScratchedPercent(pct)
        if (pct >= 48) setIsRevealed(true)
      } catch {
        // ignore
      }
    }

    const onDown = (e: PointerEvent) => {
      down = true
      canvas.setPointerCapture(e.pointerId)
      const { x, y } = getPos(e)
      scratchAt(x, y)
    }
    const onMove = (e: PointerEvent) => {
      if (!down) return
      const { x, y } = getPos(e)
      scratchAt(x, y)
      const now = performance.now()
      if (now - lastCheck > 100) {
        lastCheck = now
        ;(window as any).requestIdleCallback ? (window as any).requestIdleCallback(estimate) : setTimeout(estimate, 0)
      }
    }
    const onUp = () => {
      down = false
      estimate()
    }

    canvas.addEventListener("pointerdown", onDown)
    canvas.addEventListener("pointermove", onMove)
    canvas.addEventListener("pointerup", onUp)
    canvas.addEventListener("pointercancel", onUp)
    return () => {
      canvas.removeEventListener("pointerdown", onDown)
      canvas.removeEventListener("pointermove", onMove)
      canvas.removeEventListener("pointerup", onUp)
      canvas.removeEventListener("pointercancel", onUp)
    }
  }, [isRevealed])

  const handleRevealAll = () => {
    setIsRevealed(true)
    setScratchedPercent(100)
    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (canvas && ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
    }
  }

  const handleComplete = () => {
    const prizesWon: PrizeWon[] = winners.map((p) => ({
      description: p.description || "Prêmio",
      amount: Math.max(0, p.amount || 0),
    }))
    const completed: UserRaspadinha = {
      ...userScratchcard,
      raspada: true,
      raspada_em: new Date().toISOString(),
      prizes_won: prizesWon,
      total_premio_ganho: totalPrize,
      updated_at: new Date().toISOString(),
    }
    setIsCompleted(true)
    onScratchComplete(completed)
  }

  const summaryText = useMemo(() => {
    if (!isRevealed) return "Raspe para descobrir o resultado"
    if (winners.length === 0) return "Não foi dessa vez. Tente novamente!"
    if (totalPrize > 0) return `Parabéns! Você ganhou ${BRL(totalPrize)}`
    return `Você ganhou: ${winners.map((p) => p.description).join(", ")}`
  }, [isRevealed, winners, totalPrize])

  return (
    <div className="w-full flex justify-center">
      <div className="w-full max-w-sm md:max-w-md">
        {/* Header interno (sem X para não duplicar) */}
        <div className="flex items-center justify-between px-3 pt-3 pb-2">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-xs">{scratchcardConfig?.tipo || "Raspadinha"}</span>
          </div>
          {!isRevealed && (
            <Button variant="ghost" size="sm" onClick={handleRevealAll} className="gap-1.5 h-8 px-2 text-xs">
              <Eye className="h-3.5 w-3.5" />
              Revelar tudo
            </Button>
          )}
        </div>

        <div className="px-3 pb-3">
          <Card className="overflow-hidden">
            <CardContent className="p-3">
              {/* Resumo */}
              <div className="text-center mb-3">
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-black/20 text-white text-xs sm:text-sm">
                  {isRevealed ? <Trophy className="h-4 w-4 text-yellow-300" /> : <Hand className="h-4 w-4" />}
                  <span>{summaryText}</span>
                </div>
                {!isRevealed && (
                  <div className="mt-1 text-[11px] text-muted-foreground">{`Progresso: ${Math.floor(scratchedPercent)}%`}</div>
                )}
              </div>

              {/* Tabuleiro 3x3 */}
              <div ref={boardRef} className="relative z-0">
                <div className="grid grid-cols-3 gap-2 p-2 rounded-xl bg-neutral-900 border border-white/10">
                  {grid.map((cell, idx) => (
                    <div
                      key={idx}
                      className="aspect-square rounded-lg bg-neutral-800 border border-white/10 flex items-center justify-center overflow-hidden"
                    >
                      {cell.kind === "try-again" && (
                        <div className="text-center text-[11px] sm:text-xs text-white/90 px-1 leading-tight">
                          Tente novamente
                          <br />
                          você não ganhou
                        </div>
                      )}
                      {cell.kind === "bonus2" && (
                        <div className="text-center">
                          <div className="inline-flex items-center justify-center rounded-md bg-green-600 text-white px-2 py-1 text-[11px] sm:text-xs font-semibold shadow">
                            Bônus {BRL(2)}
                          </div>
                        </div>
                      )}
                      {cell.kind === "product" && (
                        <img
                          src={cell.imageUrl || FALLBACK_PRODUCT_IMAGE}
                          alt={cell.title || "Prêmio"}
                          className="max-h-[70%] max-w-[80%] object-contain pointer-events-none select-none"
                        />
                      )}
                    </div>
                  ))}
                </div>

                {/* Capa opaca apenas sobre o tabuleiro */}
                {!isRevealed && (
                  <div
                    className="absolute inset-0 z-20 rounded-xl overflow-hidden pointer-events-auto"
                    style={{ touchAction: "none" }}
                  >
                    <canvas ref={canvasRef} className="block w-full h-full" aria-label="Área para raspar" />
                  </div>
                )}
              </div>

              <div className="mt-3 flex items-center justify-center">
                <Button
                  onClick={handleComplete}
                  disabled={!isRevealed || isCompleted}
                  className={`h-9 px-4 text-sm ${
                    isRevealed && winners.length > 0
                      ? "bg-green-600 hover:bg-green-700"
                      : "bg-blue-600 hover:bg-blue-700"
                  }`}
                >
                  <Gift className="h-4 w-4 mr-2" />
                  {isRevealed ? (winners.length > 0 ? "Receber Prêmio" : "Concluir") : "Concluir"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
