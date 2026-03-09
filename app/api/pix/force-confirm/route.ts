import { type NextRequest, NextResponse } from "next/server"
import { updateUserBalanceLocal } from "@/lib/data"

export async function POST(request: NextRequest) {
  try {
    const { transactionId, userId, amount, payerName } = await request.json()

    console.log("🔥 Forçando confirmação de pagamento PIX:", {
      transactionId,
      userId,
      amount,
      payerName,
    })

    if (!userId || !amount) {
      return NextResponse.json({ error: "Dados insuficientes" }, { status: 400 })
    }

    const description = `Depósito PIX confirmado${payerName ? ` - ${payerName}` : ""}`
    await updateUserBalanceLocal(userId, amount, description)

    console.log("✅ Saldo creditado com sucesso:", { userId, amount })

    const pendingTransactions = JSON.parse(localStorage.getItem("pending_pix_transactions") || "{}")
    delete pendingTransactions[transactionId]
    localStorage.setItem("pending_pix_transactions", JSON.stringify(pendingTransactions))

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("❌ Erro ao forçar confirmação:", error)
    return NextResponse.json({ error: "Erro interno" }, { status: 500 })
  }
}
