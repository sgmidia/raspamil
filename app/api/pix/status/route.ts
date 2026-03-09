import { type NextRequest, NextResponse } from "next/server"

export const dynamic = "force-dynamic"

const API_TOKEN = "59667|H9R2VJ4nvommTwkZsc4k7bKGUoH5DjRiYQC2RHa4ad099947"
const API_BASE_URL = "https://api.pushinpay.com.br"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const transactionId = searchParams.get("id")

    if (!transactionId) {
      return NextResponse.json({ error: "ID da transação é obrigatório" }, { status: 400 })
    }

    console.log("🔍 Consultando PIX:", transactionId)

    const response = await fetch(`${API_BASE_URL}/api/transactions/${transactionId}`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${API_TOKEN}`,
        Accept: "application/json",
        "Content-Type": "application/json",
      },
    })

    const data = await response.json()

    if (!response.ok) {
      console.error("❌ Erro ao consultar PIX:", data)
      return NextResponse.json({ error: "Erro ao consultar PIX", details: data }, { status: response.status })
    }

    console.log("📊 Status PIX:", { id: transactionId, status: data.status })
    return NextResponse.json(data)
  } catch (error) {
    console.error("❌ Erro interno:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}
