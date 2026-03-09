"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/hooks/use-auth"
import { obterNumerosUsuario, obterRaspadinhasUsuario } from "@/lib/data"
import type { Numero, UserRaspadinha } from "@/lib/types"
import { Ticket, Gift, DollarSign, Trophy } from "lucide-react"

export default function ProfileOverview() {
  const { user } = useAuth()
  const [userNumbers, setUserNumbers] = useState<Numero[]>([])
  const [userScratchcards, setUserScratchcards] = useState<UserRaspadinha[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user) {
      loadUserData()
    }
  }, [user])

  const loadUserData = async () => {
    try {
      const numbers = obterNumerosUsuario(user!.id)
      const scratchcards = obterRaspadinhasUsuario(user!.id)
      setUserNumbers(numbers)
      setUserScratchcards(scratchcards)
    } catch (error) {
      console.error("Erro ao carregar dados do usuário:", error)
    } finally {
      setLoading(false)
    }
  }

  const totalPrizes = userScratchcards.reduce((sum, raspadinha) => {
    return sum + raspadinha.total_premio_ganho
  }, 0)

  const unscratched = userScratchcards.filter((r) => !r.raspada).length

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="bg-neutral-900 border-neutral-800">
            <CardContent className="p-6">
              <div className="animate-pulse space-y-2">
                <div className="h-4 bg-neutral-800 rounded w-1/2"></div>
                <div className="h-8 bg-neutral-800 rounded w-3/4"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Cards de Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-neutral-900 border-neutral-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-neutral-300">Saldo Atual</CardTitle>
            <DollarSign className="h-4 w-4 text-neutral-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-neutral-100">R$ {user?.balance.toFixed(2) || "0.00"}</div>
            <p className="text-xs text-neutral-400">Disponível para compras</p>
          </CardContent>
        </Card>

        <Card className="bg-neutral-900 border-neutral-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-neutral-300">Números Comprados</CardTitle>
            <Ticket className="h-4 w-4 text-neutral-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-neutral-100">{userNumbers.length}</div>
            <p className="text-xs text-neutral-400">Em {new Set(userNumbers.map((n) => n.rifa_id)).size} rifa(s)</p>
          </CardContent>
        </Card>

        <Card className="bg-neutral-900 border-neutral-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-neutral-300">Raspadinhas</CardTitle>
            <Gift className="h-4 w-4 text-neutral-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-neutral-100">{userScratchcards.length}</div>
            <p className="text-xs text-neutral-400">{unscratched} não raspada(s)</p>
          </CardContent>
        </Card>

        <Card className="bg-neutral-900 border-neutral-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-neutral-300">Prêmios Ganhos</CardTitle>
            <Trophy className="h-4 w-4 text-neutral-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-emerald-400">R$ {totalPrizes.toFixed(2)}</div>
            <p className="text-xs text-neutral-400">Em raspadinhas</p>
          </CardContent>
        </Card>
      </div>

      {/* Atividade Recente */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Números Recentes */}
        <Card className="bg-neutral-900 border-neutral-800">
          <CardHeader>
            <CardTitle className="text-neutral-200">Números Recentes</CardTitle>
          </CardHeader>
          <CardContent>
            {userNumbers.length === 0 ? (
              <p className="text-neutral-400 text-center py-4">Nenhum número comprado ainda.</p>
            ) : (
              <div className="space-y-2">
                {userNumbers.slice(0, 5).map((numero) => (
                  <div
                    key={numero.id}
                    className="flex items-center justify-between p-2 rounded border border-neutral-800 bg-neutral-950/40"
                  >
                    <div>
                      <p className="font-medium text-neutral-200">Número {numero.numero.toString().padStart(3, "0")}</p>
                      <p className="text-sm text-neutral-400">Rifa ID: {numero.rifa_id}</p>
                    </div>
                    <Badge
                      variant={numero.status === "pago" ? "default" : "outline"}
                      className={
                        numero.status === "pago"
                          ? "bg-neutral-800 text-neutral-200 hover:bg-neutral-800"
                          : "border-neutral-700 text-neutral-300"
                      }
                    >
                      {numero.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Raspadinhas Recentes */}
        <Card className="bg-neutral-900 border-neutral-800">
          <CardHeader>
            <CardTitle className="text-neutral-200">Raspadinhas Recentes</CardTitle>
          </CardHeader>
          <CardContent>
            {userScratchcards.length === 0 ? (
              <p className="text-neutral-400 text-center py-4">Nenhuma raspadinha comprada ainda.</p>
            ) : (
              <div className="space-y-2">
                {userScratchcards.slice(0, 5).map((raspadinha) => (
                  <div
                    key={raspadinha.id}
                    className="flex items-center justify-between p-2 rounded border border-neutral-800 bg-neutral-950/40"
                  >
                    <div>
                      <p className="font-medium text-neutral-200">Raspadinha</p>
                      <p className="text-sm text-neutral-400">Prêmio: R$ {raspadinha.total_premio_ganho.toFixed(2)}</p>
                    </div>
                    <Badge
                      variant={raspadinha.raspada ? "default" : "outline"}
                      className={
                        raspadinha.raspada
                          ? "bg-neutral-800 text-neutral-200 hover:bg-neutral-800"
                          : "border-neutral-700 text-neutral-300"
                      }
                    >
                      {raspadinha.raspada ? "Raspada" : "Não Raspada"}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
