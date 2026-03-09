"use client"

import type React from "react"
import { useMemo, useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/hooks/use-auth"
import { updateUserBalanceLocal, calculateDepositBonus, addPendingPixLocal, removePendingPixLocal } from "@/lib/data"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"

interface PixData {
  id: string
  qr_code: string
  qr_code_base64: string
  status: string
  value: number
  transaction?: {
    end_to_end_id?: string
    payer_name?: string
    payer_national_registration?: string
  }
  end_to_end_id?: string
  payer_name?: string
  payer_national_registration?: string
}

export function DepositForm() {
  const [amount, setAmount] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [pixData, setPixData] = useState<PixData | null>(null)
  const [isCheckingPayment, setIsCheckingPayment] = useState(false)
  const [checkCount, setCheckCount] = useState(0)
  const { user, refreshUser } = useAuth()
  const { toast } = useToast()

  const weeklyTotal = user?.wheel_week_deposit_total || 0
  const unit = 20
  const progressValue = Math.min(100, ((weeklyTotal % unit) / unit) * 100)
  const remaining = useMemo(() => {
    const mod = weeklyTotal % unit
    return mod === 0 ? unit : unit - mod
  }, [weeklyTotal])

  const depositAmount = Number.parseFloat(amount)
  const isValidAmount = !isNaN(depositAmount) && depositAmount >= 0.5 && depositAmount <= 150
  const amountError = amount && !isValidAmount ? "Valor deve estar entre R$ 0,50 e R$ 150,00" : ""

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null

    if (pixData && pixData.status === "created") {
      setIsCheckingPayment(true)
      setCheckCount(0)
      console.log(`[v0] 🔍 Iniciando verificação PIX: ${pixData.id}`)
      console.log(`[v0] 👤 Usuário: ${user?.username} (ID: ${user?.id})`)
      console.log(`[v0] 💰 Valor: R$ ${(pixData.value / 100).toFixed(2)}`)

      const checkPaymentStatus = async () => {
        try {
          console.log(`[v0] 📡 Verificando status PIX: ${pixData.id}`)
          const response = await fetch(`/api/pix/status/${pixData.id}?userId=${user?.id}&t=${Date.now()}`)

          console.log(`[v0] 📊 Status da resposta: ${response.status}`)

          if (response.ok) {
            const data = await response.json()
            console.log("[v0] 📋 Resposta completa da API:", JSON.stringify(data, null, 2))
            console.log(`[v0] - Status: ${data.status}`)
            console.log(`[v0] - isPaid: ${data.isPaid}`)
            console.log(`[v0] - end_to_end_id: ${data.end_to_end_id}`)
            console.log(`[v0] - payer_name: ${data.payer_name}`)

            const isPaymentConfirmed =
              data.status === "paid" ||
              data.isPaid === true ||
              data.end_to_end_id ||
              data.payer_name ||
              (data.transaction && (data.transaction.end_to_end_id || data.transaction.payer_name))

            console.log(`[v0] 🔍 Pagamento confirmado? ${isPaymentConfirmed}`)

            if (isPaymentConfirmed) {
              console.log("[v0] ✅ PAGAMENTO CONFIRMADO! Processando...")

              setIsCheckingPayment(false)
              setPixData((prev) => (prev ? { ...prev, status: "paid" } : null))

              const payerName = data.payer_name || data.transaction?.payer_name || "Usuário"
              const paymentValue = pixData.value / 100

              console.log(`[v0] 💳 Creditando saldo: R$ ${paymentValue.toFixed(2)} para ${payerName}`)

              const success = updateUserBalanceLocal(
                user!.id,
                paymentValue,
                `Depósito PIX - ${payerName} - R$ ${paymentValue.toFixed(2)}`,
              )

              console.log(`[v0] 💰 Saldo creditado com sucesso: ${success}`)

              if (success) {
                removePendingPixLocal(pixData.id)
                console.log(`[v0] 🗑️ PIX removido da lista de pendentes: ${pixData.id}`)

                const promotionBonus = calculateDepositBonus(paymentValue, user!.id)
                console.log(`[v0] 🎁 Bônus promocional: R$ ${promotionBonus.bonusAmount.toFixed(2)}`)

                await refreshUser?.()
                console.log(`[v0] 🔄 Dados do usuário atualizados`)

                let message = `PAGAMENTO CONFIRMADO! R$ ${paymentValue.toFixed(2)} creditado.`
                if (promotionBonus.bonusAmount > 0) {
                  message = `PAGAMENTO CONFIRMADO! R$ ${paymentValue.toFixed(2)} + R$ ${promotionBonus.bonusAmount.toFixed(2)} de bônus.`
                }

                toast({
                  title: "💰 PAGAMENTO CONFIRMADO!",
                  description: message,
                  variant: "success",
                })
              }

              if (interval) clearInterval(interval)
              return
            }

            console.log(`[v0] ⏳ PIX ainda aguardando pagamento...`)
            console.log(
              `[v0] - Verificando campos: {status: '${data.status}', isPaid: ${data.isPaid}, end_to_end_id: ${data.end_to_end_id}, payer_name: ${data.payer_name}}`,
            )
          } else {
            console.log(`[v0] ❌ Erro na resposta da API: ${response.status}`)
          }
        } catch (error) {
          console.error("[v0] ❌ Erro ao verificar status PIX:", error)
        }
      }

      const maxChecks = 40

      interval = setInterval(() => {
        setCheckCount((prev) => {
          const newCount = prev + 1
          console.log(`[v0] 🔄 Verificação ${newCount}/${maxChecks} - PIX: ${pixData.id}`)
          checkPaymentStatus()

          if (newCount >= maxChecks) {
            if (interval) clearInterval(interval)
            setIsCheckingPayment(false)
            console.log("[v0] ⏰ Timeout após 2 minutos - parando verificações")
          }

          return newCount
        })
      }, 3000)

      // Primeira verificação imediata
      console.log("[v0] 🚀 Executando primeira verificação imediata")
      checkPaymentStatus()
    }

    return () => {
      if (interval) {
        clearInterval(interval)
        console.log("[v0] 🛑 Limpando interval de verificação PIX")
      }
      setIsCheckingPayment(false)
    }
  }, [pixData, user, refreshUser, toast])

  const handleDeposit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user || !isValidAmount) return

    setIsLoading(true)
    setPixData(null)

    try {
      const valueInCents = Math.round(depositAmount * 100)
      console.log(`[v0] 💰 Iniciando criação de PIX:`)
      console.log(`[v0] - Usuário: ${user.username} (ID: ${user.id})`)
      console.log(`[v0] - Valor: R$ ${depositAmount.toFixed(2)} (${valueInCents} centavos)`)

      const response = await fetch("/api/pix/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ value: valueInCents, userId: user.id }),
      })

      console.log(`[v0] 📡 Resposta da criação PIX: ${response.status}`)

      if (!response.ok) {
        const errorData = await response.json()
        console.log(`[v0] ❌ Erro na criação PIX:`, errorData)
        throw new Error(errorData.error || "Erro ao gerar PIX")
      }

      const data = await response.json()
      console.log("[v0] 📦 PIX criado com sucesso:")
      console.log(`[v0] - ID: ${data.transactionId}`)
      console.log(`[v0] - QR Code length: ${data.qrCode?.length || 0}`)
      console.log(`[v0] - QR Code Base64 length: ${data.qrCodeBase64?.length || 0}`)

      const pixInfo = {
        id: data.transactionId,
        qr_code: data.qrCode,
        qr_code_base64: data.qrCodeBase64,
        status: "created",
        value: valueInCents,
      }

      setPixData(pixInfo)

      console.log("[v0] 💾 Adicionando PIX à lista de pendentes")
      addPendingPixLocal({
        id: data.transactionId,
        userId: user.id,
        username: user.username,
        email: user.email,
        amount: depositAmount,
        valueInCents: valueInCents,
        qr_code: data.qrCode,
        qr_code_base64: data.qrCodeBase64,
        status: "created",
        created_at: new Date().toISOString(),
      })

      toast({
        title: "PIX Gerado!",
        description: "Escaneie o QR Code ou copie o código PIX.",
        variant: "success",
      })
    } catch (error) {
      console.error("[v0] ❌ Erro na criação do PIX:", error)
      toast({
        title: "Erro ao Gerar PIX",
        description: error instanceof Error ? error.message : "Tente novamente.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const copyPixCode = () => {
    if (pixData?.qr_code) {
      console.log(`[v0] 📋 Copiando código PIX: ${pixData.id}`)
      navigator.clipboard.writeText(pixData.qr_code)
      toast({
        title: "Código Copiado!",
        description: "Cole no seu app de pagamentos.",
        variant: "success",
      })
    }
  }

  const handleManualConfirm = async () => {
    if (!pixData || !user) return

    console.log(`[v0] 🔄 Confirmação manual iniciada - verificando se PIX foi realmente pago:`)
    console.log(`[v0] - PIX ID: ${pixData.id}`)
    console.log(`[v0] - Usuário: ${user.username} (ID: ${user.id})`)
    console.log(`[v0] - Valor: R$ ${(pixData.value / 100).toFixed(2)}`)

    try {
      const response = await fetch(`/api/pix/status/${pixData.id}?userId=${user.id}&t=${Date.now()}`)

      if (!response.ok) {
        console.log(`[v0] ❌ Erro ao verificar status do PIX: ${response.status}`)
        toast({
          title: "Erro na Verificação",
          description: "Não foi possível verificar o status do pagamento.",
          variant: "destructive",
        })
        return
      }

      const data = await response.json()
      console.log("[v0] 📋 Resposta da verificação manual:", JSON.stringify(data, null, 2))

      const isReallyPaid =
        (data.status === "paid" || data.isPaid === true) &&
        (data.end_to_end_id ||
          data.payer_name ||
          (data.transaction && (data.transaction.end_to_end_id || data.transaction.payer_name)))

      console.log(`[v0] 🔍 PIX realmente pago? ${isReallyPaid}`)
      console.log(`[v0] - Status: ${data.status}`)
      console.log(`[v0] - Pagador: ${data.payer_name || data.transaction?.payer_name || "N/A"}`)
      console.log(`[v0] - End-to-end ID: ${data.end_to_end_id || data.transaction?.end_to_end_id || "N/A"}`)

      if (!isReallyPaid) {
        console.log(`[v0] ❌ PIX ainda não foi pago - não é possível confirmar manualmente`)
        toast({
          title: "PIX Não Pago",
          description: "O PIX ainda não foi pago. Realize o pagamento primeiro.",
          variant: "destructive",
        })
        return
      }

      const paymentValue = pixData.value / 100
      const payerName = data.payer_name || data.transaction?.payer_name || "Usuário"

      console.log(`[v0] ✅ PIX confirmado! Creditando saldo para pagador: ${payerName}`)

      const success = updateUserBalanceLocal(
        user.id,
        paymentValue,
        `Depósito PIX - ${payerName} - R$ ${paymentValue.toFixed(2)}`,
      )

      console.log(`[v0] 💰 Resultado da confirmação manual: ${success}`)

      if (success) {
        setPixData((prev) =>
          prev
            ? {
                ...prev,
                status: "paid",
                payer_name: payerName,
                end_to_end_id: data.end_to_end_id || data.transaction?.end_to_end_id,
              }
            : null,
        )
        setIsCheckingPayment(false)

        removePendingPixLocal(pixData.id)
        console.log(`[v0] 🗑️ PIX removido da lista de pendentes (manual): ${pixData.id}`)

        const promotionBonus = calculateDepositBonus(paymentValue, user.id)
        console.log(`[v0] 🎁 Bônus promocional: R$ ${promotionBonus.bonusAmount.toFixed(2)}`)

        refreshUser?.()
        console.log(`[v0] 🔄 Dados do usuário atualizados (manual)`)

        let message = `R$ ${paymentValue.toFixed(2)} creditado. Pagador: ${payerName}`
        if (promotionBonus.bonusAmount > 0) {
          message = `R$ ${paymentValue.toFixed(2)} + R$ ${promotionBonus.bonusAmount.toFixed(2)} de bônus creditados. Pagador: ${payerName}`
        }

        toast({
          title: "💰 PAGAMENTO CONFIRMADO!",
          description: message,
          variant: "success",
        })
      }
    } catch (error) {
      console.error("[v0] ❌ Erro na confirmação manual:", error)
      toast({
        title: "Erro na Confirmação",
        description: "Erro ao verificar o pagamento. Tente novamente.",
        variant: "destructive",
      })
    }
  }

  if (pixData) {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardHeader className="text-center">
          <CardTitle>PIX Gerado</CardTitle>
          <Badge variant={pixData.status === "paid" ? "default" : "secondary"}>
            {pixData.status === "paid" ? "Pago" : "Aguardando Pagamento"}
          </Badge>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-green-500 mb-4">R$ {(pixData.value / 100).toFixed(2)}</div>

            {pixData.status === "created" && (
              <>
                <div className="flex justify-center mb-4">
                  <div className="p-4 bg-white rounded-lg">
                    <img
                      src={pixData.qr_code_base64 || "/placeholder.svg?height=200&width=200"}
                      alt="QR Code PIX"
                      className="w-48 h-48"
                    />
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  <Label>Código PIX (Copia e Cola)</Label>
                  <div className="flex gap-2">
                    <Input value={pixData.qr_code} readOnly className="text-xs" />
                    <Button onClick={copyPixCode} size="sm">
                      📋
                    </Button>
                  </div>
                </div>

                {isCheckingPayment && (
                  <div className="p-3 bg-blue-500/15 text-blue-300 rounded-md mb-4">
                    <div className="flex items-center justify-center gap-2">
                      <div className="animate-spin">⏳</div>
                      <span>Aguardando confirmação...</span>
                    </div>
                    <div className="text-xs mt-1">Verificação {checkCount} - A cada 3 segundos</div>
                  </div>
                )}

                <Button onClick={handleManualConfirm} className="w-full bg-green-600 hover:bg-green-700 mb-2">
                  ✅ Já fiz o pagamento - Confirmar
                </Button>
              </>
            )}

            {pixData.status === "paid" && (
              <div className="p-4 bg-green-500/20 border-2 border-green-500 text-green-300 rounded-md">
                <div className="font-bold">✅ PAGAMENTO CONFIRMADO!</div>
                <div className="text-sm">Saldo creditado com sucesso!</div>
                {pixData.payer_name && (
                  <div className="text-xs mt-2">
                    <div>Pagador: {pixData.payer_name}</div>
                    {pixData.end_to_end_id && <div>ID: {pixData.end_to_end_id}</div>}
                  </div>
                )}
              </div>
            )}

            <Button
              onClick={() => {
                setPixData(null)
                setAmount("")
              }}
              variant="outline"
              className="w-full"
            >
              Gerar Novo PIX
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="text-center">Depositar via PIX</CardTitle>
        <div className="text-sm text-muted-foreground text-center">
          A cada R$20 depositados na semana, você ganha 1 giro na Roleta Diária.
        </div>
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>
              Progresso: R${(weeklyTotal % unit).toFixed(2)} / R${unit.toFixed(2)}
            </span>
            <span>Faltam R${remaining.toFixed(2)}</span>
          </div>
          <Progress value={progressValue} className="h-2" />
          <div className="text-center text-sm text-muted-foreground">
            Giros disponíveis: {user?.wheel_spins_available ?? 0}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleDeposit} className="space-y-4">
          <div>
            <Label htmlFor="amount">Valor do Depósito (R$)</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              min="0.5"
              max="150"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Entre R$ 0,50 e R$ 150,00"
              required
              disabled={isLoading}
              className={amountError ? "border-red-500" : ""}
            />
            {amountError && <p className="text-sm text-red-500 mt-1">{amountError}</p>}
          </div>
          <Button type="submit" className="w-full" disabled={isLoading || !isValidAmount}>
            {isLoading ? <>⏳ Gerando PIX...</> : <>📱 Gerar PIX</>}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
