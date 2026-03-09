import { type NextRequest, NextResponse } from "next/server"
import { updateUserBalanceLocal, calculateDepositBonus } from "@/lib/data"

export async function POST(request: NextRequest) {
  try {
    const webhookData = await request.json()
    console.log("Webhook recebido da PushinPay:", webhookData)

    // Verificar se o pagamento foi confirmado
    if (webhookData.status === "paid" && webhookData.id) {
      console.log(`Pagamento confirmado via webhook para transação ${webhookData.id}`)
      console.log(`Valor: R$ ${(webhookData.value / 100).toFixed(2)}`)

      const amount = webhookData.value / 100 // Converter centavos para reais

      // Buscar userId do webhook data ou usar um método alternativo
      const userId = webhookData.user_id || webhookData.metadata?.userId

      if (userId) {
        const success = updateUserBalanceLocal(userId, amount, `Depósito via PIX de R$${amount.toFixed(2)} (Webhook)`)

        if (success) {
          const promotionBonus = calculateDepositBonus(amount, userId)

          console.log(`Saldo creditado: R$ ${amount.toFixed(2)}`)
          if (promotionBonus.bonusAmount > 0) {
            console.log(`Bônus aplicado: R$ ${promotionBonus.bonusAmount.toFixed(2)}`)
          }
        }
      }

      console.log("Webhook processado com sucesso:", {
        transactionId: webhookData.id,
        status: webhookData.status,
        value: webhookData.value,
        payerName: webhookData.payer_name,
        endToEndId: webhookData.end_to_end_id,
      })
    } else if (webhookData.status === "expired") {
      console.log(`PIX expirado para transação ${webhookData.id}`)
    } else {
      console.log(`Webhook recebido com status: ${webhookData.status}`)
    }

    return NextResponse.json({
      success: true,
      message: "Webhook processado com sucesso",
      transactionId: webhookData.id,
      status: webhookData.status,
    })
  } catch (error) {
    console.error("Erro ao processar webhook da PushinPay:", error)
    return NextResponse.json(
      {
        error: "Erro interno do servidor",
        message: "Falha ao processar webhook",
      },
      { status: 500 },
    )
  }
}
