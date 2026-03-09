import { type NextRequest, NextResponse } from "next/server"
import { updateUserBalanceLocal, calculateDepositBonus } from "@/lib/data"

const PUSHINPAY_TOKEN = "59667|H9R2VJ4nvommTwkZsc4k7bKGUoH5DjRiYQC2RHa4ad099947"
const PUSHINPAY_BASE_URL = "https://api.pushinpay.com.br"

export async function GET(request: NextRequest) {
  try {
    console.log("🧪 TESTE DE VERIFICAÇÃO DA API PIX")

    // Testar conectividade com PushinPay
    const testResponse = await fetch(`${PUSHINPAY_BASE_URL}/api/transactions/test-invalid-id`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${PUSHINPAY_TOKEN}`,
        Accept: "application/json",
        "Content-Type": "application/json",
      },
    })

    console.log(`📡 Status de conectividade: ${testResponse.status}`)

    return NextResponse.json({
      success: true,
      message: "API PIX verificada com sucesso",
      connectivity: {
        pushinPayStatus: testResponse.status,
        tokenValid: testResponse.status !== 401,
        baseUrl: PUSHINPAY_BASE_URL,
      },
      endpoints: {
        create: "/api/pix/create",
        status: "/api/pix/status/[id]",
        webhook: "/api/pix/webhook",
        test: "/api/pix/test",
      },
    })
  } catch (error) {
    console.error("💥 Erro na verificação da API:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Erro ao verificar API PIX",
        details: error instanceof Error ? error.message : "Erro desconhecido",
      },
      { status: 500 },
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const { transactionId, userId, amount } = await request.json()

    console.log("🧪 TESTE DE CONFIRMAÇÃO MANUAL DE PAGAMENTO")
    console.log(`   Transação: ${transactionId}`)
    console.log(`   Usuário: ${userId}`)
    console.log(`   Valor: R$ ${amount}`)

    if (!userId || !amount) {
      return NextResponse.json({ error: "userId e amount são obrigatórios" }, { status: 400 })
    }

    // Creditar saldo manualmente
    const success = updateUserBalanceLocal(userId, amount, `Depósito PIX confirmado manualmente - ${transactionId}`)

    if (success) {
      // Aplicar bônus promocional se houver
      const promotionBonus = calculateDepositBonus(amount, userId)

      console.log(`✅ Saldo creditado: R$ ${amount}`)
      if (promotionBonus.bonusAmount > 0) {
        console.log(`🎁 Bônus aplicado: R$ ${promotionBonus.bonusAmount}`)
      }

      return NextResponse.json({
        success: true,
        message: "Pagamento confirmado manualmente",
        creditedAmount: amount,
        bonusAmount: promotionBonus.bonusAmount,
        transactionId,
      })
    } else {
      return NextResponse.json({ error: "Erro ao creditar saldo" }, { status: 500 })
    }
  } catch (error) {
    console.error("💥 Erro na confirmação manual:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Erro ao confirmar pagamento manualmente",
      },
      { status: 500 },
    )
  }
}
