"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { DollarSign, CreditCard, CheckCircle, XCircle, ArrowLeft, UserIcon, Shield } from "lucide-react"
import { useAuth } from "@/hooks/use-auth"
import {
  depositViaPixLocal,
  createWithdrawalRequest,
  getWithdrawalRequests,
  processWithdrawalRequest,
} from "@/lib/data"
import type { WithdrawalRequest } from "@/lib/types"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"

export default function WithdrawalTestPage() {
  const { user, loading, refreshUser } = useAuth()
  const router = useRouter()
  const [requests, setRequests] = useState<WithdrawalRequest[]>([])
  const [creating, setCreating] = useState(false)
  const [amount, setAmount] = useState("20")
  const [pixKeyType, setPixKeyType] = useState<WithdrawalRequest["pix_key_type"]>("cpf")
  const [pixKey, setPixKey] = useState("000.000.000-00")
  const [busyId, setBusyId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)

  const userRequests = useMemo(() => {
    if (!user) return []
    return requests.filter((r) => r.user_id === user.id)
  }, [requests, user])

  useEffect(() => {
    // Carrega solicitações de saque
    const load = () => {
      const all = getWithdrawalRequests()
      setRequests(all)
    }
    load()
  }, [])

  const ensureBalanceAndCreate = async () => {
    if (!user) return
    setError(null)
    setInfo(null)
    setCreating(true)
    try {
      const value = Number(amount || 0)
      if (!Number.isFinite(value) || value <= 0) throw new Error("Informe um valor válido.")
      if (value < 10) throw new Error("Valor mínimo para saque é R$ 10,00.")
      // Garante saldo suficiente
      const need = Math.max(0, value - (user.balance || 0))
      if (need > 0) {
        depositViaPixLocal(user.id, need, "Depósito de teste para saque")
        await refreshUser?.()
        setInfo(`Saldo insuficiente detectado — depósito de teste de R$ ${need.toFixed(2)} aplicado.`)
      }
      // Cria solicitação
      const req = createWithdrawalRequest(user.id, value, pixKey.trim(), pixKeyType)
      setRequests((prev) => [req, ...prev])
      await refreshUser?.()
      setInfo((prev) => (prev ? `${prev} Solicitação criada com sucesso.` : "Solicitação criada com sucesso."))
    } catch (e: any) {
      setError(e?.message || "Erro ao criar saque.")
    } finally {
      setCreating(false)
    }
  }

  const approve = async (id: string) => {
    if (!user?.isAdmin) {
      setError("Somente administradores podem aprovar pela ferramenta de teste.")
      return
    }
    setBusyId(id)
    setError(null)
    setInfo(null)
    try {
      const updated = processWithdrawalRequest(id, user.id, true)
      setRequests((prev) => prev.map((r) => (r.id === id ? updated : r)))
      await refreshUser?.()
      setInfo("Saque aprovado com sucesso.")
    } catch (e: any) {
      setError(e?.message || "Erro ao aprovar saque.")
    } finally {
      setBusyId(null)
    }
  }

  const reject = async (id: string) => {
    if (!user?.isAdmin) {
      setError("Somente administradores podem rejeitar pela ferramenta de teste.")
      return
    }
    setBusyId(id)
    setError(null)
    setInfo(null)
    try {
      const updated = processWithdrawalRequest(id, user.id, false, "Teste: rejeitado via /dev/withdrawal-test")
      setRequests((prev) => prev.map((r) => (r.id === id ? updated : r)))
      await refreshUser?.()
      setInfo("Saque rejeitado com sucesso.")
    } catch (e: any) {
      setError(e?.message || "Erro ao rejeitar saque.")
    } finally {
      setBusyId(null)
    }
  }

  if (loading) {
    return (
      <div className="min-h-[60vh] grid place-items-center">
        <div className="flex items-center gap-3 text-muted-foreground">
          <div className="w-6 h-6 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          Carregando...
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <main className="container mx-auto px-4 py-8 max-w-2xl">
        <Card>
          <CardHeader className="flex items-center justify-between">
            <CardTitle>Teste de Saques</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p>Você precisa estar logado para criar uma solicitação de saque de teste.</p>
            <div className="flex gap-2">
              <Link href="/login">
                <Button>Fazer login</Button>
              </Link>
              <Link href="/">
                <Button variant="outline">Voltar ao início</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </main>
    )
  }

  return (
    <main className="container mx-auto px-4 py-8 max-w-3xl">
      <div className="flex items-center gap-3 mb-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
          <span className="sr-only">Voltar</span>
        </Button>
        <h1 className="text-2xl font-bold">Teste de Saques</h1>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserIcon className="h-5 w-5 text-primary" />
            Usuário atual
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div>
            <span className="text-muted-foreground">Nome</span>
            <div className="font-medium">{user.username}</div>
          </div>
          <div>
            <span className="text-muted-foreground">Email</span>
            <div className="font-medium">{user.email}</div>
          </div>
          <div>
            <span className="text-muted-foreground">Saldo</span>
            <div className="font-semibold text-green-600">{`R$ ${(user.balance || 0).toFixed(2)}`}</div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground">Permissões</span>
            {user.isAdmin ? (
              <Badge className="gap-1">
                <Shield className="h-3 w-3" /> Admin
              </Badge>
            ) : (
              <Badge variant="outline">Usuário</Badge>
            )}
          </div>
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5 text-primary" />
            Criar saque de teste
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-2">
              <Label htmlFor="amount">Valor (mín. R$10,00)</Label>
              <Input
                id="amount"
                type="number"
                min={10}
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="pixType">Tipo de chave PIX</Label>
              <select
                id="pixType"
                className="border rounded h-10 px-3 bg-background"
                value={pixKeyType}
                onChange={(e) => setPixKeyType(e.target.value as WithdrawalRequest["pix_key_type"])}
              >
                <option value="cpf">CPF</option>
                <option value="cnpj">CNPJ</option>
                <option value="email">E-mail</option>
                <option value="phone">Telefone</option>
                <option value="random">Chave aleatória</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="pixKey" className="flex items-center gap-1">
                <CreditCard className="h-4 w-4" /> Chave PIX
              </Label>
              <Input
                id="pixKey"
                value={pixKey}
                onChange={(e) => setPixKey(e.target.value)}
                placeholder="Informe sua chave PIX"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <Button onClick={ensureBalanceAndCreate} disabled={creating}>
              {creating ? "Criando..." : "Criar saque de teste"}
            </Button>
            <Link href="/admin">
              <Button variant="outline">Abrir Admin para aprovar/rejeitar</Button>
            </Link>
          </div>

          {error && <div className="text-sm text-red-600 border border-red-600/30 rounded p-3">{error}</div>}
          {info && <div className="text-sm text-green-600 border border-green-600/30 rounded p-3">{info}</div>}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Suas solicitações</CardTitle>
        </CardHeader>
        <CardContent>
          {userRequests.length === 0 ? (
            <p className="text-muted-foreground">Nenhum saque solicitado ainda.</p>
          ) : (
            <div className="space-y-3">
              {userRequests.map((req) => (
                <div
                  key={req.id}
                  className="flex flex-col sm:flex-row sm:items-center sm:justify-between border rounded p-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">R$ {req.amount.toFixed(2)}</span>
                      <StatusBadge status={req.status} />
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Solicitado em: {format(new Date(req.requested_at), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                      {req.processed_at && (
                        <>
                          {" "}
                          | Processado em: {format(new Date(req.processed_at), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                        </>
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      PIX: [{req.pix_key_type}] {req.pix_key}
                    </div>
                    {req.rejection_reason && (
                      <div className="text-xs text-red-500">Motivo rejeição: {req.rejection_reason}</div>
                    )}
                  </div>

                  {user.isAdmin && req.status === "pending" && (
                    <div className="flex gap-2 mt-2 sm:mt-0">
                      <Button
                        size="sm"
                        className="bg-emerald-600 hover:bg-emerald-700"
                        onClick={() => approve(req.id)}
                        disabled={busyId === req.id}
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Aprovar
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => reject(req.id)}
                        disabled={busyId === req.id}
                      >
                        <XCircle className="h-4 w-4 mr-1" />
                        Rejeitar
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </main>
  )
}

function StatusBadge({ status }: { status: WithdrawalRequest["status"] }) {
  switch (status) {
    case "pending":
      return (
        <Badge variant="outline" className="border-yellow-500 text-yellow-600">
          Pendente
        </Badge>
      )
    case "approved":
      return (
        <Badge variant="outline" className="border-emerald-600 text-emerald-600">
          Aprovado
        </Badge>
      )
    case "rejected":
      return (
        <Badge variant="outline" className="border-red-600 text-red-600">
          Rejeitado
        </Badge>
      )
  }
}
