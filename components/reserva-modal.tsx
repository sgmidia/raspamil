"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/components/ui/use-toast"
import type { Numero, Rifa, User, UserRaspadinha, Raspadinha } from "@/lib/types"
import { Loader2, Info, DollarSign, UserIcon } from "lucide-react"

interface ReservaModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: (newUserRaspadinha: UserRaspadinha | null, raspadinhaConfig: Raspadinha | null) => void
  selectedNumeros: Numero[] // Alterado para array de números selecionados
  rifa: Rifa
  user: User | null
}

export default function ReservaModal({ isOpen, onClose, onSuccess, selectedNumeros, rifa, user }: ReservaModalProps) {
  const [nomeComprador, setNomeComprador] = useState(user?.username || "")
  const [telefoneComprador, setTelefoneComprador] = useState(user?.phone || "") // Corrigido: inicializa com user.phone
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose()
      }
    }

    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown)
    }

    return () => {
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [isOpen, onClose])

  // Atualiza nome e telefone se o usuário mudar (ex: login/logout)
  useEffect(() => {
    setNomeComprador(user?.username || "")
    setTelefoneComprador(user?.phone || "")
  }, [user])

  const formatNumero = (num: number) => num.toString().padStart(3, "0")

  const formatTelefone = (value: string) => {
    const numbers = value.replace(/\D/g, "")
    if (numbers.length <= 11) {
      return numbers.replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3")
    }
    return value
  }

  const handleTelefoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatTelefone(e.target.value)
    setTelefoneComprador(formatted)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    // Corrigido: Validação de campos obrigatórios apenas para usuários NÃO logados
    if (!user && (!nomeComprador.trim() || !telefoneComprador.trim())) {
      toast({
        title: "Campos Obrigatórios",
        description: "Por favor, preencha seu nome e telefone.",
        variant: "destructive",
      })
      setLoading(false)
      return
    }

    if (selectedNumeros.length === 0) {
      toast({
        title: "Nenhum Número Selecionado",
        description: "Por favor, selecione pelo menos um número para comprar.",
        variant: "destructive",
      })
      setLoading(false)
      return
    }

    try {
      const response = await fetch("/api/reservar", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          rifaId: rifa.id,
          selectedNumeroValues: selectedNumeros.map((n) => n.numero), // Envia apenas os valores dos números
          userId: user?.id,
          nomeComprador: nomeComprador.trim(),
          telefoneComprador: telefoneComprador.trim(),
        }),
      })

      const data = await response.json()

      if (response.ok) {
        toast({
          title: "Sucesso!",
          description: data.message,
          variant: "success",
        })
        onSuccess(data.newUserRaspadinha, data.raspadinhaConfig)
      } else {
        toast({
          title: "Erro na Compra",
          description: data.error || "Não foi possível comprar os números.",
          variant: "destructive",
        })
      }
    } catch (error: any) {
      console.error("Erro ao enviar compra:", error)
      toast({
        title: "Erro",
        description: error.message || "Ocorreu um erro inesperado. Tente novamente.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  const totalValue = rifa.valor_numero * selectedNumeros.length

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Confirmar Compra de {selectedNumeros.length} Número(s)</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="grid gap-4 py-4">
          <div className="flex items-center space-x-4 rounded-md bg-blue-50 p-3 text-blue-700">
            <Info className="h-5 w-5" />
            <p className="text-sm">
              Rifa: <span className="font-semibold">{rifa.titulo}</span>
            </p>
          </div>
          <div className="flex items-center space-x-4 rounded-md bg-green-50 p-3 text-green-700">
            <DollarSign className="h-5 w-5" />
            <p className="text-sm">
              Valor por número: <span className="font-semibold">R$ {rifa.valor_numero.toFixed(2)}</span>
            </p>
          </div>

          <div className="flex items-center space-x-4 rounded-md bg-purple-50 p-3 text-purple-700 font-semibold">
            <DollarSign className="h-5 w-5" />
            <p className="text-sm">
              Valor Total: <span className="font-semibold">R$ {totalValue.toFixed(2)}</span>
            </p>
          </div>

          <div className="text-sm text-muted-foreground">
            Números selecionados:{" "}
            <span className="font-semibold">{selectedNumeros.map((n) => formatNumero(n.numero)).join(", ")}</span>
          </div>

          {!user && (
            <>
              <p className="text-sm text-muted-foreground">
                Você não está logado. Por favor, preencha seus dados para continuar.
              </p>
              <div>
                <Label htmlFor="nomeComprador">Seu Nome</Label>
                <Input
                  id="nomeComprador"
                  value={nomeComprador}
                  onChange={(e) => setNomeComprador(e.target.value)}
                  placeholder="Nome completo"
                  required
                />
              </div>
              <div>
                <Label htmlFor="telefoneComprador">Seu Telefone</Label>
                <Input
                  id="telefoneComprador"
                  type="tel"
                  value={telefoneComprador}
                  onChange={handleTelefoneChange}
                  placeholder="(XX) XXXXX-XXXX"
                  required
                />
              </div>
            </>
          )}
          {user && (
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center space-x-2">
                <UserIcon className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Logado como: {user.username}</span>
              </div>
              <div className="flex items-center space-x-2">
                <DollarSign className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Seu saldo: R$ {user.balance.toFixed(2)}</span>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
              Cancelar
            </Button>
            {user && user.balance < totalValue ? (
              <Button
                type="button"
                onClick={() => {
                  onClose()
                  window.location.href = "/depositar"
                }}
                className="neon-button"
              >
                💰 Depositar Fundos
              </Button>
            ) : (
              <Button type="submit" disabled={loading || (user && user.balance < totalValue)}>
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Confirmando...
                  </>
                ) : (
                  "Confirmar Compra"
                )}
              </Button>
            )}
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
