import { type NextRequest, NextResponse } from "next/server"

const PUSHINPAY_TOKEN = "59667|H9R2VJ4nvommTwkZsc4k7bKGUoH5DjRiYQC2RHa4ad099947"
const PUSHINPAY_BASE_URL = "https://api.pushinpay.com.br"

export async function GET(request: NextRequest) {
  const url = new URL(request.url)
  const transactionId = url.searchParams.get("id")

  try {
    console.log("🧪 TESTE DE CONEXÃO PIX INICIADO")
    console.log(`Token: ${PUSHINPAY_TOKEN.substring(0, 10)}...`)
    console.log(`Base URL: ${PUSHINPAY_BASE_URL}`)

    // Teste 1: Verificar conectividade básica
    console.log("\n📡 Teste 1: Conectividade básica")
    const healthCheck = await fetch(`${PUSHINPAY_BASE_URL}/health`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${PUSHINPAY_TOKEN}`,
        Accept: "application/json",
      },
    }).catch(() => null)

    console.log(`Health check status: ${healthCheck?.status || "FALHOU"}`)

    // Teste 2: Criar PIX de teste
    console.log("\n💰 Teste 2: Criação de PIX")
    const createResponse = await fetch(`${PUSHINPAY_BASE_URL}/api/pix/cashIn`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${PUSHINPAY_TOKEN}`,
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        value: 100, // R$ 1,00 em centavos
        webhook_url: "https://v0-rifa-online-platform.vercel.app/api/webhook/pix",
        split_rules: [],
      }),
    })

    console.log(`Create PIX status: ${createResponse.status}`)

    let testTransactionId = transactionId
    let createPixResult = "FALHOU"

    if (createResponse.ok) {
      const createData = await createResponse.json()
      testTransactionId = createData.id
      createPixResult = "SUCESSO"
      console.log(`✅ PIX criado com sucesso! ID: ${testTransactionId}`)
      console.log(`QR Code: ${createData.qr_code?.substring(0, 50)}...`)
      console.log(`Status inicial: ${createData.status}`)
    } else {
      const createError = await createResponse.json()
      console.log(`❌ Erro ao criar PIX:`, createError)
      createPixResult = `ERRO_${createResponse.status}`
    }

    // Teste 3: Verificar status - SEMPRE executar se temos um ID
    let statusCheckResult = "SEM_ID"

    if (testTransactionId) {
      console.log(`\n🔍 Teste 3: Verificação de status para ID: ${testTransactionId}`)

      try {
        const statusResponse = await fetch(`${PUSHINPAY_BASE_URL}/api/transactions/${testTransactionId}`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${PUSHINPAY_TOKEN}`,
            Accept: "application/json",
          },
        })

        console.log(`Status check response: ${statusResponse.status}`)

        if (statusResponse.ok) {
          const statusData = await statusResponse.json()
          statusCheckResult = "SUCESSO"
          console.log(`✅ Status obtido com sucesso!`)
          console.log(`Status: ${statusData.status}`)
          console.log(`isPaid: ${statusData.isPaid}`)
          console.log(`Value: ${statusData.value}`)
          console.log(`End-to-end ID: ${statusData.end_to_end_id || "N/A"}`)
          console.log(`Payer name: ${statusData.payer_name || "N/A"}`)
        } else {
          const statusError = await statusResponse.json()
          statusCheckResult = `ERRO_${statusResponse.status}`
          console.log(`❌ Erro ao verificar status:`, statusError)
        }
      } catch (statusError) {
        statusCheckResult = "FALHA_CONEXAO"
        console.log(`💥 Falha na conexão do status check:`, statusError)
      }
    } else {
      console.log(`\n⚠️ Teste 3: Status check pulado - nenhum ID disponível`)
    }

    return NextResponse.json({
      success: true,
      message: "Teste de conexão PIX concluído",
      results: {
        healthCheck: healthCheck?.status || "FALHOU",
        createPix: createPixResult,
        statusCheck: statusCheckResult,
        testTransactionId,
      },
      details: {
        tokenUsed: `${PUSHINPAY_TOKEN.substring(0, 10)}...`,
        baseUrl: PUSHINPAY_BASE_URL,
        hasTransactionId: !!testTransactionId,
      },
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error("💥 Erro no teste de conexão:", error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Erro desconhecido",
        timestamp: new Date().toISOString(),
      },
      { status: 500 },
    )
  }
}
