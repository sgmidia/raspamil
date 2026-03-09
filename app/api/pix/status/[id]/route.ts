import { type NextRequest, NextResponse } from "next/server"

const PUSHINPAY_TOKEN = "59667|H9R2VJ4nvommTwkZsc4k7bKGUoH5DjRiYQC2RHa4ad099947"
const PUSHINPAY_BASE_URL = "https://api.pushinpay.com.br"

export const dynamic = "force-dynamic"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params
    const url = new URL(request.url)
    const userId = url.searchParams.get("userId")

    console.log(`[v0] 🔍 Iniciando consulta de status:`)
    console.log(`[v0] - PIX ID: ${id}`)
    console.log(`[v0] - Usuário ID: ${userId}`)
    console.log(`[v0] - Timestamp: ${new Date().toISOString()}`)

    console.log(`[v0] 📡 Fazendo requisição para PushinPay...`)
    const response = await fetch(`${PUSHINPAY_BASE_URL}/api/transactions/${id}`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${PUSHINPAY_TOKEN}`,
        Accept: "application/json",
        "Content-Type": "application/json",
      },
    })

    console.log(`[v0] 📊 Status da resposta PushinPay: ${response.status}`)

    if (response.status === 404) {
      console.log(`[v0] ⏳ Transação ${id} não encontrada na PushinPay (ainda processando)`)
      return NextResponse.json(
        {
          success: false,
          status: "pending",
          message: "Transação ainda não processada",
          isPaid: false,
          isExpired: false,
        },
        { status: 200 },
      )
    }

    if (!response.ok) {
      console.error(`[v0] ❌ Erro na PushinPay: ${response.status} ${response.statusText}`)
      const errorText = await response.text()
      console.error(`[v0] ❌ Corpo da resposta de erro:`, errorText)
      return NextResponse.json(
        {
          success: false,
          error: "Erro ao consultar transação",
          status: "error",
          isPaid: false,
          isExpired: false,
        },
        { status: 500 },
      )
    }

    const transactionData = await response.json()
    console.log(`[v0] 📋 DADOS COMPLETOS DA TRANSAÇÃO:`, JSON.stringify(transactionData, null, 2))

    const statusChecks = {
      directStatus: transactionData.status,
      isPaidField: transactionData.isPaid,
      isPaidUnderscore: transactionData.is_paid,
      paidField: transactionData.paid,
      hasEndToEndId: !!(
        transactionData.end_to_end_id &&
        transactionData.end_to_end_id !== null &&
        transactionData.end_to_end_id !== ""
      ),
      hasPayerName: !!(
        transactionData.payer_name &&
        transactionData.payer_name !== null &&
        transactionData.payer_name !== ""
      ),
      hasPayerDoc: !!(
        transactionData.payer_national_registration &&
        transactionData.payer_national_registration !== null &&
        transactionData.payer_national_registration !== ""
      ),
    }

    console.log(`[v0] 🎯 ANÁLISE DETALHADA DE PAGAMENTO:`)
    console.log(`[v0] - Status direto: "${transactionData.status}"`)
    console.log(`[v0] - isPaid: ${transactionData.isPaid}`)
    console.log(`[v0] - is_paid: ${transactionData.is_paid}`)
    console.log(`[v0] - paid: ${transactionData.paid}`)
    console.log(`[v0] - end_to_end_id: "${transactionData.end_to_end_id}"`)
    console.log(`[v0] - payer_name: "${transactionData.payer_name}"`)
    console.log(`[v0] - payer_national_registration: "${transactionData.payer_national_registration}"`)

    const isPaid =
      // Status diretos
      transactionData.status === "paid" ||
      transactionData.status === "confirmed" ||
      transactionData.status === "approved" ||
      transactionData.status === "completed" ||
      transactionData.status === "success" ||
      // Campos booleanos
      transactionData.isPaid === true ||
      transactionData.is_paid === true ||
      transactionData.paid === true ||
      // Campos que só aparecem após pagamento
      statusChecks.hasEndToEndId ||
      statusChecks.hasPayerName ||
      statusChecks.hasPayerDoc ||
      // Verificar também dentro de objetos aninhados
      (transactionData.payment && transactionData.payment.status === "paid") ||
      (transactionData.transaction && transactionData.transaction.status === "paid")

    console.log(`[v0] 🔍 Verificações de pagamento:`, statusChecks)
    console.log(`[v0] 🎯 RESULTADO FINAL isPaid: ${isPaid}`)

    const isExpired = transactionData.status === "expired" || transactionData.status === "cancelled"
    const isPending = !isPaid && !isExpired

    console.log(`[v0] 📊 Estados finais: isPaid=${isPaid}, isExpired=${isExpired}, isPending=${isPending}`)

    if (isPaid) {
      console.log(`[v0] 💰 PAGAMENTO CONFIRMADO! Informando frontend para processar...`)
    } else {
      console.log(`[v0] ⏳ Pagamento ainda pendente para transação ${id}`)
    }

    const responseData = {
      success: true,
      transaction: transactionData,
      status: transactionData.status,
      isPaid,
      isExpired,
      isPending,
      amount: transactionData.value ? transactionData.value / 100 : 0,
      valueInCents: transactionData.value,
      end_to_end_id: transactionData.end_to_end_id,
      payer_name: transactionData.payer_name,
      payer_national_registration: transactionData.payer_national_registration,
      paymentConfirmation: {
        endToEndId: transactionData.end_to_end_id,
        payerName: transactionData.payer_name,
        payerDocument: transactionData.payer_national_registration,
      },
      debugInfo: {
        allFields: Object.keys(transactionData),
        statusChecks,
      },
    }

    console.log(`[v0] 📤 Retornando dados para frontend processar:`, JSON.stringify(responseData, null, 2))

    return NextResponse.json(responseData, { status: 200 })
  } catch (error) {
    console.error(`[v0] 💥 Erro crítico ao consultar status PIX:`, error)
    console.error(`[v0] Stack trace:`, error instanceof Error ? error.stack : "No stack trace")
    return NextResponse.json(
      {
        success: false,
        error: "Erro interno do servidor",
        status: "error",
        isPaid: false,
        isExpired: false,
      },
      { status: 500 },
    )
  }
}
