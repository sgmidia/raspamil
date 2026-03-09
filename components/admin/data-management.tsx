"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"
import { clearAllPaymentDataLocal, resetAllBalancesLocal } from "@/lib/data"
import { AlertTriangle, Trash2, DollarSign } from "lucide-react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

export default function DataManagement() {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)

  const handleClearPayments = () => {
    setLoading(true)
    try {
      clearAllPaymentDataLocal()
      toast({
        title: "✅ Sucesso!",
        description: "Todos os dados de pagamento foram limpos.",
        variant: "success",
      })
      window.location.reload()
    } catch (error) {
      toast({
        title: "❌ Erro",
        description: "Erro ao limpar dados de pagamento.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleResetBalances = () => {
    setLoading(true)
    try {
      resetAllBalancesLocal()
      toast({
        title: "✅ Sucesso!",
        description: "Todos os saldos foram zerados (exceto admin).",
        variant: "success",
      })
      window.location.reload()
    } catch (error) {
      toast({
        title: "❌ Erro",
        description: "Erro ao zerar saldos.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Gerenciamento de Dados</h2>
        <p className="text-muted-foreground">Limpe dados de pagamento e zere saldos de usuários</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-destructive/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <Trash2 className="h-5 w-5" />
              Limpar Dados de Pagamento
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start gap-3 p-3 bg-destructive/10 rounded-lg">
              <AlertTriangle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-semibold text-destructive mb-1">Atenção!</p>
                <p className="text-muted-foreground">
                  Esta ação irá remover:
                  <ul className="list-disc list-inside mt-2 space-y-1">
                    <li>PIX pendentes</li>
                    <li>Histórico de depósitos</li>
                    <li>Resetar total de depósitos</li>
                  </ul>
                </p>
              </div>
            </div>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" className="w-full" disabled={loading}>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Limpar Dados de Pagamento
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Confirmar Limpeza de Dados?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Esta ação não pode ser desfeita. Todos os dados de pagamento serão permanentemente removidos.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction onClick={handleClearPayments} className="bg-destructive hover:bg-destructive/90">
                    Confirmar Limpeza
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </CardContent>
        </Card>

        <Card className="border-orange-500/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-orange-500">
              <DollarSign className="h-5 w-5" />
              Zerar Todos os Saldos
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start gap-3 p-3 bg-orange-500/10 rounded-lg">
              <AlertTriangle className="h-5 w-5 text-orange-500 flex-shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-semibold text-orange-500 mb-1">Atenção!</p>
                <p className="text-muted-foreground">
                  Esta ação irá:
                  <ul className="list-disc list-inside mt-2 space-y-1">
                    <li>Zerar saldo de todos os usuários</li>
                    <li>Zerar bônus de rifas</li>
                    <li>Manter saldo do admin principal</li>
                  </ul>
                </p>
              </div>
            </div>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="outline"
                  className="w-full border-orange-500 text-orange-500 bg-transparent"
                  disabled={loading}
                >
                  <DollarSign className="h-4 w-4 mr-2" />
                  Zerar Todos os Saldos
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Confirmar Reset de Saldos?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Esta ação não pode ser desfeita. Todos os saldos de usuários (exceto admin) serão zerados.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction onClick={handleResetBalances} className="bg-orange-500 hover:bg-orange-600">
                    Confirmar Reset
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
