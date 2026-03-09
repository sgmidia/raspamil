"use client"

import { useState, useEffect } from "react"
import { getRaspadinhas, buyRaspadinhaLocal, rasparRaspadinhaLocal } from "@/lib/data"
import type { Raspadinha, UserRaspadinha } from "@/lib/types"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/hooks/use-auth"
import { useRouter, useSearchParams } from "next/navigation"
import RaspadinhaCard from "@/components/raspadinha-card"
import ComprarRaspadinhaModal from "@/components/comprar-raspadinha-modal"
import RaspadinhaInterativa from "@/components/raspadinha-interativa"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Loader2, Sparkles, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

// Persistência de retomada (se precisar reabrir após navegar)
const PENDING_DETAILS_KEY = "rifa_online_pending_scratch"
const PENDING_TRIGGER_KEY = "rifa_online_pending_trigger"

export default function RaspadinhasPage() {
  const [raspadinhas, setRaspadinhas] = useState<Raspadinha[]>([])
  const [loading, setLoading] = useState(true)
  const [isBuyModalOpen, setIsBuyModalOpen] = useState(false)
  const [selectedRaspadinha, setSelectedRaspadinha] = useState<Raspadinha | null>(null)
  const [isInteractiveModalOpen, setIsInteractiveModalOpen] = useState(false)
  const [userBoughtRaspadinha, setUserBoughtRaspadinha] = useState<UserRaspadinha | null>(null)
  const [version, setVersion] = useState(0)

  const { user, loading: authLoading, refreshUser } = useAuth()
  const { toast } = useToast()
  const router = useRouter()
  const searchParams = useSearchParams()

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      try {
        const fetchedRaspadinhas = getRaspadinhas()
        setRaspadinhas(fetchedRaspadinhas.filter((r) => r.ativa))
      } catch (error) {
        console.error("Erro ao carregar raspadinhas:", error)
        toast({
          title: "Erro",
          description: "Não foi possível carregar as raspadinhas.",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [toast])

  // A) Abrir direto por deep-link (?id)
  useEffect(() => {
    const raspadinhaIdFromUrl = searchParams.get("id")
    if (raspadinhaIdFromUrl && !loading && !authLoading && user) {
      const config = raspadinhas.find((r) => r.id === raspadinhaIdFromUrl)
      if (config) {
        const userRaspadinhas = user?.id ? user.raspadinhas || [] : []
        const existingUserRaspadinha = userRaspadinhas.find(
          (ur) => ur.raspadinha_id === raspadinhaIdFromUrl && !ur.raspada,
        )
        if (existingUserRaspadinha) {
          setSelectedRaspadinha(config)
          setUserBoughtRaspadinha(existingUserRaspadinha)
          setIsInteractiveModalOpen(true)
          try {
            sessionStorage.removeItem(PENDING_TRIGGER_KEY)
          } catch {}
        } else {
          setSelectedRaspadinha(config)
          setIsBuyModalOpen(true)
        }
      }
    }
  }, [searchParams, loading, authLoading, user, raspadinhas])

  // B) Fallback (somente na mesma sessão após compra)
  useEffect(() => {
    if (loading || authLoading || !user || isInteractiveModalOpen) return
    const hasId = !!searchParams.get("id")
    if (hasId) return

    let shouldTrigger = false
    try {
      shouldTrigger = typeof window !== "undefined" && sessionStorage.getItem(PENDING_TRIGGER_KEY) === "1"
    } catch {
      shouldTrigger = false
    }
    if (!shouldTrigger) return

    try {
      const raw = typeof window !== "undefined" ? localStorage.getItem(PENDING_DETAILS_KEY) : null
      if (!raw) return
      const pending = JSON.parse(raw) as { userId: string; userScratchcardId?: string; raspadinhaId?: string } | null
      if (!pending || pending.userId !== user.id) return

      const userRaspadinhas = user.raspadinhas || []
      let pendingUserCard: UserRaspadinha | undefined
      if (pending.userScratchcardId) {
        pendingUserCard = userRaspadinhas.find((u) => u.id === pending.userScratchcardId && !u.raspada)
      }
      if (!pendingUserCard && pending.raspadinhaId) {
        pendingUserCard = userRaspadinhas.find((u) => u.raspadinha_id === pending.raspadinhaId && !u.raspada)
      }
      if (!pendingUserCard) return

      const config = raspadinhas.find((r) => r.id === pendingUserCard!.raspadinha_id)
      if (!config) return

      setSelectedRaspadinha(config)
      setUserBoughtRaspadinha(pendingUserCard)
      setIsInteractiveModalOpen(true)
    } finally {
      try {
        sessionStorage.removeItem(PENDING_TRIGGER_KEY)
      } catch {}
    }
  }, [loading, authLoading, user, searchParams, isInteractiveModalOpen, raspadinhas])

  useEffect(() => {
    function onDataChanged() {
      setVersion((v) => v + 1)
    }
    if (typeof window !== "undefined") {
      window.addEventListener("rifa:data-changed", onDataChanged as EventListener)
    }
    return () => {
      if (typeof window !== "undefined") {
        window.removeEventListener("rifa:data-changed", onDataChanged as EventListener)
      }
    }
  }, [])

  const handleBuyClick = (raspadinha: Raspadinha) => {
    if (!user) {
      toast({
        title: "Login Necessário",
        description: "Por favor, faça login para comprar raspadinhas.",
        variant: "info",
      })
      router.push("/login")
      return
    }
    setSelectedRaspadinha(raspadinha)
    setIsBuyModalOpen(true)
  }

  const handleRevealClick = (raspadinha: Raspadinha) => {
    if (!user) {
      router.push("/login")
      return
    }
    const userRaspadinhas = user.raspadinhas || []
    const nextUnrasped = userRaspadinhas.find((u) => u.raspadinha_id === raspadinha.id && !u.raspada)
    if (!nextUnrasped) {
      toast({
        title: "Nada para revelar",
        description: "Você não possui raspadinhas pendentes deste tipo.",
      })
      return
    }
    setSelectedRaspadinha(raspadinha)
    setUserBoughtRaspadinha(nextUnrasped)
    setIsInteractiveModalOpen(true)
  }

  const handleConfirmPurchase = (qty: number) => {
    if (!user || !selectedRaspadinha) return

    try {
      let lastUserCard: UserRaspadinha | null = null
      for (let i = 0; i < qty; i++) {
        const newCard = buyRaspadinhaLocal(user.id, selectedRaspadinha.id, selectedRaspadinha.valor)
        lastUserCard = newCard
      }

      // Marcar retomada (se precisar reabrir após navegar)
      if (lastUserCard) {
        try {
          sessionStorage.setItem(PENDING_TRIGGER_KEY, "1")
          localStorage.setItem(
            PENDING_DETAILS_KEY,
            JSON.stringify({
              userId: user.id,
              userScratchcardId: lastUserCard.id,
              raspadinhaId: selectedRaspadinha.id,
            }),
          )
        } catch {}
      }

      // Abre direto o jogo
      refreshUser()
      toast({
        title: "Compra Realizada!",
        description:
          qty > 1
            ? `Você comprou ${qty} ${selectedRaspadinha.tipo}. Vamos revelar a primeira agora!`
            : `Você comprou uma ${selectedRaspadinha.tipo}. Agora raspe para descobrir seu prêmio!`,
        variant: "success",
      })
      setIsBuyModalOpen(false)

      if (lastUserCard) {
        setUserBoughtRaspadinha(lastUserCard)
        setIsInteractiveModalOpen(true)
      }
    } catch (error: any) {
      toast({
        title: "Erro na Compra",
        description: error.message || "Não foi possível completar a compra.",
        variant: "destructive",
      })
    }
  }

  const clearPending = () => {
    try {
      sessionStorage.removeItem(PENDING_TRIGGER_KEY)
    } catch {}
  }

  const handleScratchComplete = (scratchedCard: UserRaspadinha) => {
    try {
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
      handleCloseModal()
    } catch (error: any) {
      toast({
        title: "Erro ao Finalizar",
        description: error.message || "Não foi possível registrar o resultado da raspadinha.",
        variant: "destructive",
      })
    }
  }

  const handleCloseModal = () => {
    clearPending()
    setIsInteractiveModalOpen(false)
    setUserBoughtRaspadinha(null)
    setSelectedRaspadinha(null)
    // Remove ?id para não reabrir sozinho e voltar à lista
    try {
      // evita reabrir por query string
      if (typeof window !== "undefined") {
        const url = new URL(window.location.href)
        if (url.searchParams.has("id")) {
          url.searchParams.delete("id")
          window.history.replaceState({}, "", url.toString())
        }
      }
    } catch {}
  }

  if (loading || authLoading) {
    return (
      <div className="flex justify-center items-center min-h-[calc(100vh-80px)]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="ml-2 text-lg">Carregando raspadinhas...</p>
      </div>
    )
  }

  // Quantas pendentes para revelar do tipo selecionado
  const countUnraspedFor = (r: Raspadinha) =>
    (user?.raspadinhas || []).filter((u) => u.raspadinha_id === r.id && !u.raspada).length

  const totalUnrasped = (user?.raspadinhas || []).filter((u) => !u.raspada).length

  return (
    <main className="container mx-auto px-4 py-8">
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b mb-6 pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => router.back()}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="h-6 w-6" />
              <span className="sr-only">Voltar</span>
            </Button>
            <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
              <Sparkles className="h-7 w-7 text-primary" /> Raspadinhas
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground hidden sm:inline">Disponíveis para revelar</span>
            <Badge variant="secondary" className="text-base px-3 py-1">
              {totalUnrasped}
            </Badge>
          </div>
        </div>

        <p className="text-lg text-muted-foreground mt-4">
          Escolha sua raspadinha da sorte e descubra se você é o próximo ganhador!
        </p>
      </div>

      {raspadinhas.length === 0 ? (
        <p className="text-center text-muted-foreground text-xl">Nenhuma raspadinha disponível no momento.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {raspadinhas.map((raspadinha) => {
            const ownedCount = countUnraspedFor(raspadinha)
            return (
              <RaspadinhaCard
                key={raspadinha.id}
                raspadinha={raspadinha}
                ownedUnraspedCount={ownedCount}
                onBuyClick={() => handleBuyClick(raspadinha)}
                onRevealClick={() => handleRevealClick(raspadinha)}
              />
            )
          })}
        </div>
      )}

      {isBuyModalOpen && selectedRaspadinha && user && (
        <ComprarRaspadinhaModal
          isOpen={isBuyModalOpen}
          onClose={() => setIsBuyModalOpen(false)}
          onConfirm={handleConfirmPurchase}
          raspadinha={selectedRaspadinha}
          userBalance={user.balance}
        />
      )}

      {isInteractiveModalOpen && userBoughtRaspadinha && selectedRaspadinha && (
        <Dialog open={isInteractiveModalOpen} onOpenChange={(open) => !open && handleCloseModal()}>
          <DialogContent className="w-[90vw] max-w-3xl p-0 overflow-hidden">
            <DialogHeader className="p-4 pb-0">
              <DialogTitle className="text-center">Raspe e Ganhe!</DialogTitle>
              <DialogDescription className="text-sm text-muted-foreground">
                Raspe a área para revelar seu prêmio. Pressione Esc para fechar a qualquer momento.
              </DialogDescription>
            </DialogHeader>
            <RaspadinhaInterativa
              userScratchcard={userBoughtRaspadinha}
              scratchcardConfig={selectedRaspadinha}
              onScratchComplete={handleScratchComplete}
            />
          </DialogContent>
        </Dialog>
      )}
    </main>
  )
}
