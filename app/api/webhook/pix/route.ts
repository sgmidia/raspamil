import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const webhookData = await request.json()

    console.log(`[v0] 🔔 WEBHOOK PIX RECEBIDO:`)
    console.log(`[v0] - Timestamp: ${new Date().toISOString()}`)
    console.log(`[v0] - Headers:`, Object.fromEntries(request.headers.entries()))
    console.log(`[v0] - Dados completos:`, JSON.stringify(webhookData, null, 2))
    console.log(`[v0] - ID: ${webhookData.id}`)
    console.log(`[v0] - Status: ${webhookData.status}`)
    console.log(`[v0] - Amount: ${webhookData.amount}`)
    console.log(`[v0] - Payer Name: ${webhookData.payer_name}`)
    console.log(`[v0] - End-to-End ID: ${webhookData.end_to_end_id}`)

    // Verificar se é confirmação de pagamento
    const isPaymentConfirmed =
      webhookData.status === "paid" ||
      webhookData.status === "confirmed" ||
      webhookData.status === "approved" ||
      webhookData.isPaid === true ||
      webhookData.end_to_end_id ||
      webhookData.payer_name

    console.log(`[v0] 🎯 Pagamento confirmado via webhook: ${isPaymentConfirmed}`)

    if (isPaymentConfirmed) {
      console.log(`[v0] 💰 PAGAMENTO CONFIRMADO VIA WEBHOOK:`)
      console.log(`[v0] - Transaction ID: ${webhookData.id}`)
      console.log(`[v0] - Valor: R$ ${(webhookData.amount / 100).toFixed(2)}`)
      console.log(`[v0] - Pagador: ${webhookData.payer_name || "Não informado"}`)
      console.log(`[v0] - End-to-End: ${webhookData.end_to_end_id || "Não informado"}`)

      // O frontend detectará a confirmação via polling da API de status
      console.log(`[v0] 🔄 Frontend detectará via polling - webhook processado`)
    } else {
      console.log(`[v0] ⏳ Webhook recebido mas pagamento ainda não confirmado`)
      console.log(`[v0] - Status atual: ${webhookData.status}`)
    }

    const responseData = {
      success: true,
      message: "Webhook processado com sucesso",
      timestamp: new Date().toISOString(),
      processed: isPaymentConfirmed,
    }

    console.log(`[v0] ✅ Webhook processado com sucesso - retornando:`, responseData)

    return NextResponse.json(responseData)
  } catch (error) {
    console.error(`[v0] ❌ ERRO CRÍTICO NO WEBHOOK PIX:`, error)
    console.error(`[v0] Stack trace:`, error instanceof Error ? error.stack : "No stack trace")

    // Sempre retornar sucesso para não causar reenvios do webhook
    return NextResponse.json({
      success: true,
      message: "Webhook recebido",
      error: error instanceof Error ? error.message : "Erro desconhecido",
      timestamp: new Date().toISOString(),
    })
  }
}
