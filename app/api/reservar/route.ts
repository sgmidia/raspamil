import { NextResponse } from "next/server"
import {
  carregarNumerosDaRifa,
  salvarNumerosDaRifa,
  getRifaById,
  getUserByIdLocal,
  updateUserBalanceLocal,
  adicionarTransacaoLocal,
  buyRaspadinhaLocal, // Importar a função para comprar raspadinha
  getRaspadinhas, // Importar para buscar raspadinhas disponíveis
} from "@/lib/data"
import type { UserRaspadinha, Raspadinha, PrizeWon } from "@/lib/types" // Importar tipos

export async function POST(request: Request) {
  try {
    const { rifaId, selectedNumeroValues, userId, nomeComprador, telefoneComprador } = await request.json()

    if (!rifaId || !Array.isArray(selectedNumeroValues) || selectedNumeroValues.length === 0) {
      return NextResponse.json(
        { error: "Dados da compra incompletos ou números selecionados inválidos." },
        { status: 400 },
      )
    }

    const rifa = getRifaById(rifaId)
    if (!rifa) {
      return NextResponse.json({ error: "Rifa não encontrada." }, { status: 404 })
    }

    if (rifa.status !== "ativa") {
      return NextResponse.json({ error: "Esta rifa não está ativa para compras." }, { status: 400 })
    }

    let user = null
    const totalPurchaseAmount = rifa.valor_numero * selectedNumeroValues.length

    if (userId) {
      user = getUserByIdLocal(userId)
      if (!user) {
        return NextResponse.json({ error: "Usuário não encontrado." }, { status: 404 })
      }
      if (user.balance < totalPurchaseAmount) {
        return NextResponse.json({ error: "Saldo insuficiente." }, { status: 402 })
      }
    } else if (!nomeComprador || !telefoneComprador) {
      return NextResponse.json(
        { error: "Nome e telefone do comprador são obrigatórios para compra sem login." },
        { status: 400 },
      )
    }

    const numerosDaRifa = carregarNumerosDaRifa(rifaId)
    const numerosComprados: number[] = []
    const numerosNaoDisponiveis: number[] = []

    for (const numeroValue of selectedNumeroValues) {
      const numeroParaReservar = numerosDaRifa.find((n) => n.numero === numeroValue)

      if (!numeroParaReservar) {
        numerosNaoDisponiveis.push(numeroValue)
        continue
      }

      if (numeroParaReservar.status !== "disponivel") {
        numerosNaoDisponiveis.push(numeroValue)
        continue
      }

      numeroParaReservar.status = "vendido"
      numeroParaReservar.user_id = userId || null
      numeroParaReservar.nome_comprador = nomeComprador || user?.username || null
      numeroParaReservar.telefone_comprador = telefoneComprador || null
      numeroParaReservar.updated_at = new Date().toISOString()
      numerosComprados.push(numeroParaReservar.numero)
    }

    if (numerosComprados.length === 0) {
      return NextResponse.json(
        { error: "Nenhum dos números selecionados estava disponível ou foi encontrado." },
        { status: 409 },
      )
    }

    salvarNumerosDaRifa(rifaId, numerosDaRifa)

    if (user) {
      updateUserBalanceLocal(
        userId,
        -totalPurchaseAmount,
        `Compra de ${numerosComprados.length} número(s) da rifa ${rifa.titulo}`,
      )
      adicionarTransacaoLocal(
        userId,
        -totalPurchaseAmount,
        "purchase",
        `Compra de ${numerosComprados.length} número(s) da rifa ${rifa.titulo}: ${numerosComprados.map(formatNumero).join(", ")}`,
      )

      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("rifa:data-changed"))
      }
    }

    let newUserRaspadinha: UserRaspadinha | null = null
    let raspadinhaConfig: Raspadinha | null = null

    // Lógica para dar uma raspadinha de bônus (apenas uma por transação, independentemente da quantidade de números)
    if (user) {
      const activeRaspadinhas = getRaspadinhas().filter((r) => r.ativa)
      if (activeRaspadinhas.length > 0) {
        const bonusRaspadinha = activeRaspadinhas[0]
        try {
          newUserRaspadinha = buyRaspadinhaLocal(user.id, bonusRaspadinha.id, 0)

          if (newUserRaspadinha) {
            const bonusPrizeAmount = Number.parseFloat((Math.random() * (2.0 - 1.0) + 1.0).toFixed(2))
            const bonusPrize: PrizeWon = {
              description: `Bônus de R$ ${bonusPrizeAmount.toFixed(2)}`,
              amount: bonusPrizeAmount,
            }
            newUserRaspadinha.prizes_won = [bonusPrize]
            newUserRaspadinha.total_premio_ganho = bonusPrizeAmount
            console.log(`🎁 Raspadinha de bônus criada com prêmio garantido de R$ ${bonusPrizeAmount.toFixed(2)}`)
          }

          raspadinhaConfig = bonusRaspadinha
          adicionarTransacaoLocal(user.id, 0, "prize", `Raspadinha bônus: ${bonusRaspadinha.tipo} (compra de rifa)`)
        } catch (bonusError: any) {
          console.error("Erro ao dar raspadinha de bônus:", bonusError.message)
        }
      } else {
        console.log("Nenhuma raspadinha ativa disponível para dar como bônus.")
      }
    }

    let message = `Você comprou ${numerosComprados.length} número(s): ${numerosComprados.map(formatNumero).join(", ")} com sucesso!`
    if (numerosNaoDisponiveis.length > 0) {
      message += ` Os números ${numerosNaoDisponiveis.map(formatNumero).join(", ")} não estavam disponíveis e não foram comprados.`
    }

    return NextResponse.json({
      success: true,
      message,
      newUserRaspadinha,
      raspadinhaConfig,
    })
  } catch (error) {
    console.error("Erro ao comprar números:", error)
    return NextResponse.json({ error: "Erro interno do servidor." }, { status: 500 })
  }
}

// Helper para formatar números (pode ser movido para lib/utils.ts se usado em mais lugares)
const formatNumero = (num: number) => num.toString().padStart(3, "0")
