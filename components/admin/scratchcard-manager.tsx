"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"
import ImageUpload from "@/components/image-upload"
import type { Raspadinha, Prize, PrizeGatingMode } from "@/lib/types"
import { adicionarRaspadinha, atualizarRaspadinha, deletarRaspadinha } from "@/lib/data"
import { DollarSign, Gem, Tag, PlusCircle, MinusCircle, ImageIcon, Settings2 } from "lucide-react"

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9)
}

interface ScratchcardManagerProps {
  initialScratchcards: Raspadinha[]
  onScratchcardChange: () => void
}

const gatingLabels: Record<PrizeGatingMode, string> = {
  base: "Base (chance fixa)",
  "deposit-chance": "Por Depósito (chance +%)",
  sequence: "Sequência por Depósito",
}

export default function ScratchcardManager({ initialScratchcards, onScratchcardChange }: ScratchcardManagerProps) {
  const { toast } = useToast()
  const [scratchcards, setScratchcards] = useState<Raspadinha[]>(initialScratchcards)
  const [currentScratchcard, setCurrentScratchcard] = useState<Partial<Raspadinha> | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    setScratchcards(initialScratchcards)
  }, [initialScratchcards])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target
    setCurrentScratchcard((prev) => ({ ...prev, [id]: value }))
  }

  const handleNumberInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target
    setCurrentScratchcard((prev) => ({ ...prev, [id]: Number(value) }))
  }

  const handleSwitchChange = (checked: boolean) => {
    setCurrentScratchcard((prev) => ({ ...prev, ativa: checked }))
  }

  const handleImageUploadSuccess = (url: string) => {
    setCurrentScratchcard((prev) => ({ ...prev, imageUrl: url }))
  }

  const updatePrize = (index: number, patch: Partial<Prize>) => {
    setCurrentScratchcard((prev) => {
      const prizes = [...(prev?.prizes || [])]
      prizes[index] = { ...prizes[index], ...patch }
      return { ...prev, prizes }
    })
  }

  const handlePrizeChange = (index: number, field: keyof Prize, value: string | number) => {
    if (
      field === "amount" ||
      field === "chance" ||
      field === "perUnitChancePercent" ||
      field === "depositUnit" ||
      field === "sequenceUnitAmount" ||
      field === "sequenceCycle" ||
      field === "sequenceWins"
    ) {
      updatePrize(index, { [field]: Number(value) } as any)
    } else {
      updatePrize(index, { [field]: value as any })
    }
  }

  const handlePrizeImageUploadSuccess = (index: number, url: string) => {
    updatePrize(index, { imageUrl: url })
  }

  const handleAddPrize = () => {
    setCurrentScratchcard((prev) => ({
      ...prev,
      prizes: [
        ...(prev?.prizes || []),
        {
          id: generateId(), // Usando generateId() em vez de uuidv4()
          description: "",
          amount: 0,
          chance: 0,
          imageUrl: undefined,
          gatingMode: "base",
          depositUnit: 100,
          perUnitChancePercent: 1,
          sequenceUnitAmount: 50,
          sequenceCycle: 10,
          sequenceWins: 2,
        } as Prize,
      ],
    }))
  }

  const handleRemovePrize = (index: number) => {
    setCurrentScratchcard((prev) => ({
      ...prev,
      prizes: (prev?.prizes || []).filter((_, i) => i !== index),
    }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!currentScratchcard?.tipo || currentScratchcard?.valor == null || !currentScratchcard?.prizes?.length) {
      toast({
        title: "Campos obrigatórios",
        description: "Tipo, Valor e pelo menos um Prêmio são obrigatórios.",
        variant: "warning",
      })
      return
    }

    const invalidPrizes = currentScratchcard.prizes.some((p) => {
      const baseOk = !!p.description && p.amount >= 0 && p.chance >= 0 && p.chance <= 1
      if (!baseOk) return true
      if (p.gatingMode === "deposit-chance") {
        return !p.depositUnit || p.depositUnit <= 0 || p.perUnitChancePercent == null || p.perUnitChancePercent < 0
      }
      if (p.gatingMode === "sequence") {
        return (
          !p.sequenceUnitAmount ||
          p.sequenceUnitAmount <= 0 ||
          !p.sequenceCycle ||
          p.sequenceCycle <= 0 ||
          p.sequenceWins == null ||
          p.sequenceWins < 0 ||
          p.sequenceWins > p.sequenceCycle
        )
      }
      return false
    })

    if (invalidPrizes) {
      toast({
        title: "Prêmios inválidos",
        description:
          "Revise: descrição obrigatória; valor >= 0; chance 0–1; Depósito: unidade R$ e % por unidade; Sequência: R$ por ciclo, jogadas por ciclo e vitórias por ciclo válidas.",
        variant: "destructive",
      })
      return
    }

    setLoading(true)
    try {
      if (currentScratchcard.id) {
        atualizarRaspadinha(currentScratchcard as Raspadinha)
        toast({ title: "Sucesso", description: "Raspadinha atualizada!" })
      } else {
        adicionarRaspadinha(currentScratchcard as Omit<Raspadinha, "id" | "created_at" | "updated_at">)
        toast({ title: "Sucesso", description: "Raspadinha criada!" })
      }
      setCurrentScratchcard(null)
      onScratchcardChange()
    } catch (err) {
      console.error(err)
      toast({ title: "Erro", description: "Falha ao salvar raspadinha.", variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (sc: Raspadinha) => setCurrentScratchcard(sc)

  const handleDelete = (id: string) => {
    if (!confirm("Tem certeza que deseja deletar esta raspadinha?")) return
    setLoading(true)
    try {
      deletarRaspadinha(id)
      toast({ title: "Sucesso", description: "Raspadinha deletada!" })
      onScratchcardChange()
    } catch (err) {
      console.error(err)
      toast({ title: "Erro", description: "Falha ao deletar raspadinha.", variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="mb-6 text-center text-3xl font-bold glow-text">Gerenciamento de Raspadinhas</h1>

      <Card className="mb-8 neon-card">
        <CardHeader>
          <CardTitle className="glow-text">
            {currentScratchcard?.id ? "Editar Raspadinha" : "Criar Nova Raspadinha"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="tipo">Tipo (Nome)</Label>
                <Input id="tipo" value={currentScratchcard?.tipo || ""} onChange={handleInputChange} required />
              </div>
              <div>
                <Label htmlFor="categoria">Categoria</Label>
                <Input
                  id="categoria"
                  value={currentScratchcard?.categoria || ""}
                  onChange={handleInputChange}
                  placeholder="Ex: pix, cosmeticos"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="valor">Valor da Raspadinha (R$)</Label>
                <Input
                  id="valor"
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={currentScratchcard?.valor ?? ""}
                  onChange={handleNumberInputChange}
                  required
                />
              </div>
              <div>
                <Label>Imagem da Raspadinha</Label>
                <ImageUpload
                  onUploadSuccess={handleImageUploadSuccess}
                  initialImageUrl={currentScratchcard?.imageUrl}
                  label="Imagem de Fundo da Raspadinha"
                />
              </div>
            </div>

            <div className="space-y-3 border p-4 rounded-md border-primary/20">
              <h3 className="text-lg font-semibold text-primary flex items-center gap-2">
                <Gem className="h-5 w-5" /> Prêmios Possíveis
              </h3>

              {currentScratchcard?.prizes?.map((prize, index) => (
                <div key={prize.id || index} className="grid grid-cols-1 gap-3">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-end">
                    <div className="lg:col-span-3">
                      <Label htmlFor={`prize-description-${index}`}>Descrição</Label>
                      <Input
                        id={`prize-description-${index}`}
                        value={prize.description}
                        onChange={(e) => handlePrizeChange(index, "description", e.target.value)}
                        placeholder="Ex.: iPhone 15 Pro, Moto, Carro, Kit Panela..."
                        required
                      />
                    </div>

                    <div className="lg:col-span-2">
                      <Label htmlFor={`prize-amount-${index}`}>Valor (R$)</Label>
                      <Input
                        id={`prize-amount-${index}`}
                        type="number"
                        step="0.01"
                        min="0"
                        value={prize.amount}
                        onChange={(e) => handlePrizeChange(index, "amount", e.target.value)}
                        placeholder="0 para item não monetário"
                        required
                      />
                    </div>

                    <div className="lg:col-span-2">
                      <Label htmlFor={`prize-chance-${index}`}>Chance base (0.0 - 1.0)</Label>
                      <Input
                        id={`prize-chance-${index}`}
                        type="number"
                        step="0.01"
                        min="0"
                        max="1"
                        value={prize.chance}
                        onChange={(e) => handlePrizeChange(index, "chance", e.target.value)}
                        placeholder="Ex.: 0.10 para 10%"
                        required
                      />
                    </div>

                    <div className="lg:col-span-4">
                      <div className="flex items-center justify-between">
                        <Label>Imagem do Prêmio (opcional)</Label>
                        {prize.imageUrl ? (
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <ImageIcon className="h-3 w-3" />
                            {"Imagem adicionada"}
                          </span>
                        ) : null}
                      </div>
                      <ImageUpload
                        onUploadSuccess={(url) => handlePrizeImageUploadSuccess(index, url)}
                        initialImageUrl={prize.imageUrl}
                        label="Upload da imagem do prêmio"
                      />
                    </div>

                    <div className="lg:col-span-1">
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        onClick={() => handleRemovePrize(index)}
                        className="w-full"
                        title="Remover prêmio"
                      >
                        <MinusCircle className="h-4 w-4" />
                        <span className="sr-only">Remover Prêmio</span>
                      </Button>
                    </div>
                  </div>

                  <div className="rounded-md border border-border/50 p-3 bg-muted/30">
                    <div className="flex items-center gap-2 mb-2">
                      <Settings2 className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">Regra de ganho</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div>
                        <Label className="text-xs">Modo</Label>
                        <select
                          className="w-full h-9 rounded-md border bg-background px-3 text-sm"
                          value={prize.gatingMode || "base"}
                          onChange={(e) => handlePrizeChange(index, "gatingMode", e.target.value)}
                        >
                          <option value="base">{gatingLabels.base}</option>
                          <option value="deposit-chance">{gatingLabels["deposit-chance"]}</option>
                          <option value="sequence">{gatingLabels.sequence}</option>
                        </select>
                      </div>

                      {prize.gatingMode === "deposit-chance" && (
                        <>
                          <div>
                            <Label className="text-xs">R$ por unidade</Label>
                            <Input
                              type="number"
                              min="1"
                              step="1"
                              value={prize.depositUnit ?? 100}
                              onChange={(e) => handlePrizeChange(index, "depositUnit", e.target.value)}
                            />
                          </div>
                          <div>
                            <Label className="text-xs">% por unidade</Label>
                            <Input
                              type="number"
                              min="0"
                              step="0.1"
                              value={prize.perUnitChancePercent ?? 1}
                              onChange={(e) => handlePrizeChange(index, "perUnitChancePercent", e.target.value)}
                            />
                          </div>
                        </>
                      )}

                      {prize.gatingMode === "sequence" && (
                        <>
                          <div>
                            <Label className="text-xs">R$ por ciclo</Label>
                            <Input
                              type="number"
                              min="1"
                              step="1"
                              value={prize.sequenceUnitAmount ?? 50}
                              onChange={(e) => handlePrizeChange(index, "sequenceUnitAmount", e.target.value)}
                            />
                          </div>
                          <div>
                            <Label className="text-xs">Jogadas por ciclo</Label>
                            <Input
                              type="number"
                              min="1"
                              step="1"
                              value={prize.sequenceCycle ?? 10}
                              onChange={(e) => handlePrizeChange(index, "sequenceCycle", e.target.value)}
                            />
                          </div>
                          <div>
                            <Label className="text-xs">Vitórias por ciclo</Label>
                            <Input
                              type="number"
                              min="0"
                              step="1"
                              value={prize.sequenceWins ?? 2}
                              onChange={(e) => handlePrizeChange(index, "sequenceWins", e.target.value)}
                            />
                          </div>
                        </>
                      )}
                    </div>

                    <p className="mt-2 text-xs text-muted-foreground">
                      Depósito: para cada unidade, soma-se % à chance base. Sequência: para cada{" "}
                      {prize.sequenceUnitAmount ?? 50} R$ depositados, inicia um ciclo com {prize.sequenceCycle ?? 10}{" "}
                      jogadas e {prize.sequenceWins ?? 2} vitórias fixas.
                    </p>
                  </div>
                </div>
              ))}

              <Button type="button" variant="outline" onClick={handleAddPrize} className="w-full bg-transparent">
                <PlusCircle className="h-4 w-4 mr-2" /> Adicionar Prêmio
              </Button>
            </div>

            <div className="flex items-center space-x-2">
              <Switch id="ativa" checked={currentScratchcard?.ativa ?? true} onCheckedChange={handleSwitchChange} />
              <Label htmlFor="ativa">Ativa</Label>
            </div>

            <div className="flex gap-2">
              <Button type="submit" disabled={loading} className="neon-button">
                {loading ? "Salvando..." : "Salvar Raspadinha"}
              </Button>
              {currentScratchcard?.id && (
                <Button type="button" variant="outline" onClick={() => setCurrentScratchcard(null)}>
                  Cancelar Edição
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      <h2 className="mb-4 text-2xl font-bold glow-text">Raspadinhas Existentes</h2>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {scratchcards.map((scratchcard) => (
          <Card key={scratchcard.id} className="neon-card">
            <CardHeader>
              <CardTitle className="glow-text">{scratchcard.tipo}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {scratchcard.imageUrl && (
                <img
                  src={scratchcard.imageUrl || "/placeholder.svg?height=128&width=512&query=fundo%20raspadinha"}
                  alt={scratchcard.tipo}
                  className="h-32 w-full object-cover rounded-md mb-2"
                />
              )}

              <p className="text-sm flex items-center gap-1">
                <DollarSign className="h-4 w-4 text-primary" /> Valor: R$ {scratchcard.valor.toFixed(2)}
              </p>
              <p className="text-sm flex items-center gap-1">
                <Tag className="h-4 w-4 text-muted-foreground" /> Categoria: {scratchcard.categoria || "N/A"}
              </p>
              <p className="text-sm">Status: {scratchcard.ativa ? "Ativa" : "Inativa"}</p>

              <div className="mt-2">
                <h4 className="font-semibold text-sm text-primary">Prêmios:</h4>
                {scratchcard.prizes && scratchcard.prizes.length > 0 ? (
                  <ul className="list-disc list-inside text-xs text-muted-foreground space-y-1">
                    {scratchcard.prizes.map((prize) => (
                      <li key={prize.id} className="flex items-center gap-2">
                        {prize.imageUrl ? (
                          <img
                            src={prize.imageUrl || "/placeholder.svg"}
                            alt={prize.description}
                            className="h-6 w-6 rounded object-cover"
                          />
                        ) : (
                          <ImageIcon className="h-4 w-4 opacity-40" />
                        )}
                        <span className="font-medium">{prize.description}</span>
                        <span>{prize.amount > 0 ? `(R$ ${prize.amount.toFixed(2)})` : "(Item)"}</span>
                        <span className="ml-auto">
                          {prize.gatingMode === "sequence"
                            ? "Sequência"
                            : prize.gatingMode === "deposit-chance"
                              ? `Depósito +${prize.perUnitChancePercent ?? 1}%/${prize.depositUnit ?? 100}R$`
                              : `${(prize.chance * 100).toFixed(0)}%`}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-muted-foreground">Nenhum prêmio configurado.</p>
                )}
              </div>

              <div className="flex gap-2 mt-4">
                <Button variant="outline" size="sm" onClick={() => handleEdit(scratchcard)}>
                  Editar
                </Button>
                <Button variant="destructive" size="sm" onClick={() => handleDelete(scratchcard.id)}>
                  Deletar
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
