"use client"

import { useEffect, useMemo, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { getWheelPrizes, setWheelPrizes, resetWheelPrizesToDefault } from "@/lib/data"
import type { WheelPrize } from "@/lib/types"
import { Plus, Save, RefreshCw, Trash2, Info } from "lucide-react"
import WheelRenderer from "@/components/wheel-renderer"

const HARDER_WHEEL: WheelPrize[] = [
  { id: "r1", label: "R$ 1", amount: 1, chance: 16 },
  { id: "r2", label: "R$ 3", amount: 3, chance: 10 },
  { id: "r3", label: "R$ 8", amount: 8, chance: 5 },
  { id: "r4", label: "R$ 20", amount: 20, chance: 2 },
  { id: "r5", label: "R$ 200", amount: 200, chance: 1 },
  { id: "r6", label: "R$ 1", amount: 1, chance: 16 },
  { id: "r7", label: "R$ 3", amount: 3, chance: 10 },
  { id: "r8", label: "R$ 8", amount: 8, chance: 5 },
  { id: "t1", label: "Tente novamente", amount: 0, chance: 35 },
  { id: "t2", label: "Tente novamente", amount: 0, chance: 35 },
  { id: "s1", label: "Sem prêmio", amount: 0, chance: 40 },
  { id: "s2", label: "Sem prêmio", amount: 0, chance: 40 },
]

export default function WheelManager() {
  const { toast } = useToast()
  const [prizes, setPrizesState] = useState<WheelPrize[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    try {
      const list = getWheelPrizes()
      setPrizesState(list)
    } catch {
      setPrizesState([])
    } finally {
      setLoading(false)
    }
  }, [])

  const totalWeight = useMemo(() => prizes.reduce((sum, p) => sum + Math.max(0, Number(p.chance) || 0), 0), [prizes])

  const handleAdd = () => {
    const n = (prizes?.length || 0) + 1
    setPrizesState((prev) => [
      ...prev,
      { id: `custom-${Date.now()}`, label: `Prêmio ${n}`, amount: 0, chance: 1, imageUrl: "" },
    ])
  }

  const handleChange = (i: number, key: keyof WheelPrize, value: string) => {
    setPrizesState((prev) =>
      prev.map((p, idx) => {
        if (idx !== i) return p
        if (key === "amount" || key === "chance") {
          const num = Number(value)
          return { ...p, [key]: isNaN(num) ? 0 : num }
        }
        return { ...p, [key]: value }
      }),
    )
  }

  const handleDelete = (i: number) => {
    setPrizesState((prev) => prev.filter((_, idx) => idx !== i))
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const cleaned = prizes
        .map((p) => ({
          ...p,
          label: String(p.label || "").trim() || "Sem nome",
          amount: Number(p.amount) || 0,
          chance: Math.max(0, Number(p.chance) || 0),
          imageUrl: (p.imageUrl || "").trim() || undefined,
        }))
        .filter((p) => p.label.length > 0)

      if (cleaned.length === 0) {
        toast({ title: "Nenhum prêmio", description: "Adicione pelo menos um prêmio.", variant: "destructive" })
        return
      }
      const sum = cleaned.reduce((s, p) => s + p.chance, 0)
      if (sum <= 0) {
        toast({
          title: "Pesos inválidos",
          description: "A soma dos pesos (chance) deve ser maior que zero.",
          variant: "destructive",
        })
        return
      }

      setWheelPrizes(cleaned)
      toast({ title: "Prêmios salvos", description: "A roleta foi atualizada com sucesso." })
    } catch (e: any) {
      toast({
        title: "Erro ao salvar",
        description: e?.message || "Tente novamente.",
        variant: "destructive",
      })
    } finally {
      setSaving(false)
    }
  }

  const handleResetClassic = () => {
    resetWheelPrizesToDefault()
    const list = getWheelPrizes()
    setPrizesState(list)
    toast({ title: "Prêmios padrão (clássico) restaurados" })
  }

  const handleResetHard = () => {
    setWheelPrizes(HARDER_WHEEL)
    setPrizesState(HARDER_WHEEL)
    toast({ title: "Prêmios restaurados", description: "Valores menores e mais chance de perda." })
  }

  return (
    <div className="space-y-6">
      <Card className="border-neutral-800 bg-neutral-900 text-neutral-200">
        <CardHeader>
          <CardTitle className="text-neutral-100">Gerenciar Prêmios da Roleta</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-3">
            <Button onClick={handleAdd} className="bg-emerald-600 hover:bg-emerald-700 text-white">
              <Plus className="h-4 w-4 mr-2" /> Adicionar prêmio
            </Button>
            <Button onClick={handleSave} disabled={saving} className="bg-amber-500 hover:bg-amber-600 text-black">
              <Save className="h-4 w-4 mr-2" /> {saving ? "Salvando..." : "Salvar"}
            </Button>
            <Button
              onClick={handleResetClassic}
              variant="outline"
              className="border-neutral-700 bg-neutral-800 text-neutral-200"
            >
              <RefreshCw className="h-4 w-4 mr-2" /> Restaurar clássico
            </Button>
            <Button
              onClick={handleResetHard}
              variant="outline"
              className="border-neutral-700 bg-neutral-800 text-neutral-200"
            >
              <RefreshCw className="h-4 w-4 mr-2" /> Restaurar (difícil)
            </Button>
          </div>

          <p className="text-xs text-neutral-400 flex items-center gap-2">
            <Info className="h-3.5 w-3.5" />
            Chance usa “peso” relativo; quanto maior o número, mais provável cair naquele segmento.
          </p>

          <div className="overflow-x-auto rounded border border-neutral-800">
            <table className="w-full text-sm">
              <thead className="bg-neutral-800 text-neutral-200">
                <tr>
                  <th className="p-2 text-left">Rótulo</th>
                  <th className="p-2 text-left">Valor (R$)</th>
                  <th className="p-2 text-left">Peso (chance)</th>
                  <th className="p-2 text-left">Imagem (URL opcional)</th>
                  <th className="p-2 text-right">Ações</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={5} className="p-4 text-center text-neutral-400">
                      Carregando...
                    </td>
                  </tr>
                ) : prizes.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-4 text-center text-neutral-400">
                      Nenhum prêmio. Clique em “Adicionar prêmio”.
                    </td>
                  </tr>
                ) : (
                  prizes.map((p, i) => (
                    <tr key={p.id} className="border-t border-neutral-800">
                      <td className="p-2">
                        <Label htmlFor={`label-${i}`} className="sr-only">
                          Rótulo
                        </Label>
                        <Input
                          id={`label-${i}`}
                          value={p.label}
                          onChange={(e) => handleChange(i, "label", e.target.value)}
                          className="bg-neutral-800 border-neutral-700 text-neutral-100"
                        />
                      </td>
                      <td className="p-2">
                        <Label htmlFor={`amount-${i}`} className="sr-only">
                          Valor
                        </Label>
                        <Input
                          id={`amount-${i}`}
                          type="number"
                          step="1"
                          value={String(p.amount ?? 0)}
                          onChange={(e) => handleChange(i, "amount", e.target.value)}
                          className="bg-neutral-800 border-neutral-700 text-neutral-100"
                        />
                      </td>
                      <td className="p-2">
                        <Label htmlFor={`chance-${i}`} className="sr-only">
                          Chance
                        </Label>
                        <Input
                          id={`chance-${i}`}
                          type="number"
                          step="1"
                          value={String(p.chance ?? 0)}
                          onChange={(e) => handleChange(i, "chance", e.target.value)}
                          className="bg-neutral-800 border-neutral-700 text-neutral-100"
                        />
                        <div className="text-[10px] text-neutral-400 mt-1">
                          {((Math.max(0, Number(p.chance) || 0) / Math.max(1, totalWeight)) * 100).toFixed(1)}%
                        </div>
                      </td>
                      <td className="p-2">
                        <Label htmlFor={`img-${i}`} className="sr-only">
                          Imagem URL
                        </Label>
                        <Input
                          id={`img-${i}`}
                          placeholder="https://... (opcional)"
                          value={p.imageUrl || ""}
                          onChange={(e) => handleChange(i, "imageUrl", e.target.value)}
                          className="bg-neutral-800 border-neutral-700 text-neutral-100"
                        />
                      </td>
                      <td className="p-2 text-right">
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => handleDelete(i)}
                          className="border-neutral-700 text-neutral-200"
                          aria-label={`Remover ${p.label}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
              {prizes.length > 0 && (
                <tfoot>
                  <tr className="border-t border-neutral-800">
                    <td className="p-2 text-xs text-neutral-400" colSpan={5}>
                      Soma dos pesos: {totalWeight}
                    </td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Pré-visualização */}
      <Card className="border-neutral-800 bg-neutral-900 text-neutral-200">
        <CardHeader>
          <CardTitle className="text-neutral-100">Pré-visualização</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-6">
            <div className="relative w-72 h-72 md:w-80 md:h-80">
              <div className="absolute inset-0">
                {/* Corrigido: usar rotation (não rotationDeg) */}
                <WheelRenderer prizes={prizes} rotation={0} />
              </div>
              {/* Ponteiro lateral opcional se quiser duplicar: já tem no topo do renderer */}
            </div>
            <div className="flex-1 text-sm text-neutral-300">
              Ajuste os pesos para controlar a probabilidade. Para “ficar mais difícil”, aumente os pesos de “Tente
              novamente” e “Sem prêmio” e reduza os dos prêmios.
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
