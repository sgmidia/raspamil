"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/hooks/use-auth"
import { obterTransacoes } from "@/lib/data"
import type { Transaction } from "@/lib/types"
import { DollarSign, TrendingUp, TrendingDown, Gift, ShoppingCart, ArrowUpRight } from "lucide-react"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import WithdrawModal from "@/components/withdraw-modal"

export default function BalancesHistory() {
  const { user, refreshUser } = useAuth()
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [isWithdrawModalOpen, setIsWithdrawModalOpen] = useState(false)

  useEffect(() => {
    if (user) {
      loadTransactions()
    }
  }, [user])

  useEffect(() => {
    if (typeof window === "undefined") return
    const handler = () => {
      if (user) loadTransactions()
    }
    window.addEventListener("rifa:data-changed", handler)
    return () => window.removeEventListener("rifa:data-changed", handler)
  }, [user])

  const loadTransactions = async () => {
    try {
      const userTransactions = await obterTransacoes(user!.id)
      setTransactions(userTransactions)
    } catch (error) {
      console.error("Erro ao carregar transações:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleWithdrawSuccess = () => {
    refreshUser?.()
    loadTransactions()
  }

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case "deposit":
        return <TrendingUp className="h-4 w-4 text-emerald-400" />
      case "withdrawal":
        return <TrendingDown className="h-4 w-4 text-rose-400" />
      case "purchase":
        return <ShoppingCart className="h-4 w-4 text-sky-400" />
      case "prize":
        return <Gift className="h-4 w-4 text-amber-400" />
      case "bonus":
        return <Gift className="h-4 w-4 text-purple-400" />
      default:
        return <DollarSign className="h-4 w-4 text-neutral-400" />
    }
  }

  const getTransactionColor = (type: string) => {
    switch (type) {
      case "deposit":
      case "prize":
      case "bonus":
        return "text-emerald-400"
      case "withdrawal":
      case "purchase":
        return "text-rose-400"
      default:
        return "text-neutral-300"
    }
  }

  const getTransactionLabel = (type: string) => {
    switch (type) {
      case "deposit":
        return "Depósito"
      case "withdrawal":
        return "Saque"
      case "purchase":
        return "Compra"
      case "prize":
        return "Prêmio"
      case "bonus":
        return "Bônus"
      default:
        return type
    }
  }

  if (loading) {
    return (
      <Card className="bg-neutral-900 border-neutral-800">
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-neutral-800 rounded w-1/4"></div>
            <div className="space-y-2">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-12 bg-neutral-800 rounded"></div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Resumo do Saldo */}
      <Card className="bg-neutral-900 border-neutral-800">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-neutral-200">
            <DollarSign className="h-5 w-5 text-neutral-400" />
            Saldo Atual
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-3xl font-semibold text-neutral-100">R$ {user?.balance.toFixed(2) || "0.00"}</div>
              <p className="text-sm text-neutral-400 mt-1">Disponível para compras</p>
            </div>
            <Button
              onClick={() => setIsWithdrawModalOpen(true)}
              className="bg-neutral-800 hover:bg-neutral-700 text-neutral-100 border border-neutral-700"
              disabled={!user || user.balance < 10}
            >
              <ArrowUpRight className="h-4 w-4 mr-2" />
              Solicitar Saque
            </Button>
          </div>
          {user && user.balance < 10 && (
            <p className="text-xs text-neutral-500 mt-2">Valor mínimo para saque: R$ 10,00</p>
          )}
        </CardContent>
      </Card>

      {/* Histórico de Transações */}
      <Card className="bg-neutral-900 border-neutral-800">
        <CardHeader>
          <CardTitle className="text-neutral-200">Histórico de Transações</CardTitle>
        </CardHeader>
        <CardContent>
          {transactions.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-neutral-400">Nenhuma transação encontrada.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {transactions.map((transaction) => (
                <div
                  key={transaction.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-neutral-950/40 border border-neutral-800"
                >
                  <div className="flex items-center gap-3">
                    {getTransactionIcon(transaction.type)}
                    <div>
                      <p className="font-medium text-neutral-200">{transaction.description}</p>
                      <p className="text-sm text-neutral-400">
                        {format(new Date(transaction.created_at), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-semibold tabular-nums ${getTransactionColor(transaction.type)}`}>
                      {transaction.type === "deposit" || transaction.type === "prize" || transaction.type === "bonus"
                        ? "+"
                        : "-"}
                      R$ {Math.abs(transaction.amount).toFixed(2)}
                    </p>
                    <Badge variant="outline" className="text-xs border-neutral-700 text-neutral-300">
                      {getTransactionLabel(transaction.type)}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {user && (
        <WithdrawModal
          isOpen={isWithdrawModalOpen}
          onClose={() => setIsWithdrawModalOpen(false)}
          userId={user.id}
          userBalance={user.balance}
          onSuccess={handleWithdrawSuccess}
        />
      )}
    </div>
  )
}
