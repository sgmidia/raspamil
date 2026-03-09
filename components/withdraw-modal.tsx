"use client"

import type React from "react"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/components/ui/use-toast"
import { Loader2, DollarSign, CreditCard } from "lucide-react"
import { createWithdrawalRequest } from "@/lib/data"
import type { WithdrawalRequest } from "@/lib/types"

interface WithdrawModalProps {
  isOpen: boolean
  onClose: () => void
  userId: string
  userBalance: number
  onSuccess: () => void
}

export default function WithdrawModal({ isOpen, onClose, userId, userBalance, onSuccess }: WithdrawModalProps) {
  const [amount, setAmount] = useState("")
  const [pixKey, setPixKey] = useState("")
  const [pixKeyType, setPixKeyType] = useState<WithdrawalRequest["pix_key_type"]>("cpf")
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const withdrawAmount = Number.parseFloat(amount)

    if (!withdrawAmount || withdrawAmount <= 0) {
      toast({
        title: "⚠️ Valor Inválido",
        description: "Por favor, informe um valor válido para saque.",
        variant: "destructive",
      })
      return
    }

    if (withdrawAmount < 10) {
      toast({
        title: "⚠️ Valor Mínimo",
        description: "O valor mínimo para saque é R$ 10,00.",
        variant: "destructive",
      })
      return
    }

    if (withdrawAmount > userBalance) {
      toast({
        title: "⚠️ Saldo Insuficiente",
        description: "Você não possui saldo suficiente para este saque.",
        variant: "destructive",
      })
      return
    }

    if (!pixKey.trim()) {
      toast({
        title: "⚠️ CPF Obrigatório",
        description: "Por favor, informe seu CPF para realizar o saque.",
        variant: "destructive",
      })
      return
    }

    const cpfRegex = /^\d{3}\.\d{3}\.\d{3}-\d{2}$|^\d{11}$/
    if (!cpfRegex.test(pixKey.trim().replace(/\D/g, ""))) {
      toast({
        title: "⚠️ CPF Inválido",
        description: "Por favor, informe um CPF válido (000.000.000-00 ou 00000000000).",
        variant: "destructive",
      })
      return
    }

    setLoading(true)
    try {
      await createWithdrawalRequest(userId, withdrawAmount, pixKey.trim(), pixKeyType)

      toast({
        title: "✅ Saque Solicitado!",
        description: `Sua solicitação de saque de R$ ${withdrawAmount.toFixed(2)} foi enviada para análise.`,
        variant: "success",
      })

      setAmount("")
      setPixKey("")
      setPixKeyType("cpf")

      onSuccess()
      onClose()
    } catch (error) {
      toast({
        title: "❌ Erro",
        description: error instanceof Error ? error.message : "Erro ao solicitar saque",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const getPixKeyPlaceholder = () => {
    return "000.000.000-00"
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="neon-card max-w-md">
        <DialogHeader>
          <DialogTitle className="glow-text flex items-center gap-2">
            <DollarSign className="h-6 w-6" />💰 Solicitar Saque
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="neon-card p-4 border-primary/20">
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Saldo Disponível</p>
              <p className="text-2xl font-bold text-success glow-text">R$ {userBalance.toFixed(2)}</p>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">💵 Valor do Saque</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              min="10"
              max={userBalance}
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="neon-input"
            />
            <p className="text-xs text-muted-foreground">
              Valor mínimo: R$ 10,00 | Máximo: R$ {userBalance.toFixed(2)}
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="pixKey">
              <CreditCard className="h-4 w-4 inline mr-1" />
              CPF (Chave PIX Obrigatória)
            </Label>
            <Input
              id="pixKey"
              type="text"
              placeholder={getPixKeyPlaceholder()}
              value={pixKey}
              onChange={(e) => setPixKey(e.target.value)}
              className="neon-input"
            />
            <p className="text-xs text-muted-foreground">
              📄 Para realizar saques, é obrigatório informar seu CPF como chave PIX
            </p>
          </div>

          <div className="neon-card p-3 border-warning/30">
            <p className="text-xs text-warning">
              ⚠️ <strong>Importante:</strong> Verifique se seu CPF está correto. Saques são processados em até 24h úteis
              após aprovação.
            </p>
          </div>

          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1 bg-transparent"
              disabled={loading}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={loading} className="flex-1 neon-button">
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processando...
                </>
              ) : (
                <>
                  <DollarSign className="mr-2 h-4 w-4" />
                  Solicitar Saque
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
