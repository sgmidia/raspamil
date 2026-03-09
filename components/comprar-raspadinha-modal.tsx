"use client"

import type React from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"
import { Info, DollarSign, Gem, Hash } from "lucide-react"
import type { Raspadinha } from "@/lib/types"
import { useEffect, useMemo, useState } from "react"

interface ComprarRaspadinhaModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: (quantity: number) => void
  raspadinha: Raspadinha
  userBalance: number
}

export default function ComprarRaspadinhaModal({
  isOpen,
  onClose,
  onConfirm,
  raspadinha,
  userBalance,
}: ComprarRaspadinhaModalProps) {
  const { toast } = useToast()
  const [qty, setQty] = useState<number>(1)

  // Resetar quantidade sempre que abrir o modal
  useEffect(() => {
    if (isOpen) setQty(1)
  }, [isOpen])

  const unitValue = raspadinha?.valor ?? 0
  const totalCost = useMemo(() => unitValue * (qty || 0), [unitValue, qty])
  const insufficient = userBalance < totalCost || qty < 1

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault()
    if (insufficient) {
      toast({
        title: "Saldo Insuficiente",
        description: `Total: R$ ${totalCost.toFixed(2)} — Seu saldo atual é R$ ${userBalance.toFixed(2)}.`,
        variant: "destructive",
      })
      return
    }
    onConfirm(qty)
  }

  const maxPrize =
    Array.isArray(raspadinha?.prizes) && raspadinha.prizes.length > 0
      ? raspadinha.prizes.reduce((max, prize) => Math.max(max, prize.amount || 0), 0)
      : 0

  const titleId = "comprar-raspadinha-title"
  const descId = "comprar-raspadinha-desc"

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogContent
        aria-labelledby={titleId}
        aria-describedby={descId}
        className="
          sm:max-w-[520px]
          max-h-[85dvh] sm:max-h-[82dvh]
          p-0
          /* Subir um pouco em telas médias/grandes */
          md:translate-y-0 md:-translate-y-[10vh] lg:-translate-y-[12vh]
          /* Layout de 3 linhas: header, body, footer */
          grid grid-rows-[auto,1fr,auto]
          overflow-hidden
        "
      >
        {/* Cabeçalho - linha 1 */}
        <div className="border-b bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <DialogHeader className="px-4 py-3">
            <DialogTitle id={titleId}>Comprar Raspadinha: {raspadinha?.tipo ?? "—"}</DialogTitle>
            <DialogDescription id={descId} className="text-sm text-muted-foreground">
              Selecione a quantidade e confirme a compra. Você poderá revelar logo em seguida.
            </DialogDescription>
          </DialogHeader>
        </div>

        {/* Corpo rolável - linha 2 */}
        <form onSubmit={handleConfirm} className="contents">
          <div className="row-start-2 row-end-3 overflow-auto p-4 space-y-4">
            <div className="flex items-center space-x-4 rounded-md bg-blue-50 p-3 text-blue-700">
              <Info className="h-5 w-5" />
              <p className="text-sm">
                Valor unitário: <span className="font-semibold">R$ {unitValue.toFixed(2)}</span>
              </p>
            </div>

            <div className="flex items-center space-x-4 rounded-md bg-slate-50 p-3">
              <Hash className="h-5 w-5 text-slate-600" />
              <div className="flex-1">
                <label htmlFor="qty" className="text-sm text-muted-foreground">
                  Quantidade
                </label>
                <Input
                  id="qty"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  type="number"
                  min={1}
                  step={1}
                  value={qty}
                  onChange={(e) => setQty(Math.max(1, Number.parseInt(e.target.value || "1", 10)))}
                />
              </div>
            </div>

            {maxPrize > 0 && (
              <div className="flex items-center space-x-4 rounded-md bg-yellow-50 p-3 text-yellow-700">
                <Gem className="h-5 w-5" />
                <p className="text-sm">
                  Prêmio Máximo: <span className="font-semibold">R$ {maxPrize.toFixed(2)}</span>
                </p>
              </div>
            )}

            <div className="flex items-center justify-between rounded-md bg-green-50 p-3 text-green-700">
              <div className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                <p className="text-sm">
                  Seu saldo: <span className="font-semibold">R$ {userBalance.toFixed(2)}</span>
                </p>
              </div>
              <p className="text-sm">
                Total: <span className="font-semibold">R$ {totalCost.toFixed(2)}</span>
              </p>
            </div>

            {insufficient && (
              <p className="text-red-500 text-sm">Saldo insuficiente para esta compra na quantidade selecionada.</p>
            )}
          </div>

          {/* Rodapé fixo - linha 3 */}
          <div className="row-start-3 row-end-4 border-t bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4 py-3 pb-[max(0px,env(safe-area-inset-bottom))]">
            <DialogFooter className="gap-2 sm:gap-3">
              <Button type="button" variant="outline" onClick={onClose} className="w-full sm:w-auto bg-transparent">
                Cancelar
              </Button>
              <Button type="submit" disabled={insufficient} className="w-full sm:w-auto">
                Confirmar Compra
              </Button>
            </DialogFooter>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
