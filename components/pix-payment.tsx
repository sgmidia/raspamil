"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Copy, QrCode } from "@/lib/icons"
import { useAuth } from "@/hooks/use-auth"

interface PixPaymentProps {
  value: number
  onPaymentCreated?: (pixData: any) => void
  onPaymentConfirmed?: (data: any) => void
}

export function PixPayment({ value, onPaymentCreated, onPaymentConfirmed }: PixPaymentProps) {
  const [loading, setLoading] = useState(false)
  const [pixData, setPixData] = useState<any>(null)
  const [paymentConfirmed, setPaymentConfirmed] = useState(false)
  const [autoRefresh, setAutoRefresh] = useState(false)
  const [lastChecked, setLastChecked] = useState<string>("")
  const [checkCount, setCheckCount] = useState(0)
  const { user } = useAuth()

  useEffect(() => {
    if (!autoRefresh || !pixData) return

    console.log(`🔄 Iniciando monitoramento automático para PIX: ${pixData.transactionId}`)

    const interval = setInterval(async () => {
      if (paymentConfirmed) return

      try {
        setCheckCount((prev) => prev + 1)
        console.log(`🔍 Verificação #${checkCount + 1} - PIX: ${pixData.transactionId}`)

        const response = await fetch(`/api/pix/status?id=${pixData.transactionId}`)
        const statusData = await response.json()

        const currentTime = new Date().toLocaleTimeString()
        setLastChecked(currentTime)

        console.log("📋 Resposta completa da API:", statusData)

        const isPaymentConfirmed =
          statusData.status === "paid" ||
          statusData.isPaid === true ||
          statusData.end_to_end_id ||
          statusData.payer_name ||
          statusData.payer_national_registration ||
          (statusData.transaction &&
            (statusData.transaction.status === "paid" ||
              statusData.transaction.end_to_end_id ||
              statusData.transaction.payer_name))

        if (isPaymentConfirmed) {
          console.log(`🎉 PAGAMENTO CONFIRMADO detectado: ${pixData.transactionId}`)
          setPaymentConfirmed(true)
          setAutoRefresh(false)

          try {
            await fetch("/api/pix/force-confirm", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                transactionId: pixData.transactionId,
                userId: user?.id,
                amount: pixData.value / 100,
                payerName: statusData.payer_name || statusData.transaction?.payer_name,
              }),
            })
          } catch (error) {
            console.error("Erro ao forçar confirmação:", error)
          }

          onPaymentConfirmed?.(statusData)

          window.dispatchEvent(
            new CustomEvent("rifa:payment-confirmed", {
              detail: { transactionId: pixData.transactionId, amount: pixData.value / 100 },
            }),
          )
        } else {
          console.log(`⏳ PIX ainda aguardando pagamento...`)
          console.log("- Verificando campos:", {
            status: statusData.status,
            isPaid: statusData.isPaid,
            end_to_end_id: statusData.end_to_end_id,
            payer_name: statusData.payer_name,
          })
        }

        setPixData((prev) => ({
          ...prev,
          ...statusData,
          lastChecked: currentTime,
          checkCount: checkCount + 1,
        }))
      } catch (error) {
        console.error(`❌ Erro ao verificar PIX ${pixData.transactionId}:`, error)
      }
    }, 2000) // Reduzido para 2 segundos para ser mais responsivo

    return () => {
      console.log(`⏹️ Parando monitoramento PIX: ${pixData.transactionId}`)
      clearInterval(interval)
    }
  }, [autoRefresh, pixData, paymentConfirmed, onPaymentConfirmed, checkCount, user])

  useEffect(() => {
    const handlePaymentConfirmed = (event: CustomEvent) => {
      if (pixData && event.detail.transactionId === pixData.transactionId) {
        setPaymentConfirmed(true)
        setAutoRefresh(false) // Parar monitoramento quando confirmado via webhook
        onPaymentConfirmed?.(event.detail)
      }
    }

    window.addEventListener("rifa:payment-confirmed", handlePaymentConfirmed as EventListener)
    return () => {
      window.removeEventListener("rifa:payment-confirmed", handlePaymentConfirmed as EventListener)
    }
  }, [pixData, onPaymentConfirmed])

  const createPix = async () => {
    if (!user) {
      alert("Você precisa estar logado para fazer um depósito")
      return
    }

    setLoading(true)
    try {
      const response = await fetch("/api/pix/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          value: Math.round(value * 100), // Convert to centavos
          userId: user.id, // Include user ID for transaction tracking
        }),
      })

      const data = await response.json()

      if (response.ok) {
        const newPixData = {
          ...data,
          status: "created", // Status inicial
          createdAt: new Date().toLocaleTimeString(),
          lastChecked: new Date().toLocaleTimeString(),
        }

        setPixData(newPixData)
        setAutoRefresh(true) // Ativar monitoramento automaticamente quando criar PIX
        console.log(`🚀 PIX criado e monitoramento ativado: ${data.transactionId}`)

        const pendingTransactions = JSON.parse(localStorage.getItem("pending_pix_transactions") || "{}")
        pendingTransactions[data.transactionId] = user.id
        localStorage.setItem("pending_pix_transactions", JSON.stringify(pendingTransactions))

        onPaymentCreated?.(newPixData)
      } else {
        alert("Erro ao gerar PIX: " + data.error)
      }
    } catch (error) {
      alert("Erro ao gerar PIX")
    } finally {
      setLoading(false)
    }
  }

  const copyPixCode = () => {
    navigator.clipboard.writeText(pixData.qrCode)
    alert("Código PIX copiado!")
  }

  if (paymentConfirmed) {
    return (
      <Card className="border-green-500 bg-green-100">
        <CardHeader>
          <CardTitle className="text-green-800 text-center">✅ PAGAMENTO CONFIRMADO!</CardTitle>
        </CardHeader>
        <CardContent className="text-center">
          <p className="text-green-700">Saldo creditado com sucesso!</p>
          <p className="text-sm text-gray-600 mt-2">Valor: R$ {(pixData.value / 100).toFixed(2)}</p>
        </CardContent>
      </Card>
    )
  }

  if (pixData) {
    return (
      <Card className="border-green-200 bg-green-50">
        <CardHeader>
          <CardTitle className="text-green-800 flex items-center gap-2">
            <QrCode className="w-5 h-5" />
            PIX Gerado - R$ {(pixData.value / 100).toFixed(2)}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-center">
            <img
              src={pixData.qrCodeBase64 || "/placeholder.svg"}
              alt="QR Code PIX"
              className="w-48 h-48 border rounded"
            />
          </div>
          <Button onClick={copyPixCode} className="w-full bg-transparent" variant="outline">
            <Copy className="w-4 h-4 mr-2" />
            Copiar Código PIX
          </Button>
          <div className="text-sm text-gray-600 text-center space-y-1">
            <p>ID: {pixData.transactionId}</p>
            <p>
              Status: <span className="font-semibold">{pixData.status}</span>
            </p>
            {autoRefresh && (
              <div className="text-blue-600">
                <p>🔄 Monitoramento ativo</p>
                <p>
                  Verificações: {checkCount} | Última: {lastChecked}
                </p>
              </div>
            )}
          </div>
          <p className="text-sm text-blue-600 text-center">Aguardando confirmação do pagamento...</p>

          {checkCount > 10 && (
            <Button
              onClick={() => {
                setPaymentConfirmed(true)
                setAutoRefresh(false)
                onPaymentConfirmed?.({ status: "paid", transactionId: pixData.transactionId })
              }}
              className="w-full bg-orange-600 hover:bg-orange-700 text-white"
            >
              ⚡ Confirmar Pagamento Manualmente
            </Button>
          )}
        </CardContent>
      </Card>
    )
  }

  return (
    <Button onClick={createPix} disabled={loading} className="w-full bg-green-600 hover:bg-green-700">
      {loading ? "Gerando PIX..." : `Pagar R$ ${value.toFixed(2)} via PIX`}
    </Button>
  )
}
