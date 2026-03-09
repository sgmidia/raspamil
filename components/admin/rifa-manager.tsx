"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { Ticket, Plus, Edit, Trash2, Save, X, ImageIcon } from 'lucide-react'
import { adicionarRifa, atualizarRifa, deletarRifa, carregarRifas } from "@/lib/data"
import ImageUpload from "@/components/image-upload"
import type { Rifa } from "@/lib/types"

interface RifaManagerProps {
  initialRifas: Rifa[]
  onRifaChange: () => void
}

export default function RifaManager({ initialRifas, onRifaChange }: RifaManagerProps) {
  const [rifas, setRifas] = useState<Rifa[]>(initialRifas)
  const [editingRifa, setEditingRifa] = useState<Rifa | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [formData, setFormData] = useState({
    titulo: "",
    descricao: "",
    premio: "",
    valor_numero: "",
    total_tickets: "",
    categoria: "",
    prize_quantity: "1",
    prize_images: [] as string[],
  })
  const { toast } = useToast()

  const resetForm = () => {
    setFormData({
      titulo: "",
      descricao: "",
      premio: "",
      valor_numero: "",
      total_tickets: "",
      categoria: "",
      prize_quantity: "1",
      prize_images: [],
    })
  }

  const handleCreate = () => {
    setIsCreating(true)
    resetForm()
  }

  const handleEdit = (rifa: Rifa) => {
    setEditingRifa(rifa)
    setFormData({
      titulo: rifa.titulo,
      descricao: rifa.descricao || "",
      premio: rifa.premio,
      valor_numero: rifa.valor_numero.toString(),
      total_tickets: rifa.total_tickets.toString(),
      categoria: rifa.categoria || "",
      prize_quantity: (rifa.prize_quantity || 1).toString(),
      prize_images: rifa.prize_images || (rifa.prize_image_url ? [rifa.prize_image_url] : []),
    })
  }

  const handleSave = () => {
    if (!formData.titulo || !formData.premio || !formData.valor_numero || !formData.total_tickets) {
      toast({
        title: "❌ Campos Obrigatórios",
        description: "Por favor, preencha todos os campos obrigatórios.",
        variant: "destructive",
      })
      return
    }

    const prizeQuantity = parseInt(formData.prize_quantity) || 1
    const filteredImages = formData.prize_images.filter((img) => img.trim() !== "")

    const rifaData = {
      titulo: formData.titulo,
      descricao: formData.descricao,
      premio: formData.premio,
      valor_numero: parseFloat(formData.valor_numero),
      total_tickets: parseInt(formData.total_tickets),
      categoria: formData.categoria,
      prize_quantity: prizeQuantity,
      prize_images: filteredImages,
      prize_image_url: filteredImages[0] || "/placeholder.svg?height=200&width=300",
      status: "ativa" as const,
      numero_sorteado: null,
      data_sorteio: null,
      imageUrl: filteredImages[0] || "/placeholder.svg?height=200&width=300",
    }

    try {
      if (editingRifa) {
        const updatedRifa = { ...editingRifa, ...rifaData }
        atualizarRifa(updatedRifa)
        toast({
          title: "✅ Rifa Atualizada!",
          description: "A rifa foi atualizada com sucesso.",
          variant: "success",
        })
      } else {
        adicionarRifa(rifaData)
        toast({
          title: "✅ Rifa Criada!",
          description: "A nova rifa foi criada com sucesso.",
          variant: "success",
        })
      }

      setEditingRifa(null)
      setIsCreating(false)
      resetForm()
      onRifaChange()
      setRifas(carregarRifas())
    } catch {
      toast({
        title: "❌ Erro",
        description: "Não foi possível salvar a rifa.",
        variant: "destructive",
      })
    }
  }

  const handleDelete = (rifaId: string) => {
    if (confirm("Tem certeza que deseja deletar esta rifa?")) {
      try {
        deletarRifa(rifaId)
        toast({
          title: "✅ Rifa Deletada!",
          description: "A rifa foi removida com sucesso.",
          variant: "success",
        })
        onRifaChange()
        setRifas(carregarRifas())
      } catch {
        toast({
          title: "❌ Erro",
          description: "Não foi possível deletar a rifa.",
          variant: "destructive",
        })
      }
    }
  }

  const handleCancel = () => {
    setEditingRifa(null)
    setIsCreating(false)
    resetForm()
  }

  const handleImageChange = (index: number, url: string) => {
    const newImages = [...formData.prize_images]
    newImages[index] = url
    setFormData({ ...formData, prize_images: newImages })
  }

  const prizeQuantity = parseInt(formData.prize_quantity) || 1

  const getStatusBadge = (status: Rifa["status"]) => {
    switch (status) {
      case "ativa":
        return <Badge variant="outline" className="text-success border-success">🟢 Ativa</Badge>
      case "finalizada":
        return <Badge variant="outline" className="text-primary border-primary">✅ Finalizada</Badge>
      case "cancelada":
        return <Badge variant="outline" className="text-destructive border-destructive">❌ Cancelada</Badge>
    }
  }

  return (
    <Card className="neon-card">
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle className="glow-text flex items-center gap-2">
            <Ticket className="h-6 w-6" />
            🎯 Gerenciamento de Rifas
          </CardTitle>
          <Button onClick={handleCreate} className="neon-button">
            <Plus className="h-4 w-4 mr-2" />
            Nova Rifa
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {(isCreating || editingRifa) && (
          <Card className="neon-card border-primary/30 mb-6">
            <CardHeader>
              <CardTitle className="text-primary">{editingRifa ? "✏️ Editar Rifa" : "➕ Nova Rifa"}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="titulo">Título *</Label>
                  <Input
                    id="titulo"
                    value={formData.titulo}
                    onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
                    placeholder="Ex: Rifa do iPhone 15"
                    className="neon-input"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="categoria">Categoria</Label>
                  <Select value={formData.categoria} onValueChange={(value) => setFormData({ ...formData, categoria: value })}>
                    <SelectTrigger className="neon-input">
                      <SelectValue placeholder="Selecione uma categoria" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="eletronico">📱 Eletrônico</SelectItem>
                      <SelectItem value="veiculo">🚗 Veículo</SelectItem>
                      <SelectItem value="pix">💰 PIX</SelectItem>
                      <SelectItem value="casa">🏠 Casa e Decoração</SelectItem>
                      <SelectItem value="viagem">✈️ Viagem</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="descricao">Descrição</Label>
                <Textarea
                  id="descricao"
                  value={formData.descricao}
                  onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                  placeholder="Descrição detalhada da rifa..."
                  className="neon-input"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="premio">Prêmio *</Label>
                  <Input
                    id="premio"
                    value={formData.premio}
                    onChange={(e) => setFormData({ ...formData, premio: e.target.value })}
                    placeholder="Ex: iPhone 15 Pro Max"
                    className="neon-input"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="valor_numero">Valor por Número *</Label>
                  <Input
                    id="valor_numero"
                    type="number"
                    step="0.01"
                    value={formData.valor_numero}
                    onChange={(e) => setFormData({ ...formData, valor_numero: e.target.value })}
                    placeholder="10.00"
                    className="neon-input"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="total_tickets">Total de Números *</Label>
                  <Input
                    id="total_tickets"
                    type="number"
                    value={formData.total_tickets}
                    onChange={(e) => setFormData({ ...formData, total_tickets: e.target.value })}
                    placeholder="1000"
                    className="neon-input"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="prize_quantity">Quantidade de Prêmios</Label>
                <Input
                  id="prize_quantity"
                  type="number"
                  min="1"
                  max="20"
                  value={formData.prize_quantity}
                  onChange={(e) => setFormData({ ...formData, prize_quantity: e.target.value })}
                  placeholder="1"
                  className="neon-input"
                />
                <p className="text-xs text-muted-foreground">Defina quantos prêmios esta rifa possui (máximo 20)</p>
              </div>

              {/* Upload de imagens */}
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <ImageIcon className="h-5 w-5 text-primary" />
                  <Label className="text-primary font-bold">
                    Imagens dos Prêmios ({prizeQuantity} {prizeQuantity === 1 ? "imagem" : "imagens"})
                  </Label>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {Array.from({ length: prizeQuantity }, (_, index) => (
                    <div key={index} className="neon-card p-3 border-primary/20">
                      <Label className="text-sm font-medium mb-2 block">🏆 Prêmio {index + 1}</Label>
                      <ImageUpload
                        onImageUpload={(url) => handleImageChange(index, url)}
                        currentImage={formData.prize_images[index] || ""}
                        className="w-full h-32"
                      />
                    </div>
                  ))}
                </div>

                {formData.prize_images.filter((img) => img.trim() !== "").length > 0 && (
                  <div className="neon-card p-3 border-success/20">
                    <p className="text-sm text-success mb-2">
                      ✅ Preview das Imagens ({formData.prize_images.filter((img) => img.trim() !== "").length} carregadas)
                    </p>
                    <div className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2">
                      {formData.prize_images
                        .filter((img) => img.trim() !== "")
                        .map((img, index) => (
                          <img
                            key={index}
                            src={img || "/placeholder.svg"}
                            alt={`Prêmio ${index + 1}`}
                            className="w-16 h-16 object-cover rounded border border-success/30"
                          />
                        ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-2">
                <Button onClick={handleSave} className="neon-button">
                  <Save className="h-4 w-4 mr-2" />
                  {editingRifa ? "Atualizar" : "Criar"} Rifa
                </Button>
                <Button onClick={handleCancel} variant="outline">
                  <X className="h-4 w-4 mr-2" />
                  Cancelar
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="space-y-4">
          <p className="text-muted-foreground">
            Total de rifas: <span className="font-bold text-primary">{rifas.length}</span>
          </p>

          {rifas.length === 0 ? (
            <div className="text-center py-8">
              <Ticket className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">Nenhuma rifa cadastrada ainda.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {rifas.map((rifa) => (
                <Card key={rifa.id} className="neon-card border-border/20">
                  <CardContent className="p-4">
                    <div className="space-y-3">
                      <div className="flex justify-between items-start">
                        <h3 className="font-bold text-primary line-clamp-2">{rifa.titulo}</h3>
                        {getStatusBadge(rifa.status)}
                      </div>

                      <div className="space-y-1 text-sm">
                        <p>
                          <strong>Prêmio:</strong> {rifa.premio}
                        </p>
                        <p>
                          <strong>Valor:</strong> R$ {rifa.valor_numero.toFixed(2)}
                        </p>
                        <p>
                          <strong>Total de números:</strong> {rifa.total_tickets}
                        </p>
                        <p>
                          <strong>Categoria:</strong> {rifa.categoria || "Não definida"}
                        </p>
                        {rifa.prize_images && rifa.prize_images.length > 0 && (
                          <p>
                            <strong>Imagens:</strong> {rifa.prize_images.length} foto
                            {rifa.prize_images.length !== 1 ? "s" : ""}
                          </p>
                        )}
                      </div>

                      {rifa.prize_images && rifa.prize_images.length > 0 && (
                        <div className="space-y-2">
                          <p className="text-xs text-muted-foreground">🖼️ Imagens dos prêmios:</p>
                          <div className="grid grid-cols-4 gap-1">
                            {rifa.prize_images.slice(0, 4).map((img, index) => (
                              <img
                                key={index}
                                src={img || "/placeholder.svg"}
                                alt={`Prêmio ${index + 1}`}
                                className="w-12 h-12 object-cover rounded border border-primary/20"
                              />
                            ))}
                            {rifa.prize_images.length > 4 && (
                              <div className="w-12 h-12 bg-primary/10 border border-primary/20 rounded flex items-center justify-center">
                                <span className="text-xs text-primary">+{rifa.prize_images.length - 4}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      <div className="flex gap-2">
                        <Button onClick={() => handleEdit(rifa)} size="sm" variant="outline" className="flex-1">
                          <Edit className="h-4 w-4 mr-1" />
                          Editar
                        </Button>
                        <Button onClick={() => handleDelete(rifa.id)} size="sm" variant="destructive">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
