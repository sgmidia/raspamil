"use client"

import type React from "react"
import { useMemo, useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { Loader2, Info } from "@/lib/icons"
import { useAuth } from "@/hooks/use-auth"
import { updateUserBalanceLocal, calculateDepositBonus } from "@/lib/data"
import { Progress } from "@/components/ui/progress"
import Link from "next/link"

interface DepositModalProps {
  isOpen: boolean
  onClose: () => void
}

export function DepositModal({ isOpen, onClose }: DepositModalProps) {
  const [amount, setAmount] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const { user, refreshUser } = useAuth()
  const { toast } = useToast()

  const weeklyTotal = user?.wheel_week_deposit_total || 0
  const unit = 20
  const progressValue = Math.min(100, ((weeklyTotal % unit) / unit) * 100)
  const remaining = useMemo(() => {
    const mod = weeklyTotal % unit
    return mod === 0 ? unit : unit - mod
  }, [weeklyTotal])

  const handleDeposit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) {
      toast({
        title: "Erro",
        description: "Você precisa estar logado para fazer um depósito.",
        variant: "destructive",
      })
      return
    }

    const depositAmount = Number.parseFloat(amount)
    if (isNaN(depositAmount) || depositAmount <= 0) {
      toast({
        title: "Valor Inválido",
        description: "Por favor, insira um valor de depósito válido.",
        variant: "warning",
      })
      return
    }

    setIsLoading(true)
    try {
      await new Promise((resolve) => setTimeout(resolve, 800))

      updateUserBalanceLocal(user.id, depositAmount, `Depósito via PIX de R$${depositAmount.toFixed(2)}`)

      const promotionBonus = calculateDepositBonus(depositAmount, user.id)

      await refreshUser?.()
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("rifa:data-changed", { detail: { type: "deposit" } }))
      }

      let successMessage = "Seu saldo foi atualizado. Promo: a cada R$20 semanais você ganha 1 giro na Roleta Diária."

      if (promotionBonus.bonusAmount > 0) {
        const bonusType = promotionBonus.appliedPromotion?.isFirstDeposit ? "primeiro depósito" : "promocional"
        successMessage = `Depósito realizado! Você recebeu R$ ${promotionBonus.bonusAmount.toFixed(2)} de bônus ${bonusType}. Promo: a cada R$20 semanais você ganha 1 giro na Roleta Diária.`
      }

      toast({
        title: "Depósito Realizado!",
        description: successMessage,
        variant: "success",
      })
      onClose()
      setAmount("")
    } catch (error) {
      console.error("Erro ao processar depósito:", error)
      toast({
        title: "Erro no Depósito",
        description: "Não foi possível processar seu depósito. Tente novamente.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader className="space-y-2">
          <DialogTitle>Depositar Fundos</DialogTitle>
          <DialogDescription asChild>
            <div className="space-y-3">
              <p className="text-sm">
                Promo: a cada R$20 acumulados na semana, você ganha 1 giro na{" "}
                <Link href="/roleta" className="underline">
                  Roleta Diária
                </Link>
                . Giros expiram na virada da semana (segunda 00:00).
              </p>
              <div className="text-xs sm:text-sm text-muted-foreground flex items-center gap-2">
                <Info className="h-4 w-4" />
                {`Progresso semanal: R$${(weeklyTotal % unit).toFixed(2)} / R$${unit.toFixed(2)} • Faltam R$${remaining.toFixed(2)}`}
              </div>
              <Progress value={progressValue} className="h-2" />
              <div className="text-xs text-muted-foreground">{`Giros disponíveis: ${user?.wheel_spins_available ?? 0}`}</div>
            </div>
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleDeposit} className="grid gap-4 py-2">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="amount" className="text-right">
              Valor (R$)
            </Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              min="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="col-span-3"
              placeholder="Ex: 50.00"
              required
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Depositando...
                </>
              ) : (
                "Confirmar Depósito"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
