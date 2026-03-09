"use client"

import type { UserRaspadinha, Raspadinha } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import { Gem, Sparkles } from "lucide-react"
import { useState } from "react"
import RaspadinhaInterativa from "@/components/raspadinha-interativa"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { rasparRaspadinhaLocal } from "@/lib/data"
import { useAuth } from "@/hooks/use-auth"
import { useToast } from "@/components/ui/use-toast"

interface MinhasRaspadinhasProps {
  userScratchcards: UserRaspadinha[]
  allScratchcards: Raspadinha[]
}

export default function MinhasRaspadinhas({ userScratchcards = [], allScratchcards = [] }: MinhasRaspadinhasProps) {
  const [isInteractiveModalOpen, setIsInteractiveModalOpen] = useState(false)
  const [selectedUserScratchcard, setSelectedUserScratchcard] = useState<UserRaspadinha | null>(null)
  const [selectedScratchcardConfig, setSelectedScratchcardConfig] = useState<Raspadinha | null>(null)
  const { refreshUser } = useAuth()
  const { toast } = useToast()

  const handlePlayClick = (userScratchcard: UserRaspadinha) => {
    const config = allScratchcards.find((sc) => sc.id === userScratchcard.raspadinha_id)
    if (config) {
      setSelectedUserScratchcard(userScratchcard)
      setSelectedScratchcardConfig(config)
      setIsInteractiveModalOpen(true)
    } else {
      toast({
        title: "Erro",
        description: "Configuração da raspadinha não encontrada.",
        variant: "destructive",
      })
    }
  }

  const handleScratchComplete = (scratchedCard: UserRaspadinha) => {
    try {
      // Chamar rasparRaspadinhaLocal com os prêmios já calculados pela RaspadinhaInterativa
      rasparRaspadinhaLocal(scratchedCard.id, scratchedCard.prizes_won, scratchedCard.total_premio_ganho)
      refreshUser() // Update user balance and scratchcards list
      toast({
        title: "Raspadinha Concluída!",
        description:
          scratchedCard.total_premio_ganho > 0
            ? `Parabéns! Você ganhou R$ ${scratchedCard.total_premio_ganho.toFixed(2)}!`
            : "Que pena! Não foi dessa vez.",
        variant: scratchedCard.total_premio_ganho > 0 ? "success" : "default",
        duration: 5000,
      })
      setIsInteractiveModalOpen(false)
      setSelectedUserScratchcard(null)
      setSelectedScratchcardConfig(null)
    } catch (error: any) {
      toast({
        title: "Erro ao Finalizar",
        description: error.message || "Não foi possível registrar o resultado da raspadinha.",
        variant: "destructive",
      })
    }
  }

  const handleCloseModal = () => {
    setIsInteractiveModalOpen(false)
    setSelectedUserScratchcard(null)
    setSelectedScratchcardConfig(null)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-6 w-6" /> Minhas Raspadinhas
        </CardTitle>
      </CardHeader>
      <CardContent>
        {!userScratchcards || userScratchcards.length === 0 ? (
          <p className="text-center text-muted-foreground">Você ainda não comprou nenhuma raspadinha.</p>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Prêmio Ganho</TableHead>
                  <TableHead className="text-right">Data da Compra</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {userScratchcards
                  .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
                  .map((userScratchcard) => {
                    const scratchcardConfig = allScratchcards.find((sc) => sc.id === userScratchcard.raspadinha_id)
                    if (!scratchcardConfig) return null

                    return (
                      <TableRow key={userScratchcard.id}>
                        <TableCell className="font-medium">{scratchcardConfig.tipo}</TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              userScratchcard.raspada
                                ? userScratchcard.total_premio_ganho > 0
                                  ? "success"
                                  : "secondary"
                                : "warning"
                            }
                          >
                            {userScratchcard.raspada
                              ? userScratchcard.total_premio_ganho > 0
                                ? "Ganhou"
                                : "Não Ganhou"
                              : "Não Raspada"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-semibold">
                          {userScratchcard.raspada ? (
                            userScratchcard.total_premio_ganho > 0 ? (
                              <span className="text-green-600">R$ {userScratchcard.total_premio_ganho.toFixed(2)}</span>
                            ) : (
                              <span className="text-red-600">R$ 0.00</span>
                            )
                          ) : (
                            <span className="text-muted-foreground">Ainda não raspada</span>
                          )}
                          {userScratchcard.raspada &&
                            userScratchcard.prizes_won && // Adicionado verificação de null/undefined
                            userScratchcard.prizes_won.length > 0 && (
                              <div className="text-xs text-muted-foreground mt-1">
                                ({userScratchcard.prizes_won.map((p) => p.description).join(", ")})
                              </div>
                            )}
                        </TableCell>
                        <TableCell className="text-right text-muted-foreground">
                          {format(new Date(userScratchcard.created_at), "dd/MM/yyyy", { locale: ptBR })}
                        </TableCell>
                        <TableCell className="text-right">
                          {!userScratchcard.raspada && (
                            <Button size="sm" onClick={() => handlePlayClick(userScratchcard)}>
                              <Gem className="h-4 w-4 mr-2" /> Raspar
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    )
                  })}
              </TableBody>
            </Table>
          </div>
        )}

        {isInteractiveModalOpen && selectedUserScratchcard && selectedScratchcardConfig && (
          <Dialog open={isInteractiveModalOpen} onOpenChange={handleCloseModal}>
            <DialogContent className="w-[90vw] max-w-3xl p-0 overflow-hidden">
              <DialogHeader className="p-4 pb-0">
                <DialogTitle className="text-center">Raspe e Ganhe!</DialogTitle>
              </DialogHeader>
              <RaspadinhaInterativa
                userScratchcard={selectedUserScratchcard}
                scratchcardConfig={selectedScratchcardConfig}
                onScratchComplete={handleScratchComplete}
                onClose={handleCloseModal}
              />
            </DialogContent>
          </Dialog>
        )}
      </CardContent>
    </Card>
  )
}
