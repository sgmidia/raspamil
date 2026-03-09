"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"
import { getUsersLocal, updateUserLocal, getAffiliateReferralsLocal } from "@/lib/data"
import type { User, AffiliateReferral } from "@/lib/types"
import { UserPlus, TrendingUp, DollarSign, Users, Settings } from "lucide-react"

export default function AffiliateManager() {
  const { toast } = useToast()
  const [users, setUsers] = useState<User[]>([])
  const [referrals, setReferrals] = useState<AffiliateReferral[]>([])
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [commissionRate, setCommissionRate] = useState("10")
  const [globalCPARate, setGlobalCPARate] = useState("10")

  useEffect(() => {
    loadData()
  }, [])

  const loadData = () => {
    const allUsers = getUsersLocal()
    setUsers(allUsers)
    const allReferrals = getAffiliateReferralsLocal()
    setReferrals(allReferrals)
  }

  const handleEditCommission = (user: User) => {
    setSelectedUser(user)
    setCommissionRate(((user.affiliate_commission_rate || 0.1) * 100).toString())
    setShowEditDialog(true)
  }

  const handleSaveCommission = () => {
    if (!selectedUser) return

    const rate = Number.parseFloat(commissionRate) / 100
    if (isNaN(rate) || rate < 0 || rate > 1) {
      toast({
        title: "Erro",
        description: "Taxa de comissão deve ser entre 0% e 100%",
        variant: "destructive",
      })
      return
    }

    const updatedUser = {
      ...selectedUser,
      affiliate_commission_rate: rate,
      updated_at: new Date().toISOString(),
    }

    updateUserLocal(updatedUser)
    loadData()
    setShowEditDialog(false)

    toast({
      title: "Sucesso!",
      description: `Taxa de comissão de ${selectedUser.username} atualizada para ${commissionRate}%`,
      variant: "success",
    })
  }

  const handleApplyGlobalCPA = () => {
    const rate = Number.parseFloat(globalCPARate) / 100
    if (isNaN(rate) || rate < 0 || rate > 1) {
      toast({
        title: "Erro",
        description: "Taxa CPA deve ser entre 0% e 100%",
        variant: "destructive",
      })
      return
    }

    users.forEach((user) => {
      updateUserLocal({
        ...user,
        affiliate_commission_rate: rate,
        updated_at: new Date().toISOString(),
      })
    })

    loadData()
    toast({
      title: "Sucesso!",
      description: `Taxa CPA global atualizada para ${globalCPARate}% para todos os usuários`,
      variant: "success",
    })
  }

  const totalReferrals = referrals.length
  const totalCommissions = referrals.reduce((sum, r) => sum + r.commission_earned, 0)
  const totalDeposits = referrals.reduce((sum, r) => sum + r.referred_deposit_amount, 0)

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-bold">Gerenciamento de Afiliados</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total de Indicações</p>
                    <p className="text-2xl font-bold">{totalReferrals}</p>
                  </div>
                  <UserPlus className="h-8 w-8 text-primary" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Comissões Pagas</p>
                    <p className="text-2xl font-bold text-green-600">R$ {totalCommissions.toFixed(2)}</p>
                  </div>
                  <DollarSign className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Depósitos Gerados</p>
                    <p className="text-2xl font-bold text-orange-500">R$ {totalDeposits.toFixed(2)}</p>
                  </div>
                  <TrendingUp className="h-8 w-8 text-orange-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Afiliados Ativos</p>
                    <p className="text-2xl font-bold">{users.filter((u) => u.affiliate_code).length}</p>
                  </div>
                  <Users className="h-8 w-8 text-purple-500" />
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Configuração Global de CPA
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-end gap-4">
                <div className="flex-1">
                  <Label htmlFor="global-cpa">Taxa CPA Global (%)</Label>
                  <Input
                    id="global-cpa"
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    value={globalCPARate}
                    onChange={(e) => setGlobalCPARate(e.target.value)}
                    placeholder="Ex: 10"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Exemplo: 10% significa que quando um indicado depositar R$ 30, o afiliado ganha R$ 3
                  </p>
                </div>
                <Button onClick={handleApplyGlobalCPA}>Aplicar para Todos</Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Usuários e Comissões Individuais</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-3 font-bold">Usuário</th>
                      <th className="text-left p-3 font-bold">Código</th>
                      <th className="text-left p-3 font-bold">Taxa CPA</th>
                      <th className="text-left p-3 font-bold">Indicações</th>
                      <th className="text-left p-3 font-bold">Comissões</th>
                      <th className="text-left p-3 font-bold">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => {
                      const userReferrals = referrals.filter((r) => r.referrer_id === user.id)
                      const userCommissions = userReferrals.reduce((sum, r) => sum + r.commission_earned, 0)

                      return (
                        <tr key={user.id} className="border-b hover:bg-muted/50">
                          <td className="p-3">
                            <div>
                              <p className="font-medium">{user.username}</p>
                              <p className="text-xs text-muted-foreground">{user.email}</p>
                            </div>
                          </td>
                          <td className="p-3">
                            <code className="bg-muted px-2 py-1 rounded text-sm">{user.affiliate_code || "N/A"}</code>
                          </td>
                          <td className="p-3">
                            <span className="text-green-600 font-bold">
                              {((user.affiliate_commission_rate || 0.1) * 100).toFixed(1)}%
                            </span>
                          </td>
                          <td className="p-3">{userReferrals.length}</td>
                          <td className="p-3">
                            <span className="text-orange-500 font-bold">R$ {userCommissions.toFixed(2)}</span>
                          </td>
                          <td className="p-3">
                            <Button size="sm" variant="outline" onClick={() => handleEditCommission(user)}>
                              Editar Taxa
                            </Button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </CardContent>
      </Card>

      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Taxa de Comissão</DialogTitle>
            <DialogDescription>Configure a taxa CPA individual para {selectedUser?.username}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="commission-rate">Taxa de Comissão (%)</Label>
              <Input
                id="commission-rate"
                type="number"
                min="0"
                max="100"
                step="0.1"
                value={commissionRate}
                onChange={(e) => setCommissionRate(e.target.value)}
                placeholder="Ex: 10"
              />
              <p className="text-xs text-muted-foreground mt-1">Taxa entre 0% e 100%</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSaveCommission}>Salvar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
