"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/components/ui/use-toast"
import { DollarSign, Clock, CheckCircle, XCircle, User, CreditCard, Eye, AlertTriangle, Banknote } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { getWithdrawalRequests, processWithdrawalRequest, getUserTransactionsLocal } from "@/lib/data"
import type { WithdrawalRequest, Transaction } from "@/lib/types"

interface WithdrawalManagerProps {
  currentAdminId: string
}

export default function WithdrawalManager({ currentAdminId }: WithdrawalManagerProps) {
  const [requests, setRequests] = useState<WithdrawalRequest[]>([])
  const [selectedRequest, setSelectedRequest] = useState<WithdrawalRequest | null>(null)
  const [userTransactions, setUserTransactions] = useState<Transaction[]>([])
  const [rejectionReason, setRejectionReason] = useState("")
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    loadRequests()
  }, [])

  const loadRequests = () => {
    const allRequests = getWithdrawalRequests()
    setRequests(allRequests)
  }

  const handleViewUser = (request: WithdrawalRequest) => {
    setSelectedRequest(request)
    if (request.user_data) {
      const transactions = getUserTransactionsLocal(request.user_data.id)
      setUserTransactions(transactions.slice(0, 10)) // Últimas 10 transações
    }
  }

  const handleApprove = async (requestId: string) => {
    setLoading(true)
    try {
      await processWithdrawalRequest(requestId, currentAdminId, true)
      toast({
        title: "✅ Saque Aprovado!",
        description: "O saque foi aprovado e processado com sucesso.",
        variant: "success",
      })
      loadRequests()
    } catch (error) {
      toast({
        title: "❌ Erro",
        description: error instanceof Error ? error.message : "Erro ao aprovar saque",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleReject = async (requestId: string) => {
    if (!rejectionReason.trim()) {
      toast({
        title: "⚠️ Motivo Obrigatório",
        description: "Por favor, informe o motivo da rejeição.",
        variant: "destructive",
      })
      return
    }

    setLoading(true)
    try {
      await processWithdrawalRequest(requestId, currentAdminId, false, rejectionReason)
      toast({
        title: "❌ Saque Rejeitado",
        description: "O saque foi rejeitado e o valor devolvido ao usuário.",
        variant: "success",
      })
      setRejectionReason("")
      loadRequests()
    } catch (error) {
      toast({
        title: "❌ Erro",
        description: error instanceof Error ? error.message : "Erro ao rejeitar saque",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const getStatusBadge = (status: WithdrawalRequest["status"]) => {
    switch (status) {
      case "pending":
        return <Badge variant="outline" className="text-warning border-warning"><Clock className="h-3 w-3 mr-1" />Pendente</Badge>
      case "approved":
        return <Badge variant="outline" className="text-success border-success"><CheckCircle className="h-3 w-3 mr-1" />Aprovado</Badge>
      case "rejected":
        return <Badge variant="outline" className="text-destructive border-destructive"><XCircle className="h-3 w-3 mr-1" />Rejeitado</Badge>
    }
  }

  const getPixKeyTypeLabel = (type: WithdrawalRequest["pix_key_type"]) => {
    switch (type) {
      case "cpf": return "CPF"
      case "cnpj": return "CNPJ"
      case "email": return "E-mail"
      case "phone": return "Telefone"
      case "random": return "Chave Aleatória"
    }
  }

  const pendingRequests = requests.filter(r => r.status === "pending")
  const processedRequests = requests.filter(r => r.status !== "pending")

  return (
    <div className="space-y-6">
      {/* Header com estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="neon-card border-warning/30">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-warning">⏳ Pendentes</p>
                <p className="text-2xl font-bold text-warning">{pendingRequests.length}</p>
              </div>
              <Clock className="h-8 w-8 text-warning" />
            </div>
          </CardContent>
        </Card>

        <Card className="neon-card border-success/30">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-success">✅ Aprovados</p>
                <p className="text-2xl font-bold text-success">
                  {requests.filter(r => r.status === "approved").length}
                </p>
              </div>
              <CheckCircle className="h-8 w-8 text-success" />
            </div>
          </CardContent>
        </Card>

        <Card className="neon-card border-destructive/30">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-destructive">❌ Rejeitados</p>
                <p className="text-2xl font-bold text-destructive">
                  {requests.filter(r => r.status === "rejected").length}
                </p>
              </div>
              <XCircle className="h-8 w-8 text-destructive" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Solicitações Pendentes */}
      {pendingRequests.length > 0 && (
        <Card className="neon-card border-warning/30">
          <CardHeader>
            <CardTitle className="text-warning glow-text-orange flex items-center gap-2">
              <AlertTriangle className="h-6 w-6" />
              🚨 Solicitações Pendentes ({pendingRequests.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {pendingRequests.map((request) => (
                <div key={request.id} className="neon-card p-4 border-warning/20">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <User className="h-4 w-4 text-primary" />
                        <span className="font-bold text-primary">{request.user_data?.username}</span>
                        <span className="text-muted-foreground">({request.user_data?.email})</span>
                        {getStatusBadge(request.status)}
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-sm">
                        <div className="flex items-center gap-1">
                          <Banknote className="h-4 w-4 text-success" />
                          <span className="font-bold text-success">R$ {request.amount.toFixed(2)}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <CreditCard className="h-4 w-4 text-primary" />
                          <span>{getPixKeyTypeLabel(request.pix_key_type)}: {request.pix_key}</span>
                        </div>
                        <div className="text-muted-foreground">
                          {new Date(request.requested_at).toLocaleString('pt-BR')}
                        </div>
                      </div>

                      <div className="mt-2 text-xs text-muted-foreground">
                        💰 Saldo do usuário: R$ {(request.user_data?.balance || 0).toFixed(2)} | 
                        📈 Total depositado: R$ {(request.user_data?.total_deposits || 0).toFixed(2)}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleViewUser(request)}
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            Ver Perfil
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                          <DialogHeader>
                            <DialogTitle>👤 Perfil do Usuário</DialogTitle>
                            <DialogDescription>
                              Informações detalhadas sobre {selectedRequest?.user_data?.username}
                            </DialogDescription>
                          </DialogHeader>
                          
                          {selectedRequest && (
                            <div className="space-y-4">
                              <div className="grid grid-cols-2 gap-4">
                                <div className="neon-card p-3">
                                  <h4 className="font-bold text-primary mb-2">📊 Dados Gerais</h4>
                                  <div className="space-y-1 text-sm">
                                    <p><strong>Nome:</strong> {selectedRequest.user_data?.username}</p>
                                    <p><strong>Email:</strong> {selectedRequest.user_data?.email}</p>
                                    <p><strong>Saldo Atual:</strong> R$ {(selectedRequest.user_data?.balance || 0).toFixed(2)}</p>
                                    <p><strong>Total Depositado:</strong> R$ {(selectedRequest.user_data?.total_deposits || 0).toFixed(2)}</p>
                                    <p><strong>Cadastro:</strong> {new Date(selectedRequest.user_data?.created_at || '').toLocaleDateString('pt-BR')}</p>
                                  </div>
                                </div>

                                <div className="neon-card p-3">
                                  <h4 className="font-bold text-warning mb-2">💳 Dados do Saque</h4>
                                  <div className="space-y-1 text-sm">
                                    <p><strong>Valor:</strong> R$ {selectedRequest.amount.toFixed(2)}</p>
                                    <p><strong>Tipo PIX:</strong> {getPixKeyTypeLabel(selectedRequest.pix_key_type)}</p>
                                    <p><strong>Chave PIX:</strong> {selectedRequest.pix_key}</p>
                                    <p><strong>Solicitado em:</strong> {new Date(selectedRequest.requested_at).toLocaleString('pt-BR')}</p>
                                  </div>
                                </div>
                              </div>

                              <div className="neon-card p-3">
                                <h4 className="font-bold text-secondary mb-2">📈 Últimas Transações</h4>
                                <div className="max-h-40 overflow-y-auto space-y-1">
                                  {userTransactions.map((transaction) => (
                                    <div key={transaction.id} className="flex justify-between items-center text-xs border-b border-border/20 pb-1">
                                      <span>{transaction.description}</span>
                                      <span className={transaction.amount > 0 ? "text-success" : "text-destructive"}>
                                        {transaction.amount > 0 ? "+" : ""}R$ {transaction.amount.toFixed(2)}
                                      </span>
                                      <span className="text-muted-foreground">
                                        {new Date(transaction.created_at).toLocaleDateString('pt-BR')}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          )}
                        </DialogContent>
                      </Dialog>

                      <Button 
                        onClick={() => handleApprove(request.id)}
                        disabled={loading}
                        className="neon-button-success"
                        size="sm"
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Aprovar
                      </Button>

                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="destructive" size="sm">
                            <XCircle className="h-4 w-4 mr-1" />
                            Rejeitar
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>❌ Rejeitar Saque</DialogTitle>
                            <DialogDescription>
                              Informe o motivo da rejeição. O valor será devolvido ao saldo do usuário.
                            </DialogDescription>
                          </DialogHeader>
                          <div className="space-y-4">
                            <Textarea
                              placeholder="Ex: Dados PIX inválidos, documentação pendente, etc."
                              value={rejectionReason}
                              onChange={(e) => setRejectionReason(e.target.value)}
                            />
                            <div className="flex gap-2">
                              <Button
                                onClick={() => handleReject(request.id)}
                                disabled={loading || !rejectionReason.trim()}
                                variant="destructive"
                                className="flex-1"
                              >
                                Confirmar Rejeição
                              </Button>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Histórico de Solicitações */}
      <Card className="neon-card">
        <CardHeader>
          <CardTitle className="glow-text flex items-center gap-2">
            <DollarSign className="h-6 w-6" />
            📋 Histórico de Saques
          </CardTitle>
        </CardHeader>
        <CardContent>
          {processedRequests.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">
              Nenhuma solicitação processada ainda.
            </p>
          ) : (
            <div className="space-y-3">
              {processedRequests.map((request) => (
                <div key={request.id} className="neon-card p-3 border-border/20">
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold">{request.user_data?.username}</span>
                        {getStatusBadge(request.status)}
                        <span className="text-success font-bold">R$ {request.amount.toFixed(2)}</span>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Processado em: {new Date(request.processed_at || '').toLocaleString('pt-BR')}
                        {request.rejection_reason && (
                          <span className="block text-destructive mt-1">
                            Motivo: {request.rejection_reason}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
