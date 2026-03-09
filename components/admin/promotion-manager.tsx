"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Trash2, Plus, Gift, Crown } from "lucide-react"
import { getDepositPromotions, saveDepositPromotions } from "@/lib/data"
import { useToast } from "@/hooks/use-toast"
import type { DepositPromotion } from "@/lib/types"

export default function PromotionManager() {
  const [promotions, setPromotions] = useState<DepositPromotion[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    minDeposit: 0,
    bonusAmount: 0,
    bonusPercentage: 0,
    description: "",
    isActive: true,
    isFirstDeposit: false,
  })

  const { toast } = useToast()

  useEffect(() => {
    loadPromotions()
  }, [])

  const loadPromotions = async () => {
    try {
      const data = getDepositPromotions()
      setPromotions(data)
    } catch (error) {
      console.error("Erro ao carregar promoções:", error)
      toast({
        title: "Erro",
        description: "Erro ao carregar promoções",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleSave = async () => {
    if (!formData.name || formData.minDeposit <= 0) {
      toast({
        title: "Erro",
        description: "Preencha todos os campos obrigatórios",
        variant: "destructive",
      })
      return
    }

    if (formData.bonusAmount <= 0 && formData.bonusPercentage <= 0) {
      toast({
        title: "Erro",
        description: "Defina um bônus fixo ou percentual",
        variant: "destructive",
      })
      return
    }

    try {
      const newPromotion: DepositPromotion = {
        id: editingId || Date.now().toString(),
        ...formData,
        createdAt: editingId
          ? promotions.find((p) => p.id === editingId)?.createdAt || new Date().toISOString()
          : new Date().toISOString(),
      }

      let updatedPromotions
      if (editingId) {
        updatedPromotions = promotions.map((p) => (p.id === editingId ? newPromotion : p))
      } else {
        updatedPromotions = [...promotions, newPromotion]
      }

      saveDepositPromotions(updatedPromotions)
      setPromotions(updatedPromotions)
      resetForm()
      toast({
        title: "Sucesso!",
        description: editingId ? "Promoção atualizada!" : "Promoção criada!",
        variant: "success",
      })
    } catch (error) {
      console.error("Erro ao salvar promoção:", error)
      toast({
        title: "Erro",
        description: "Erro ao salvar promoção",
        variant: "destructive",
      })
    }
  }

  const handleEdit = (promotion: DepositPromotion) => {
    setEditingId(promotion.id)
    setFormData({
      name: promotion.name,
      minDeposit: promotion.minDeposit,
      bonusAmount: promotion.bonusAmount,
      bonusPercentage: promotion.bonusPercentage,
      description: promotion.description,
      isActive: promotion.isActive,
      isFirstDeposit: promotion.isFirstDeposit || false,
    })
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Tem certeza que deseja excluir esta promoção?")) return

    try {
      const updatedPromotions = promotions.filter((p) => p.id !== id)
      saveDepositPromotions(updatedPromotions)
      setPromotions(updatedPromotions)
      toast({
        title: "Sucesso!",
        description: "Promoção excluída!",
        variant: "success",
      })
    } catch (error) {
      console.error("Erro ao excluir promoção:", error)
      toast({
        title: "Erro",
        description: "Erro ao excluir promoção",
        variant: "destructive",
      })
    }
  }

  const handleToggleActive = async (id: string) => {
    try {
      const updatedPromotions = promotions.map((p) => (p.id === id ? { ...p, isActive: !p.isActive } : p))
      saveDepositPromotions(updatedPromotions)
      setPromotions(updatedPromotions)
      toast({
        title: "Sucesso!",
        description: "Status da promoção atualizado!",
        variant: "success",
      })
    } catch (error) {
      console.error("Erro ao atualizar status:", error)
      toast({
        title: "Erro",
        description: "Erro ao atualizar status",
        variant: "destructive",
      })
    }
  }

  const resetForm = () => {
    setEditingId(null)
    setFormData({
      name: "",
      minDeposit: 0,
      bonusAmount: 0,
      bonusPercentage: 0,
      description: "",
      isActive: true,
      isFirstDeposit: false,
    })
  }

  if (isLoading) {
    return <div className="flex justify-center p-8">Carregando promoções...</div>
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Gift className="h-5 w-5" />
            {editingId ? "Editar Promoção" : "Nova Promoção de Depósito"}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name">Nome da Promoção *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="Ex: Deposite 100 e Ganhe 300"
              />
            </div>
            <div>
              <Label htmlFor="minDeposit">Depósito Mínimo (R$) *</Label>
              <Input
                id="minDeposit"
                type="number"
                value={formData.minDeposit}
                onChange={(e) => setFormData((prev) => ({ ...prev, minDeposit: Number(e.target.value) }))}
                placeholder="100"
              />
            </div>
            <div>
              <Label htmlFor="bonusAmount">Bônus Fixo (R$)</Label>
              <Input
                id="bonusAmount"
                type="number"
                value={formData.bonusAmount}
                onChange={(e) => setFormData((prev) => ({ ...prev, bonusAmount: Number(e.target.value) }))}
                placeholder="200"
              />
            </div>
            <div>
              <Label htmlFor="bonusPercentage">Bônus Percentual (%)</Label>
              <Input
                id="bonusPercentage"
                type="number"
                value={formData.bonusPercentage}
                onChange={(e) => setFormData((prev) => ({ ...prev, bonusPercentage: Number(e.target.value) }))}
                placeholder="200"
              />
            </div>
          </div>
          <div>
            <Label htmlFor="description">Descrição</Label>
            <Input
              id="description"
              value={formData.description}
              onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
              placeholder="Descrição da promoção"
            />
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Switch
                id="isActive"
                checked={formData.isActive}
                onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, isActive: checked }))}
              />
              <Label htmlFor="isActive">Promoção Ativa</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="isFirstDeposit"
                checked={formData.isFirstDeposit}
                onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, isFirstDeposit: !!checked }))}
              />
              <Label htmlFor="isFirstDeposit" className="flex items-center gap-1">
                <Crown className="h-4 w-4 text-amber-500" />
                Apenas Primeiro Depósito
              </Label>
            </div>
          </div>
          <div className="flex gap-2">
            <Button onClick={handleSave} className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              {editingId ? "Atualizar" : "Criar"} Promoção
            </Button>
            {editingId && (
              <Button variant="outline" onClick={resetForm}>
                Cancelar
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Promoções Ativas ({promotions.filter((p) => p.isActive).length})</CardTitle>
        </CardHeader>
        <CardContent>
          {promotions.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">Nenhuma promoção cadastrada ainda.</p>
          ) : (
            <div className="space-y-4">
              {promotions.map((promotion) => (
                <div key={promotion.id} className="border rounded-lg p-4 flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold">{promotion.name}</h3>
                      <Badge variant={promotion.isActive ? "default" : "secondary"}>
                        {promotion.isActive ? "Ativa" : "Inativa"}
                      </Badge>
                      {promotion.isFirstDeposit && (
                        <Badge variant="outline" className="text-amber-600 border-amber-600">
                          <Crown className="h-3 w-3 mr-1" />
                          Primeiro Depósito
                        </Badge>
                      )}
                    </div>
                    <div className="text-sm text-muted-foreground space-y-1">
                      <p>Depósito mínimo: R$ {promotion.minDeposit.toFixed(2)}</p>
                      {promotion.bonusAmount > 0 && <p>Bônus fixo: R$ {promotion.bonusAmount.toFixed(2)}</p>}
                      {promotion.bonusPercentage > 0 && <p>Bônus percentual: {promotion.bonusPercentage}%</p>}
                      {promotion.description && <p>{promotion.description}</p>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={() => handleToggleActive(promotion.id)}>
                      {promotion.isActive ? "Desativar" : "Ativar"}
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleEdit(promotion)}>
                      Editar
                    </Button>
                    <Button variant="destructive" size="sm" onClick={() => handleDelete(promotion.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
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
