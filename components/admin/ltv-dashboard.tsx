"use client"

import { useState, useEffect } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { getUsersLocal, getUserTransactionsLocal } from "@/lib/data"
import type { User } from "@/lib/types"
import { TrendingUp, DollarSign, Award, Calendar } from "lucide-react"

interface UserLTV {
  user: User
  totalDeposits: number
  depositCount: number
  totalBonus: number
  lastDepositDate: string | null
  lifetimeValue: number
}

export default function LTVDashboard() {
  const [userLTVData, setUserLTVData] = useState<UserLTV[]>([])

  useEffect(() => {
    calculateLTV()
  }, [])

  const calculateLTV = () => {
    const users = getUsersLocal()
    const ltvData: UserLTV[] = users.map((user) => {
      const transactions = getUserTransactionsLocal(user.id)

      const deposits = transactions.filter((t) => t.type === "deposit")
      const totalDeposits = deposits.reduce((sum, t) => sum + t.amount, 0)
      const depositCount = deposits.length

      const bonuses = transactions.filter((t) => t.type === "prize")
      const totalBonus = bonuses.reduce((sum, t) => sum + t.amount, 0)

      const lastDeposit = deposits.length > 0 ? deposits[deposits.length - 1].created_at : null

      const lifetimeValue = totalDeposits - totalBonus

      return {
        user,
        totalDeposits,
        depositCount,
        totalBonus,
        lastDepositDate: lastDeposit,
        lifetimeValue,
      }
    })

    // Ordena por LTV decrescente
    ltvData.sort((a, b) => b.lifetimeValue - a.lifetimeValue)
    setUserLTVData(ltvData)
  }

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "Nunca"
    const date = new Date(dateString)
    return date.toLocaleDateString("pt-BR")
  }

  const totalLTV = userLTVData.reduce((sum, data) => sum + data.lifetimeValue, 0)
  const totalDeposits = userLTVData.reduce((sum, data) => sum + data.totalDeposits, 0)
  const avgLTV = userLTVData.length > 0 ? totalLTV / userLTVData.length : 0

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">LTV - Lifetime Value</h2>
        <p className="text-muted-foreground">Acompanhe o valor gerado por cada cliente ao longo do tempo</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">LTV Total</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">R$ {totalLTV.toFixed(2)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Depositado</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">R$ {totalDeposits.toFixed(2)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">LTV Médio</CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">R$ {avgLTV.toFixed(2)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Usuários</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{userLTVData.length}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Detalhes por Usuário</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Usuário</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Total Depositado</TableHead>
                <TableHead>Nº Depósitos</TableHead>
                <TableHead>Bônus Recebidos</TableHead>
                <TableHead>Último Depósito</TableHead>
                <TableHead>LTV</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {userLTVData.map((data) => (
                <TableRow key={data.user.id}>
                  <TableCell className="font-medium">{data.user.username}</TableCell>
                  <TableCell>{data.user.email}</TableCell>
                  <TableCell>R$ {data.totalDeposits.toFixed(2)}</TableCell>
                  <TableCell>{data.depositCount}</TableCell>
                  <TableCell>R$ {data.totalBonus.toFixed(2)}</TableCell>
                  <TableCell>{formatDate(data.lastDepositDate)}</TableCell>
                  <TableCell className="font-bold">R$ {data.lifetimeValue.toFixed(2)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
