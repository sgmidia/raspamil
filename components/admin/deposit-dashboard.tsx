"use client"

import { DialogTrigger } from "@/components/ui/dialog"
import { useMemo, useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Banknote,
  Download,
  Users,
  CalendarClock,
  TrendingUp,
  Coins,
  ArrowDownToLine,
  Gift,
  BadgeDollarSign,
  Percent,
  Link2,
  Clock,
  CheckCircle,
  Eye,
  Copy,
  AlertTriangle,
} from "lucide-react"
import type { User, Transaction, WithdrawalRequest, PendingPix } from "@/lib/types"
import {
  getUserTransactionsLocal,
  getWithdrawalRequests,
  getUsersLocal,
  ensureAffiliateCodesForAllLocal,
  generateAffiliateCodeLocal,
  assignReferralLocal,
  setAffiliateRateLocal,
  updateUserBalanceLocal,
  addTransactionLocal,
  getPendingPixLocal,
  confirmPendingPixLocal,
} from "@/lib/data"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { toast } from "@/components/ui/use-toast"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"

type Props = {
  users: User[]
}

type DepositorRow = {
  userId: string
  username: string
  email: string
  depositsCount: number
  totalDeposited: number
  firstDepositAt: string
  lastDepositAt: string
}

type AffiliateRow = {
  affiliateId: string
  code: string
  username: string
  email: string
  rate: number
  referredCount: number
  referredDeposits: number
  earnings: number
}

function formatBRL(v: number) {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
}
function toCSV(rows: DepositorRow[]) {
  const header = [
    "userId",
    "username",
    "email",
    "depositsCount",
    "totalDeposited",
    "firstDepositAt",
    "lastDepositAt",
  ].join(";")
  const lines = rows.map((r) =>
    [
      r.userId,
      r.username,
      r.email,
      r.depositsCount,
      r.totalDeposited.toFixed(2).replace(".", ","),
      r.firstDepositAt,
      r.lastDepositAt,
    ].join(";"),
  )
  return [header, ...lines].join("\n")
}
function toCSVAff(rows: AffiliateRow[]) {
  const header = [
    "affiliateId",
    "code",
    "username",
    "email",
    "rate",
    "referredCount",
    "referredDeposits",
    "earnings",
  ].join(";")
  const lines = rows.map((r) =>
    [
      r.affiliateId,
      r.code,
      r.username,
      r.email,
      r.rate,
      r.referredCount,
      r.referredDeposits.toFixed(2).replace(".", ","),
      r.earnings.toFixed(2).replace(".", ","),
    ].join(";"),
  )
  return [header, ...lines].join("\n")
}

function isPrizeTx(t: Transaction) {
  const d = (t.description || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
  return t.type === "prize" || d.includes("premio") || d.includes("roleta")
}
function isRealDepositTx(t: Transaction) {
  const d = (t.description || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
  return (
    t.amount > 0 &&
    (d.includes("deposito") || d.includes("deposit") || d.includes("pix") || d.includes("recarga")) &&
    !isPrizeTx(t)
  )
}
function isPurchaseTx(t: Transaction) {
  const d = (t.description || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
  return (t.type === "purchase" || (t.amount < 0 && t.type === "withdrawal")) && d.includes("compra")
}

export default function DepositsDashboard({ users: usersProp }: Props) {
  // Keep a local snapshot so we can refresh after affiliate actions
  const [users, setUsers] = useState<User[]>(usersProp)
  const [query, setQuery] = useState("")
  const [affReferrerId, setAffReferrerId] = useState<string>("")
  const [affReferredId, setAffReferredId] = useState<string>("")
  const [affRateEdit, setAffRateEdit] = useState<{ id: string; rate: string }>({ id: "", rate: "" })
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [selectedUserTransactions, setSelectedUserTransactions] = useState<Transaction[]>([])
  const [balanceAmount, setBalanceAmount] = useState("")
  const [balanceReason, setBalanceReason] = useState("")
  const [isManagingBalance, setIsManagingBalance] = useState(false)
  const [pendingPix, setPendingPix] = useState<PendingPix[]>([])

  useEffect(() => {
    setUsers(usersProp)
    setPendingPix(getPendingPixLocal())
  }, [usersProp])

  // Primeiros depositantes
  const { rows, kpis } = useMemo(() => {
    const rows: DepositorRow[] = []
    let totalDepositsTx = 0
    let totalDeposited = 0

    users.forEach((u) => {
      const txs = getUserTransactionsLocal(u.id).filter((t: Transaction) => isRealDepositTx(t))
      if (txs.length > 0) {
        totalDepositsTx += txs.length
        const sum = txs.reduce((acc, t) => acc + t.amount, 0)
        totalDeposited += sum
        const sorted = [...txs].sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
        rows.push({
          userId: u.id,
          username: u.username,
          email: u.email,
          depositsCount: txs.length,
          totalDeposited: sum,
          firstDepositAt: sorted[0]?.created_at ?? "",
          lastDepositAt: sorted[sorted.length - 1]?.created_at ?? "",
        })
      }
    })

    rows.sort((a, b) => new Date(a.firstDepositAt).getTime() - new Date(b.firstDepositAt).getTime())

    return {
      rows,
      kpis: {
        totalDepositors: rows.length,
        totalDepositsTx,
        totalDeposited,
      },
    }
  }, [users])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return rows
    return rows.filter(
      (r) => r.username.toLowerCase().includes(q) || r.email.toLowerCase().includes(q) || r.userId.includes(q),
    )
  }, [rows, query])

  // Revenue (REV)
  const revenue = useMemo(() => {
    let purchases = 0
    let prizesPaid = 0
    let deposits = 0

    users.forEach((u) => {
      const txs = getUserTransactionsLocal(u.id)
      for (const t of txs) {
        if (isPurchaseTx(t)) purchases += Math.abs(t.amount)
        if (isPrizeTx(t) && t.amount > 0) prizesPaid += t.amount
        if (isRealDepositTx(t)) deposits += t.amount
      }
    })

    const withdrawalsApproved = getWithdrawalRequests()
      .filter((w: WithdrawalRequest) => w.status === "approved")
      .reduce((s, w) => s + w.amount, 0)

    const gameRevenue = purchases - prizesPaid // receita do jogo = compras - prêmios
    const cashFlow = deposits - withdrawalsApproved // fluxo de caixa = depósitos - saques aprovados

    return {
      purchases,
      prizesPaid,
      gameRevenue,
      deposits,
      withdrawalsApproved,
      cashFlow,
    }
  }, [users])

  // Affiliates
  const affiliates = useMemo<AffiliateRow[]>(() => {
    // Build index for fast lookup
    const userMap = new Map(users.map((u) => [u.id, u]))
    // For each potential affiliate (has code or at least one referred)
    const rows: AffiliateRow[] = []
    users.forEach((aff) => {
      const code = aff.affiliate_code || ""
      const referred = users.filter((u) => u.referred_by === aff.id)
      if (!code && referred.length === 0) return
      let referredDeposits = 0
      referred.forEach((r) => {
        const txs = getUserTransactionsLocal(r.id).filter((t) => isRealDepositTx(t))
        referredDeposits += txs.reduce((s, t) => s + t.amount, 0)
      })
      const rate = aff.affiliate_commission_rate ?? 0.05
      const earnings = referredDeposits * rate
      rows.push({
        affiliateId: aff.id,
        code,
        username: aff.username,
        email: aff.email,
        rate,
        referredCount: referred.length,
        referredDeposits,
        earnings,
      })
    })
    // Order by earnings desc
    rows.sort((a, b) => b.earnings - a.earnings)
    return rows
  }, [users])

  const handleExportCSV = () => {
    const csv = toCSV(filtered)
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `primeiros_depositantes_${new Date().toISOString().slice(0, 10)}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }
  const handleExportAffCSV = () => {
    const csv = toCSVAff(affiliates)
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `afiliados_${new Date().toISOString().slice(0, 10)}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const refreshUsers = () => {
    const latest = getUsersLocal()
    setUsers(latest)
    setPendingPix(getPendingPixLocal())
  }

  const handleViewUserDetails = (userId: string) => {
    const user = users.find((u) => u.id === userId)
    if (user) {
      setSelectedUser(user)
      const transactions = getUserTransactionsLocal(userId)
      // Filter for deposits and recent transactions
      const recentTransactions = transactions
        .filter((t) => isRealDepositTx(t) || isPurchaseTx(t) || isPrizeTx(t))
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        .slice(0, 20) // Last 20 transactions
      setSelectedUserTransactions(recentTransactions)
    }
  }

  const handleAddBalance = () => {
    if (!selectedUser || !balanceAmount || isNaN(Number(balanceAmount))) return

    const amount = Number(balanceAmount)
    const reason = balanceReason || "Bônus adicionado pelo admin"

    setIsManagingBalance(true)

    try {
      // Update user balance
      updateUserBalanceLocal(selectedUser.id, amount)

      // Add transaction record
      addTransactionLocal(selectedUser.id, {
        amount: amount,
        type: "bonus",
        description: `Admin: ${reason}`,
        created_at: new Date().toISOString(),
      })

      // Refresh data
      const updatedUsers = getUsersLocal()
      setUsers(updatedUsers)
      const updatedUser = updatedUsers.find((u) => u.id === selectedUser.id)
      if (updatedUser) {
        setSelectedUser(updatedUser)
        const transactions = getUserTransactionsLocal(selectedUser.id)
        const recentTransactions = transactions
          .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
          .slice(0, 20)
        setSelectedUserTransactions(recentTransactions)
      }

      setBalanceAmount("")
      setBalanceReason("")

      toast({
        title: "Saldo atualizado",
        description: `${amount > 0 ? "Adicionado" : "Removido"} R$ ${Math.abs(amount).toFixed(2)} ${amount > 0 ? "ao" : "do"} saldo de ${selectedUser.username}`,
        variant: "success",
      })
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível atualizar o saldo do usuário.",
        variant: "destructive",
      })
    } finally {
      setIsManagingBalance(false)
    }
  }

  const handleRemoveBalance = () => {
    if (!selectedUser || !balanceAmount || isNaN(Number(balanceAmount))) return

    const amount = -Math.abs(Number(balanceAmount))
    const reason = balanceReason || "Valor removido pelo admin"

    setIsManagingBalance(true)

    try {
      // Update user balance
      updateUserBalanceLocal(selectedUser.id, amount)

      // Add transaction record
      addTransactionLocal(selectedUser.id, {
        amount: amount,
        type: "adjustment",
        description: `Admin: ${reason}`,
        created_at: new Date().toISOString(),
      })

      // Refresh data
      const updatedUsers = getUsersLocal()
      setUsers(updatedUsers)
      const updatedUser = updatedUsers.find((u) => u.id === selectedUser.id)
      if (updatedUser) {
        setSelectedUser(updatedUser)
        const transactions = getUserTransactionsLocal(selectedUser.id)
        const recentTransactions = transactions
          .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
          .slice(0, 20)
        setSelectedUserTransactions(recentTransactions)
      }

      setBalanceAmount("")
      setBalanceReason("")

      toast({
        title: "Saldo atualizado",
        description: `Removido R$ ${Math.abs(amount).toFixed(2)} do saldo de ${selectedUser.username}`,
        variant: "success",
      })
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível atualizar o saldo do usuário.",
        variant: "destructive",
      })
    } finally {
      setIsManagingBalance(false)
    }
  }

  const handleConfirmPix = (pixId: string) => {
    const success = confirmPendingPixLocal(pixId, "admin")

    if (success) {
      refreshUsers()
      toast({
        title: "PIX confirmado",
        description: "Depósito creditado manualmente com sucesso.",
        variant: "success",
      })
    } else {
      toast({
        title: "Erro",
        description: "Não foi possível confirmar o PIX.",
        variant: "destructive",
      })
    }
  }

  return (
    <div className="space-y-6">
      {pendingPix.length > 0 && (
        <Card className="neon-card border-warning/30">
          <CardHeader>
            <CardTitle className="text-warning glow-text-orange flex items-center gap-2">
              <BadgeDollarSign className="h-6 w-6" />
              PIX Pendentes ({pendingPix.length})
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              QR codes PIX gerados pelos usuários que ainda não foram confirmados automaticamente.
            </p>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {pendingPix.map((pix) => (
                <div key={pix.id} className="neon-card p-4 border-warning/20">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Users className="h-4 w-4 text-primary" />
                        <span className="font-bold text-primary">{pix.username}</span>
                        <span className="text-muted-foreground">({pix.email})</span>
                        <Badge variant="outline" className="text-warning border-warning">
                          <Clock className="h-3 w-3 mr-1" />
                          Pendente
                        </Badge>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-sm">
                        <div className="flex items-center gap-1">
                          <Banknote className="h-4 w-4 text-success" />
                          <span className="font-bold text-success">R$ {pix.amount.toFixed(2)}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <BadgeDollarSign className="h-4 w-4 text-primary" />
                          <span className="text-xs font-mono">{pix.id.substring(0, 8)}...</span>
                        </div>
                        <div className="text-muted-foreground">{new Date(pix.created_at).toLocaleString("pt-BR")}</div>
                      </div>

                      <div className="mt-2 text-xs text-muted-foreground">
                        Valor em centavos: {pix.valueInCents} | QR Code gerado em:{" "}
                        {new Date(pix.created_at).toLocaleString("pt-BR")}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm">
                            <Eye className="h-4 w-4 mr-1" />
                            Ver QR Code
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-md">
                          <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                              <Banknote className="h-5 w-5" />
                              QR Code PIX
                            </DialogTitle>
                            <DialogDescription>
                              PIX de {pix.username} - R$ {pix.amount.toFixed(2)}
                            </DialogDescription>
                          </DialogHeader>

                          <div className="space-y-4 text-center">
                            <div className="text-2xl font-bold text-green-500">R$ {pix.amount.toFixed(2)}</div>

                            <div className="flex justify-center">
                              <div className="p-4 bg-white rounded-lg">
                                <img
                                  src={pix.qr_code_base64 || "/placeholder.svg"}
                                  alt="QR Code PIX"
                                  className="w-48 h-48"
                                />
                              </div>
                            </div>

                            <div className="space-y-2">
                              <Label>Código PIX (Copia e Cola)</Label>
                              <div className="flex gap-2">
                                <Input value={pix.qr_code} readOnly className="text-xs" />
                                <Button
                                  onClick={() => {
                                    navigator.clipboard.writeText(pix.qr_code)
                                    toast({
                                      title: "Código copiado",
                                      description: "Código PIX copiado para a área de transferência.",
                                      variant: "success",
                                    })
                                  }}
                                  size="sm"
                                >
                                  <Copy className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>

                      <Button onClick={() => handleConfirmPix(pix.id)} className="neon-button-success" size="sm">
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Confirmar Pagamento
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Primeiros depositantes — tema BR chamativo */}
      <Card className="admin-card-br overflow-hidden border-0 shadow-xl">
        <CardHeader className="admin-header-br flex flex-col gap-2 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/20 text-amber-400">
              <Banknote className="h-5 w-5" />
            </div>
            <CardTitle className="text-xl font-bold tracking-tight text-white">
              Primeiros depositantes
            </CardTitle>
          </div>
          <p className="text-sm text-muted-foreground">
            Veja quem depositou primeiro e quantas vezes cada usuário já depositou. Ordenado pelo primeiro depósito.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="admin-kpi-card flex items-center justify-between rounded-xl border border-amber-500/20 bg-gradient-to-br from-card/90 to-amber-950/20 p-4">
              <div>
                <div className="text-xs font-medium uppercase tracking-wider text-amber-400/90">Total de depositantes</div>
                <div className="text-2xl font-bold text-white">{kpis.totalDepositors}</div>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/20 text-amber-400">
                <Users className="h-5 w-5" />
              </div>
            </div>
            <div className="admin-kpi-card flex items-center justify-between rounded-xl border border-emerald-500/20 bg-gradient-to-br from-card/90 to-emerald-950/20 p-4">
              <div>
                <div className="text-xs font-medium uppercase tracking-wider text-emerald-400/90">Total de depósitos</div>
                <div className="text-2xl font-bold text-white">{kpis.totalDepositsTx}</div>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-400">
                <TrendingUp className="h-5 w-5" />
              </div>
            </div>
            <div className="admin-kpi-card flex items-center justify-between rounded-xl border border-amber-500/20 bg-gradient-to-br from-card/90 to-amber-950/20 p-4">
              <div>
                <div className="text-xs font-medium uppercase tracking-wider text-amber-400/90">Total depositado</div>
                <div className="text-2xl font-bold text-amber-400">{formatBRL(kpis.totalDeposited)}</div>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/20 text-amber-400">
                <Banknote className="h-5 w-5" />
              </div>
            </div>
          </div>

          <div className="flex flex-col md:flex-row gap-3 justify-between items-start md:items-center">
            <Input
              placeholder="Buscar por nome, email ou ID..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="admin-input-br w-full md:max-w-sm rounded-lg border-amber-500/30 bg-background/80 focus-visible:ring-amber-500/50"
            />
            <Button onClick={handleExportCSV} className="admin-btn-export rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold shadow-lg shadow-emerald-500/20">
              <Download className="h-4 w-4 mr-2" />
              Exportar CSV
            </Button>
          </div>

          <div className="overflow-x-auto rounded-xl border border-amber-500/20">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-amber-500/20 bg-amber-950/30">
                  <th className="text-left p-3 font-semibold">Usuário</th>
                  <th className="text-left p-3 font-semibold">Email</th>
                  <th className="text-right p-3 font-semibold">Qtd Depósitos</th>
                  <th className="text-right p-3 font-semibold">Total Depositado</th>
                  <th className="text-left p-3 font-semibold">Primeiro Depósito</th>
                  <th className="text-left p-3 font-semibold">Último Depósito</th>
                  <th className="text-left p-3 font-semibold">Ações</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-6 text-center text-muted-foreground">
                      Nenhum depositante encontrado.
                    </td>
                  </tr>
                ) : (
                  filtered.map((r) => (
                    <tr key={r.userId} className="border-b hover:bg-muted/30">
                      <td className="p-3">
                        <div className="font-medium">{r.username}</div>
                        <div className="text-xs text-muted-foreground break-all">{r.userId}</div>
                      </td>
                      <td className="p-3">{r.email}</td>
                      <td className="p-3 text-right font-semibold">{r.depositsCount}</td>
                      <td className="p-3 text-right font-semibold text-green-600">{formatBRL(r.totalDeposited)}</td>
                      <td className="p-3">
                        <div className="flex items-center gap-2 text-xs">
                          <CalendarClock className="h-4 w-4" />
                          <span>{new Date(r.firstDepositAt).toLocaleString("pt-BR")}</span>
                        </div>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-2 text-xs">
                          <CalendarClock className="h-4 w-4" />
                          <span>{new Date(r.lastDepositAt).toLocaleString("pt-BR")}</span>
                        </div>
                      </td>
                      <td className="p-3">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="outline" size="sm" onClick={() => handleViewUserDetails(r.userId)} className="gap-1">
                              <Eye className="h-4 w-4" />
                              Visualizar
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                            <DialogHeader>
                              <DialogTitle className="flex items-center gap-2">
                                <Users className="h-5 w-5" />
                                Detalhes do Usuário: {selectedUser?.username}
                              </DialogTitle>
                              <DialogDescription>
                                Informações completas sobre depósitos, transações e atividade do usuário
                              </DialogDescription>
                            </DialogHeader>

                            {selectedUser && (
                              <div className="space-y-6">
                                {/* User Summary Cards */}
                                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                  <div className="p-4 border rounded bg-background/50">
                                    <div className="text-xs text-muted-foreground">Saldo Atual</div>
                                    <div className="text-xl font-bold text-green-600">
                                      {formatBRL(selectedUser.balance)}
                                    </div>
                                  </div>
                                  <div className="p-4 border rounded bg-background/50">
                                    <div className="text-xs text-muted-foreground">Total Depositado</div>
                                    <div className="text-xl font-bold text-blue-600">
                                      {formatBRL(
                                        getUserTransactionsLocal(selectedUser.id)
                                          .filter((t) => isRealDepositTx(t))
                                          .reduce((sum, t) => sum + t.amount, 0),
                                      )}
                                    </div>
                                  </div>
                                  <div className="p-4 border rounded bg-background/50">
                                    <div className="text-xs text-muted-foreground">Total Gasto</div>
                                    <div className="text-xl font-bold text-orange-600">
                                      {formatBRL(
                                        Math.abs(
                                          getUserTransactionsLocal(selectedUser.id)
                                            .filter((t) => isPurchaseTx(t))
                                            .reduce((sum, t) => sum + Math.abs(t.amount), 0),
                                        ),
                                      )}
                                    </div>
                                  </div>
                                  <div className="p-4 border rounded bg-background/50">
                                    <div className="text-xs text-muted-foreground">Prêmios Ganhos</div>
                                    <div className="text-xl font-bold text-purple-600">
                                      {formatBRL(
                                        getUserTransactionsLocal(selectedUser.id)
                                          .filter((t) => isPrizeTx(t) && t.amount > 0)
                                          .reduce((sum, t) => sum + t.amount, 0),
                                      )}
                                    </div>
                                  </div>
                                </div>

                                <div className="border border-amber-500/30 rounded-lg p-4 bg-amber-950/30">
                                  <h4 className="font-semibold mb-3 flex items-center gap-2 text-amber-400">
                                    <BadgeDollarSign className="h-4 w-4" />
                                    Gerenciar Saldo do Usuário
                                  </h4>
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-3">
                                      <Input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        placeholder="Valor (ex: 10.50)"
                                        value={balanceAmount}
                                        onChange={(e) => setBalanceAmount(e.target.value)}
                                        disabled={isManagingBalance}
                                      />
                                      <Input
                                        placeholder="Motivo (ex: Bônus de boas-vindas)"
                                        value={balanceReason}
                                        onChange={(e) => setBalanceReason(e.target.value)}
                                        disabled={isManagingBalance}
                                      />
                                    </div>
                                    <div className="flex gap-2">
                                      <Button
                                        onClick={handleAddBalance}
                                        disabled={!balanceAmount || isNaN(Number(balanceAmount)) || isManagingBalance}
                                        className="flex-1 bg-green-600 hover:bg-green-700"
                                      >
                                        {isManagingBalance ? "..." : "Adicionar"}
                                      </Button>
                                      <Button
                                        onClick={handleRemoveBalance}
                                        disabled={!balanceAmount || isNaN(Number(balanceAmount)) || isManagingBalance}
                                        variant="destructive"
                                        className="flex-1"
                                      >
                                        {isManagingBalance ? "..." : "Remover"}
                                      </Button>
                                    </div>
                                  </div>
                                  <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                                    Todas as alterações de saldo são registradas no histórico de transações do usuário.
                                  </p>
                                </div>

                                {/* User Info */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  <div className="p-4 border rounded">
                                    <h4 className="font-semibold mb-3 flex items-center gap-2">
                                      <Users className="h-4 w-4" />
                                      Informações Pessoais
                                    </h4>
                                    <div className="space-y-2 text-sm">
                                      <div>
                                        <strong>Nome:</strong> {selectedUser.username}
                                      </div>
                                      <div>
                                        <strong>Email:</strong> {selectedUser.email}
                                      </div>
                                      <div>
                                        <strong>Cadastro:</strong>{" "}
                                        {new Date(selectedUser.created_at || "").toLocaleString("pt-BR")}
                                      </div>
                                      <div>
                                        <strong>Status:</strong> {selectedUser.isBlocked ? "Bloqueado" : "Ativo"}
                                      </div>
                                      <div>
                                        <strong>Tipo:</strong> {selectedUser.isAdmin ? "Admin" : "Usuário"}
                                      </div>
                                    </div>
                                  </div>

                                  <div className="p-4 border rounded">
                                    <h4 className="font-semibold mb-3 flex items-center gap-2">
                                      <TrendingUp className="h-4 w-4" />
                                      Estatísticas de Atividade
                                    </h4>
                                    <div className="space-y-2 text-sm">
                                      <div>
                                        <strong>Total de Transações:</strong>{" "}
                                        {getUserTransactionsLocal(selectedUser.id).length}
                                      </div>
                                      <div>
                                        <strong>Depósitos Realizados:</strong>{" "}
                                        {
                                          getUserTransactionsLocal(selectedUser.id).filter((t) => isRealDepositTx(t))
                                            .length
                                        }
                                      </div>
                                      <div>
                                        <strong>Compras Realizadas:</strong>{" "}
                                        {
                                          getUserTransactionsLocal(selectedUser.id).filter((t) => isPurchaseTx(t))
                                            .length
                                        }
                                      </div>
                                      <div>
                                        <strong>Prêmios Recebidos:</strong>{" "}
                                        {
                                          getUserTransactionsLocal(selectedUser.id).filter(
                                            (t) => isPrizeTx(t) && t.amount > 0,
                                          ).length
                                        }
                                      </div>
                                    </div>
                                  </div>
                                </div>

                                {/* Recent Transactions */}
                                <div className="border rounded">
                                  <div className="p-4 border-b">
                                    <h4 className="font-semibold flex items-center gap-2">
                                      <Coins className="h-4 w-4" />
                                      Transações Recentes (Últimas 20)
                                    </h4>
                                  </div>
                                  <div className="max-h-60 overflow-y-auto">
                                    <table className="w-full text-sm">
                                      <thead className="sticky top-0 bg-background border-b">
                                        <tr>
                                          <th className="text-left p-2">Data</th>
                                          <th className="text-left p-2">Descrição</th>
                                          <th className="text-left p-2">Tipo</th>
                                          <th className="text-right p-2">Valor</th>
                                        </tr>
                                      </thead>
                                      <tbody>
                                        {selectedUserTransactions.map((transaction) => (
                                          <tr key={transaction.id} className="border-b hover:bg-muted/30">
                                            <td className="p-2 text-xs">
                                              {new Date(transaction.created_at).toLocaleString("pt-BR")}
                                            </td>
                                            <td className="p-2">{transaction.description}</td>
                                            <td className="p-2">
                                              {isRealDepositTx(transaction) && (
                                                <span className="text-emerald-500 font-medium">Depósito</span>
                                              )}
                                              {isPurchaseTx(transaction) && (
                                                <span className="text-amber-500 font-medium">Compra</span>
                                              )}
                                              {isPrizeTx(transaction) && (
                                                <span className="text-violet-400 font-medium">Prêmio</span>
                                              )}
                                              {transaction.type === "bonus" && (
                                                <span className="text-amber-400 font-medium">Bônus</span>
                                              )}
                                              {transaction.type === "adjustment" && (
                                                <span className="text-blue-400 font-medium">Ajuste</span>
                                              )}
                                              {!isRealDepositTx(transaction) &&
                                                !isPurchaseTx(transaction) &&
                                                !isPrizeTx(transaction) &&
                                                transaction.type !== "bonus" &&
                                                transaction.type !== "adjustment" && (
                                                  <span className="text-muted-foreground">Outros</span>
                                                )}
                                            </td>
                                            <td
                                              className={`p-2 text-right font-semibold ${
                                                transaction.amount > 0 ? "text-green-600" : "text-red-600"
                                              }`}
                                            >
                                              {transaction.amount > 0 ? "+" : ""}
                                              {formatBRL(transaction.amount)}
                                            </td>
                                          </tr>
                                        ))}
                                      </tbody>
                                    </table>
                                  </div>
                                </div>
                              </div>
                            )}
                          </DialogContent>
                        </Dialog>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <p className="text-xs text-muted-foreground">
            Regra: depósitos detectados por descrição contendo "depósito", "deposit", "pix" ou "recarga" e exclui
            prêmios.
          </p>
        </CardContent>
      </Card>

      {/* Receita (REV) */}
      <Card>
        <CardHeader className="flex flex-col gap-2">
          <div className="flex items-center gap-3">
            <Coins className="h-6 w-6 text-primary" />
            <CardTitle>Receita (REV)</CardTitle>
          </div>
          <p className="text-sm text-muted-foreground">
            Indicadores de receita operacional do jogo e fluxo de caixa da plataforma.
          </p>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="p-4 border rounded bg-background/50">
            <div className="text-xs text-muted-foreground">Compras (jogo)</div>
            <div className="text-xl font-bold">{formatBRL(revenue.purchases)}</div>
            <div className="text-[11px] text-muted-foreground">Soma de compras detectadas (ex.: raspadinhas)</div>
          </div>
          <div className="p-4 border rounded bg-background/50">
            <div className="text-xs text-muted-foreground">Prêmios pagos</div>
            <div className="text-xl font-bold text-red-600">{formatBRL(revenue.prizesPaid)}</div>
            <div className="text-[11px] text-muted-foreground">Prêmios e roleta (valores positivos)</div>
          </div>
          <div className="p-4 border rounded bg-background/50">
            <div className="text-xs text-muted-foreground">Receita do Jogo</div>
            <div className="text-xl font-bold">{formatBRL(revenue.gameRevenue)}</div>
            <div className="text-[11px] text-muted-foreground">Compras − Prêmios</div>
          </div>
          <div className="p-4 border rounded bg-background/50">
            <div className="text-xs text-muted-foreground">Depósitos</div>
            <div className="text-xl font-bold text-green-600">{formatBRL(revenue.deposits)}</div>
            <div className="text-[11px] text-muted-foreground">Entradas de saldo</div>
          </div>
          <div className="p-4 border rounded bg-background/50">
            <div className="text-xs text-muted-foreground">Saques aprovados</div>
            <div className="text-xl font-bold text-red-600">{formatBRL(revenue.withdrawalsApproved)}</div>
            <div className="text-[11px] text-muted-foreground">Com base em solicitações aprovadas</div>
          </div>
          <div className="p-4 border rounded bg-background/50">
            <div className="text-xs text-muted-foreground">Fluxo de Caixa</div>
            <div className="text-xl font-bold">{formatBRL(revenue.cashFlow)}</div>
            <div className="text-[11px] text-muted-foreground">Depósitos − Saques aprovados</div>
          </div>
        </CardContent>
      </Card>

      {/* Afiliados */}
      <Card>
        <CardHeader className="flex flex-col gap-2">
          <div className="flex items-center gap-3">
            <Link2 className="h-6 w-6 text-primary" />
            <CardTitle>Afiliados</CardTitle>
          </div>
          <p className="text-sm text-muted-foreground">
            Estatísticas por afiliado: cadastros, depósitos dos referidos e ganhos por comissão.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col md:flex-row gap-3 items-start md:items-center justify-between">
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  ensureAffiliateCodesForAllLocal()
                  refreshUsers()
                }}
              >
                <BadgeDollarSign className="h-4 w-4 mr-2" />
                Gerar códigos para todos
              </Button>
              <Button variant="outline" onClick={handleExportAffCSV}>
                <Download className="h-4 w-4 mr-2" />
                Exportar CSV
              </Button>
            </div>
            <div className="flex flex-col md:flex-row gap-2 w-full md:w-auto">
              <select
                value={affReferrerId}
                onChange={(e) => setAffReferrerId(e.target.value)}
                className="border rounded px-2 py-1"
              >
                <option value="">Afiliado (quem indica)</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.username} ({u.email})
                  </option>
                ))}
              </select>
              <select
                value={affReferredId}
                onChange={(e) => setAffReferredId(e.target.value)}
                className="border rounded px-2 py-1"
              >
                <option value="">Usuário referido</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.username} ({u.email})
                  </option>
                ))}
              </select>
              <Button
                onClick={() => {
                  if (!affReferrerId || !affReferredId) return
                  assignReferralLocal(affReferrerId, affReferredId)
                  refreshUsers()
                  setAffReferredId("")
                }}
              >
                Atribuir Referido
              </Button>
            </div>
          </div>

          <div className="overflow-x-auto border rounded">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/30">
                  <th className="text-left p-3 font-semibold">Afiliado</th>
                  <th className="text-left p-3 font-semibold">Código</th>
                  <th className="text-right p-3 font-semibold">Taxa</th>
                  <th className="text-right p-3 font-semibold"># Referidos</th>
                  <th className="text-right p-3 font-semibold">Depos. Referidos</th>
                  <th className="text-right p-3 font-semibold">Ganhos</th>
                  <th className="text-left p-3 font-semibold">Ações</th>
                </tr>
              </thead>
              <tbody>
                {affiliates.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-6 text-center text-muted-foreground">
                      Nenhum afiliado com código ou referidos ainda.
                    </td>
                  </tr>
                ) : (
                  affiliates.map((a) => (
                    <tr key={a.affiliateId} className="border-b hover:bg-muted/30">
                      <td className="p-3">
                        <div className="font-medium">{a.username}</div>
                        <div className="text-xs text-muted-foreground break-all">{a.email}</div>
                      </td>
                      <td className="p-3">
                        <div className="font-mono">{a.code || "-"}</div>
                      </td>
                      <td className="p-3 text-right">
                        {affRateEdit.id === a.affiliateId ? (
                          <div className="flex items-center justify-end gap-2">
                            <Input
                              value={affRateEdit.rate}
                              onChange={(e) => setAffRateEdit((s) => ({ ...s, rate: e.target.value }))}
                              className="w-20 h-8"
                              placeholder="0.05"
                            />
                            <Button
                              size="sm"
                              onClick={() => {
                                const n = Number.parseFloat(affRateEdit.rate)
                                if (!isFinite(n) || n < 0) return
                                setAffiliateRateLocal(a.affiliateId, n)
                                setAffRateEdit({ id: "", rate: "" })
                                refreshUsers()
                              }}
                            >
                              Salvar
                            </Button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-end gap-2">
                            <span>{(a.rate * 100).toFixed(1)}%</span>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setAffRateEdit({ id: a.affiliateId, rate: String(a.rate) })}
                            >
                              <Percent className="h-4 w-4" />
                            </Button>
                          </div>
                        )}
                      </td>
                      <td className="p-3 text-right">{a.referredCount}</td>
                      <td className="p-3 text-right font-semibold">{formatBRL(a.referredDeposits)}</td>
                      <td className="p-3 text-right font-bold text-green-600">{formatBRL(a.earnings)}</td>
                      <td className="p-3">
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              if (!a.code) {
                                generateAffiliateCodeLocal(a.affiliateId)
                                refreshUsers()
                              }
                            }}
                            disabled={!!a.code}
                          >
                            Gerar Código
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              navigator.clipboard.writeText(`${window.location.origin}/signup?ref=${a.code || ""}`)
                            }}
                          >
                            Copiar Link
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="text-xs text-muted-foreground space-y-1">
            <div className="flex items-center gap-2">
              <Gift className="h-3.5 w-3.5" />
              <span>
                Cálculo: ganhos = soma de depósitos reais dos referidos × taxa do afiliado. Depósitos detectados por
                descrição.
              </span>
            </div>
            <div className="flex items-center gap-2">
              <ArrowDownToLine className="h-3.5 w-3.5" />
              <span>Link de indicação: {`/signup?ref=CODIGO`} — você pode colar nos canais de aquisição.</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
