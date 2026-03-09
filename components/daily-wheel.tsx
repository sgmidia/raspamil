"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/hooks/use-auth"
import { getWheelPrizes, spinDailyWheelLocal, obterUsuarioPorId } from "@/lib/data"
import type { WheelPrize } from "@/lib/types"
import { WheelRenderer } from "./wheel-renderer"
import { Gift, RotateCw } from "lucide-react"

export default function DailyWheel() {
  const { user, refreshUser } = useAuth()
  const { toast } = useToast()
  const [prizes, setPrizes] = React.useState<WheelPrize[]>([])
  const [rotation, setRotation] = React.useState(0)
  const [isSpinning, setIsSpinning] = React.useState(false)
  const [lastResult, setLastResult] = React.useState<string | null>(null)
  const [spinsOverride, setSpinsOverride] = React.useState<number | null>(null)

  React.useEffect(() => {
    // carrega prêmios e garante dados do usuário atualizados
    setPrizes(getWheelPrizes())
    refreshUser?.()
  }, [refreshUser])

  React.useEffect(() => {
    syncSpins()
  }, [user?.id])

  React.useEffect(() => {
    function onFocus() {
      syncSpins()
    }
    window.addEventListener("focus", onFocus)
    return () => window.removeEventListener("focus", onFocus)
  }, [])

  const spinsAvailable = spinsOverride ?? user?.wheel_spins_available ?? 0

  function angleForIndex(index: number, count: number) {
    const slice = 360 / count
    // mid de cada fatia (0 é topo)
    const mid = index * slice + slice / 2
    // queremos que o mid pare no topo (0deg). Considerando rotação CSS (clockwise)
    const toTop = 360 - mid
    return toTop
  }

  function syncSpins() {
    if (user?.id) {
      const fresh = obterUsuarioPorId(user.id)
      if (fresh) {
        setSpinsOverride(fresh.wheel_spins_available ?? 0)
      }
    }
  }

  async function handleSpin() {
    if (!user) {
      toast({ title: "Faça login", description: "Entre para usar a roleta.", variant: "warning" })
      return
    }
    if (isSpinning) return

    const freshUser = user?.id ? obterUsuarioPorId(user.id) : null
    const availableNow = freshUser?.wheel_spins_available ?? spinsAvailable
    if ((availableNow ?? 0) <= 0) {
      toast({ title: "Sem giros", description: "Deposite R$ 20 para ganhar 1 giro.", variant: "default" })
      setIsSpinning(false)
      // garante atualização visual
      syncSpins()
      return
    }

    try {
      setIsSpinning(true)
      // sorteio com lógica centralizada (atualiza saldo e giros)
      const result = spinDailyWheelLocal(freshUser?.id || user.id)
      setSpinsOverride(result.newSpinsAvailable)
      const idx = prizes.findIndex((p) => p.id === result.prize.id)
      // fallback se id não encontrado
      const index = idx >= 0 ? idx : 0

      // 3 voltas completas + alinhamento no segmento
      const base = 3 * 360
      const target = base + angleForIndex(index, prizes.length)

      // aplica rotação
      const current = rotation % 360
      const delta = target + (360 - current) // continua no sentido horário
      setRotation((prev) => prev + delta)

      // aguarda animação
      setTimeout(() => {
        const prizeAmount = result.prize.amount ?? 0
        setLastResult(result.prize.label || `R$ ${prizeAmount.toFixed(2)}`)
        toast({
          title: "Resultado",
          description:
            prizeAmount > 0
              ? `Você ganhou ${result.prize.label || `R$ ${prizeAmount.toFixed(2)}`}`
              : `${result.prize.label || "Sem prêmio"}`,
        })
        refreshUser?.()
        setIsSpinning(false)
        syncSpins()
      }, 2700)
    } catch (e: any) {
      console.error(e)
      toast({
        title: "Não foi possível girar",
        description: e?.message || "Tente novamente.",
        variant: "destructive",
      })
      setIsSpinning(false)
    }
  }

  return (
    <Card className="max-w-3xl mx-auto">
      <CardHeader className="flex flex-col items-center gap-2">
        <CardTitle className="text-center text-xl sm:text-2xl flex items-center gap-2">
          <Gift className="h-5 w-5" /> Roleta Diária
        </CardTitle>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span>{`Giros disponíveis: ${spinsAvailable}`}</span>
          {user?.wheel_week_deposit_total != null ? (
            <span>{` • Semana: R$${(user.wheel_week_deposit_total ?? 0).toFixed(2)}`}</span>
          ) : null}
          <Button variant="ghost" size="sm" onClick={syncSpins} className="h-7 px-2">
            <RotateCw className="h-3.5 w-3.5 mr-1" />
            <span>Sincronizar</span>
          </Button>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-6">
        <WheelRenderer prizes={prizes} size={360} rotation={rotation} />
        <Button onClick={handleSpin} disabled={isSpinning || spinsAvailable <= 0} className="min-w-[180px]">
          <RotateCw className="h-4 w-4 mr-2" />
          {isSpinning ? "Girando..." : spinsAvailable > 0 ? "Girar" : "Sem giros"}
        </Button>
        {lastResult ? <div className="text-sm text-muted-foreground">{`Último resultado: ${lastResult}`}</div> : null}
      </CardContent>
    </Card>
  )
}
