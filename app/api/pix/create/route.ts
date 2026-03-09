import { type NextRequest, NextResponse } from "next/server"

const PUSHINPAY_TOKEN = "59667|H9R2VJ4nvommTwkZsc4k7bKGUoH5DjRiYQC2RHa4ad099947"
const PUSHINPAY_BASE_URL = "https://api.pushinpay.com.br"

export async function POST(request: NextRequest) {
  try {
    const { value, userId } = await request.json()

    console.log(`[v0] 🚀 Iniciando criação de PIX:`)
    console.log(`[v0] - Usuário ID: ${userId}`)
    console.log(`[v0] - Valor: ${value} centavos (R$ ${(value / 100).toFixed(2)})`)
    console.log(`[v0] - Token: ${PUSHINPAY_TOKEN.substring(0, 10)}...`)
    console.log(`[v0] - Base URL: ${PUSHINPAY_BASE_URL}`)

    if (value < 50 || value > 15000) {
      console.log(`[v0] ❌ Valor inválido: ${value} centavos`)
      return NextResponse.json({ error: "Valor deve estar entre R$ 0,50 e R$ 150,00" }, { status: 400 })
    }

    console.log(`[v0] ✅ Valor válido, prosseguindo com criação`)

    const webhookUrl = "https://n8nwebhook.autotimo.com/webhook/pix"
    console.log(`[v0] 🔗 Webhook URL: ${webhookUrl}`)

    const requestBody = {
      value: value,
      webhook_url: webhookUrl,
      split_rules: [],
    }
    console.log(`[v0] 📤 Enviando para PushinPay:`, JSON.stringify(requestBody, null, 2))

    const response = await fetch(`${PUSHINPAY_BASE_URL}/api/pix/cashIn`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${PUSHINPAY_TOKEN}`,
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestBody),
    })

    console.log(`[v0] 📡 Resposta PushinPay - Status: ${response.status}`)
    console.log(`[v0] 📡 Resposta PushinPay - Headers:`, Object.fromEntries(response.headers.entries()))

    if (!response.ok) {
      const errorData = await response.json()
      console.error(`[v0] ❌ Erro da PushinPay:`, errorData)
      return NextResponse.json({ error: "Erro ao criar PIX", details: errorData }, { status: response.status })
    }

    const pixData = await response.json()
    console.log(`[v0] 📦 Resposta completa da PushinPay:`, JSON.stringify(pixData, null, 2))
    console.log(`[v0] - PIX ID: ${pixData.id}`)
    console.log(`[v0] - Status: ${pixData.status}`)
    console.log(`[v0] - QR Code length: ${pixData.qr_code?.length || 0}`)
    console.log(`[v0] - QR Code Base64 length: ${pixData.qr_code_base64?.length || 0}`)

    const responseData = {
      success: true,
      transactionId: pixData.id,
      qrCode: pixData.qr_code,
      qrCodeBase64: pixData.qr_code_base64,
      status: pixData.status,
      value: value,
      webhookUrl,
    }

    console.log(`[v0] ✅ PIX criado com sucesso - ID: ${pixData.id}`)
    console.log(`[v0] 📤 Retornando dados:`, responseData)

    return NextResponse.json(responseData)
  } catch (error) {
    console.error(`[v0] 💥 Erro crítico ao criar PIX:`, error)
    console.error(`[v0] Stack trace:`, error instanceof Error ? error.stack : "No stack trace")
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}
