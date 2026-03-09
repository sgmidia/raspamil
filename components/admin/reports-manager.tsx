"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useToast } from "@/components/ui/use-toast"
import { BarChart3, Download, Loader2 } from "lucide-react"

export default function ReportsManager() {
  const [isGenerating, setIsGenerating] = useState(false)
  const { toast } = useToast()

  const handleGenerateReport = async () => {
    setIsGenerating(true)
    toast({
      title: "📊 Gerando Relatório...",
      description: "Isso pode levar alguns segundos.",
      variant: "default",
    })

    // Simula a geração de um relatório
    await new Promise((resolve) => setTimeout(resolve, 2000))

    // Simula o download de um arquivo (apenas para demonstração)
    const mockReportData = {
      date: new Date().toISOString(),
      totalUsers: 150,
      activeRifas: 3,
      totalRifaSales: 12500.0,
      totalScratchcardSales: 5000.0,
      totalPrizesPaid: 3500.0,
      netRevenue: 14000.0,
    }

    const blob = new Blob([JSON.stringify(mockReportData, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `relatorio_gerencial_${new Date().toISOString().slice(0, 10)}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    setIsGenerating(false)
    toast({
      title: "✅ Relatório Gerado!",
      description: "O relatório foi gerado e o download iniciado.",
      variant: "success",
    })
  }

  return (
    <Card className="neon-card">
      <CardHeader>
        <CardTitle className="glow-text flex items-center gap-2">
          <BarChart3 className="h-6 w-6" /> Relatórios e Estatísticas
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground mb-4">
          Gere relatórios detalhados sobre as atividades da plataforma, como vendas de rifas e raspadinhas, usuários e
          prêmios pagos.
        </p>
        <div className="space-y-4">
          <Button onClick={handleGenerateReport} disabled={isGenerating} className="neon-button">
            {isGenerating ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Gerando...
              </>
            ) : (
              <>
                <Download className="mr-2 h-4 w-4" /> Gerar Relatório Gerencial
              </>
            )}
          </Button>
          <p className="text-sm text-muted-foreground">
            *Atualmente, este botão gera um relatório de exemplo em formato JSON. Funcionalidades de relatórios mais
            avançadas serão adicionadas em breve.
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
