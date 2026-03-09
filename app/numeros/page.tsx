"use client"

import { useState, useEffect } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { carregarNumerosDaRifa, getRifaById, rasparRaspadinhaLocal } from "@/lib/data"
import type { Numero, Rifa, UserRaspadinha, Raspadinha } from "@/lib/types"
import NumeroGrid from "@/components/numero-grid"
import ReservaModal from "@/components/reserva-modal"
import { useAuth } from "@/hooks/use-auth"
import { useToast } from "@/hooks/use-toast"
import { Loader2, ArrowLeft } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import RaspadinhaInterativa from "@/components/raspadinha-interativa"
import { Button } from "@/components/ui/button"

export default function NumerosPage() {
  const searchParams = useSearchParams()
  const rifaId = searchParams.get("rifaId")
  const { user, loading: authLoading, refreshUser } = useAuth()
  const { toast } = useToast()
  const router = useRouter()

  const [rifa, setRifa] = useState<Rifa | null>(null)
  const [numeros, setNumeros] = useState<Numero[]>([])
  const [loading, setLoading] = useState(true)
  const [isReservaModalOpen, setIsReservaModalOpen] = useState(false)
  const [selectedNumeros, setSelectedNumeros] = useState<Numero[]>([])

  const [isInteractiveModalOpen, setIsInteractiveModalOpen] = useState(false)
  const [userBoughtRaspadinha, setUserBoughtRaspadinha] = useState<UserRaspadinha | null>(null)
  const [selectedScratchcardConfig, setSelectedScratchcardConfig] = useState<Raspadinha | null>(null)

  useEffect(() => {
    if (!rifaId) {
      setLoading(false)
      toast({
        title: "Erro",
        description: "ID da rifa não fornecido.",
        variant: "destructive",
      })
      return
    }

    const fetchData = async () => {
      setLoading(true)
      const fetchedRifa = getRifaById(rifaId)
      if (fetchedRifa) {
        setRifa(fetchedRifa)
        const fetchedNumeros = carregarNumerosDaRifa(rifaId)
        setNumeros(fetchedNumeros)
      } else {
        toast({
          title: "Erro",
          description: "Rifa não encontrada.",
          variant: "destructive",
        })
      }
      setLoading(false)
    }

    fetchData()
  }, [rifaId, toast])

  const handleNumeroToggle = (numero: Numero) => {
    if (numero.status === "disponivel") {
      setSelectedNumeros((prevSelected) => {
        if (prevSelected.some((n) => n.id === numero.id)) {
          return prevSelected.filter((n) => n.id !== numero.id)
        } else {
          return [...prevSelected, numero]
        }
      })
    } else {
      toast({
        title: "Número Indisponível",
        description: `Este número já está ${numero.status}.`,
        variant: "warning",
      })
    }
  }

  const handleOpenReservaModal = () => {
    if (selectedNumeros.length === 0) {
      toast({
        title: "Nenhum Número Selecionado",
        description: "Por favor, selecione pelo menos um número para comprar.",
        variant: "warning",
      })
      return
    }
    setIsReservaModalOpen(true)
  }

  const handleReservaSuccess = (newUserRaspadinha: UserRaspadinha | null, raspadinhaConfig: Raspadinha | null) => {
    setIsReservaModalOpen(false)
    setSelectedNumeros([])
    if (rifaId) {
      setNumeros(carregarNumerosDaRifa(rifaId))
    }

    let toastDescription = "Seu(s) número(s) foi(ram) comprado(s) com sucesso."
    if (newUserRaspadinha && raspadinhaConfig) {
      toastDescription += ` Você recebeu uma raspadinha de bônus "${raspadinhaConfig.tipo}"! Encontre-a em "Minhas Raspadinhas".`
      refreshUser()
    }

    toast({
      title: "Compra Concluída!",
      description: toastDescription,
      variant: "success",
      duration: 5000,
    })

    setUserBoughtRaspadinha(null)
    setSelectedScratchcardConfig(null)
  }

  const handleScratchComplete = (scratchedCard: UserRaspadinha) => {
    setIsInteractiveModalOpen(false)
    try {
      // Mantido conforme a API do projeto (assinatura local)
      rasparRaspadinhaLocal(scratchedCard.id, scratchedCard.prizes_won, scratchedCard.total_premio_ganho)
      refreshUser()
      toast({
        title: "Raspadinha Concluída!",
        description:
          scratchedCard.total_premio_ganho > 0
            ? `Parabéns! Você ganhou R$ ${scratchedCard.total_premio_ganho.toFixed(2)}!`
            : "Que pena! Não foi dessa vez.",
        variant: scratchedCard.total_premio_ganho > 0 ? "success" : "default",
        duration: 5000,
      })
      setUserBoughtRaspadinha(null)
      setSelectedScratchcardConfig(null)
    } catch (error: any) {
      toast({
        title: "Erro ao Finalizar",
        description: error.message || "Não foi possível registrar o resultado da raspadinha.",
        variant: "destructive",
      })
    }
  }

  if (loading || authLoading) {
    return (
      <div className="flex justify-center items-center min-h-[calc(100vh-80px)]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="ml-2 text-lg">Carregando números da rifa...</p>
      </div>
    )
  }

  if (!rifa) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <p className="text-xl text-destructive">Rifa não encontrada ou ID inválido.</p>
        <Button onClick={() => router.back()} className="mt-4 inline-flex items-center text-primary hover:underline">
          <ArrowLeft className="h-4 w-4 mr-2" /> Voltar para a página anterior
        </Button>
      </div>
    )
  }

  const totalSelectedValue = rifa.valor_numero * selectedNumeros.length

  return (
    <main className="container mx-auto px-4 py-8">
      <div className="flex items-center gap-4 mb-6">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => router.back()}
          className="text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-6 w-6" />
          <span className="sr-only">Voltar</span>
        </Button>
        <h1 className="text-3xl font-bold text-foreground">{rifa.titulo}</h1>
      </div>

      <p className="text-lg text-muted-foreground mb-4">
        Escolha seu(s) número(s) da sorte! Valor por número:{" "}
        <span className="font-semibold text-primary">R$ {rifa.valor_numero.toFixed(2)}</span>
      </p>

      <NumeroGrid numeros={numeros} selectedNumeros={selectedNumeros} onNumeroToggle={handleNumeroToggle} />

      {selectedNumeros.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-card border-t p-4 shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4 z-10">
          <div className="text-lg font-semibold">
            {selectedNumeros.length} número(s) selecionado(s)
            <span className="ml-4 text-primary">Total: R$ {totalSelectedValue.toFixed(2)}</span>
          </div>
          <Button onClick={handleOpenReservaModal} className="w-full sm:w-auto">
            Comprar Selecionados
          </Button>
        </div>
      )}

      {isReservaModalOpen && (
        <ReservaModal
          isOpen={isReservaModalOpen}
          onClose={() => setIsReservaModalOpen(false)}
          onSuccess={handleReservaSuccess}
          selectedNumeros={selectedNumeros}
          rifa={rifa}
          user={user}
        />
      )}

      {isInteractiveModalOpen && userBoughtRaspadinha && selectedScratchcardConfig && (
        <Dialog open={isInteractiveModalOpen} onOpenChange={setIsInteractiveModalOpen}>
          <DialogContent className="max-w-2xl p-0 overflow-hidden">
            <DialogHeader className="p-4 pb-0">
              <DialogTitle className="text-center">Raspe e Ganhe!</DialogTitle>
            </DialogHeader>
            <RaspadinhaInterativa
              userScratchcard={userBoughtRaspadinha}
              scratchcardConfig={selectedScratchcardConfig}
              onScratchComplete={handleScratchComplete}
            />
          </DialogContent>
        </Dialog>
      )}
    </main>
  )
}
