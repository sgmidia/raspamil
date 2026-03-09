"use client"

import { useMemo, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { getFinancialSummaryByDateRange } from "@/lib/data"
import {
  Calendar,
  ArrowDownCircle,
  ArrowUpCircle,
  Wallet,
  Banknote,
  Gift,
  TrendingDown,
  Award,
  List,
} from "lucide-react"

function formatBRL(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
}

function toISO(date: Date) {
  return date.toISOString().slice(0, 10)
}

type Preset = "7" | "30" | "custom"

export default function FinanceiroManager() {
  const [preset, setPreset] = useState<Preset>("30")
  const today = toISO(new Date())
  const [startInput, setStartInput] = useState(() => {
    const d = new Date()
    d.setDate(d.getDate() - 30)
    return toISO(d)
  })
  const [endInput, setEndInput] = useState(today)

  const { startDate, endDate, label } = useMemo(() => {
    if (preset === "7") {
      const start = new Date(today + "T12:00:00")
      start.setDate(start.getDate() - 6)
      return {
        startDate: toISO(start),
        endDate: today,
        label: "últimos 7 dias",
      }
    }
    if (preset === "30") {
      const start = new Date(today + "T12:00:00")
      start.setDate(start.getDate() - 29)
      return {
        startDate: toISO(start),
        endDate: today,
        label: "últimos 30 dias",
      }
    }
    const s = startInput || today
    const e = endInput || today
    const [startVal, endVal] = s <= e ? [s, e] : [e, s]
    return {
      startDate: startVal,
      endDate: endVal,
      label: `${startVal} a ${endVal}`,
    }
  }, [preset, today, startInput, endInput])

  const summary = useMemo(
    () => getFinancialSummaryByDateRange(startDate, endDate),
    [startDate, endDate],
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <Wallet className="h-7 w-7 text-amber-500" />
          Processo Financeiro
        </h2>
      </div>

      {/* Filtro por período */}
      <Card className="border-amber-500/20 overflow-hidden">
        <CardHeader className="pb-2">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-amber-500" />
              <CardTitle className="text-base">Período</CardTitle>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant={preset === "7" ? "default" : "outline"}
                size="sm"
                onClick={() => setPreset("7")}
                className={preset === "7" ? "bg-amber-600 hover:bg-amber-700" : ""}
              >
                7 dias
              </Button>
              <Button
                variant={preset === "30" ? "default" : "outline"}
                size="sm"
                onClick={() => setPreset("30")}
                className={preset === "30" ? "bg-amber-600 hover:bg-amber-700" : ""}
              >
                30 dias
              </Button>
              <Button
                variant={preset === "custom" ? "default" : "outline"}
                size="sm"
                onClick={() => setPreset("custom")}
                className={preset === "custom" ? "bg-amber-600 hover:bg-amber-700" : ""}
              >
                Personalizado
              </Button>
            </div>
          </div>
        </CardHeader>
        {preset === "custom" && (
          <CardContent className="pt-0 flex flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <Label className="text-muted-foreground whitespace-nowrap">De</Label>
              <Input
                type="date"
                value={startInput}
                onChange={(e) => setStartInput(e.target.value)}
                className="w-40"
              />
            </div>
            <div className="flex items-center gap-2">
              <Label className="text-muted-foreground whitespace-nowrap">Até</Label>
              <Input
                type="date"
                value={endInput}
                onChange={(e) => setEndInput(e.target.value)}
                className="w-40"
              />
            </div>
          </CardContent>
        )}
      </Card>

      {/* Cards de resumo */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-green-500/30 bg-green-500/5">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-green-600 flex items-center gap-2">
              <ArrowDownCircle className="h-4 w-4" />
              Total Entradas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-700">{formatBRL(summary.entradas.total)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {label}
            </p>
            <div className="mt-2 flex flex-col gap-0.5 text-xs">
              <span>Depósitos: {formatBRL(summary.entradas.depositos)}</span>
              <span>Bônus: {formatBRL(summary.entradas.bonus)}</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-red-500/30 bg-red-500/5">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-red-600 flex items-center gap-2">
              <ArrowUpCircle className="h-4 w-4" />
              Total Saídas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-700">{formatBRL(summary.saidas.total)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {label}
            </p>
            <div className="mt-2 flex flex-col gap-0.5 text-xs">
              <span>Saques: {formatBRL(summary.saidas.saques)}</span>
              <span>Prêmios: {formatBRL(summary.saidas.premios)}</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-amber-500/30 bg-amber-500/5">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-amber-600 flex items-center gap-2">
              <Wallet className="h-4 w-4" />
              Saldo Líquido
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${summary.saldoLiquido >= 0 ? "text-green-700" : "text-red-700"}`}>
              {formatBRL(summary.saldoLiquido)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Entradas − Saídas no período
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Detalhamento entradas x saídas */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border-amber-500/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Banknote className="h-4 w-4 text-green-500" />
              Entradas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              <li className="flex justify-between items-center py-1 border-b border-border/50">
                <span className="flex items-center gap-2">
                  <Banknote className="h-4 w-4 text-muted-foreground" />
                  Depósitos
                </span>
                <span className="font-medium text-green-600">{formatBRL(summary.entradas.depositos)}</span>
              </li>
              <li className="flex justify-between items-center py-1 border-b border-border/50">
                <span className="flex items-center gap-2">
                  <Gift className="h-4 w-4 text-muted-foreground" />
                  Bônus
                </span>
                <span className="font-medium text-green-600">{formatBRL(summary.entradas.bonus)}</span>
              </li>
              <li className="flex justify-between items-center pt-2 font-bold">
                <span>Total entradas</span>
                <span className="text-green-600">{formatBRL(summary.entradas.total)}</span>
              </li>
            </ul>
          </CardContent>
        </Card>

        <Card className="border-amber-500/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingDown className="h-4 w-4 text-red-500" />
              Saídas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              <li className="flex justify-between items-center py-1 border-b border-border/50">
                <span className="flex items-center gap-2">
                  <ArrowUpCircle className="h-4 w-4 text-muted-foreground" />
                  Saques
                </span>
                <span className="font-medium text-red-600">{formatBRL(summary.saidas.saques)}</span>
              </li>
              <li className="flex justify-between items-center py-1 border-b border-border/50">
                <span className="flex items-center gap-2">
                  <Award className="h-4 w-4 text-muted-foreground" />
                  Prêmios
                </span>
                <span className="font-medium text-red-600">{formatBRL(summary.saidas.premios)}</span>
              </li>
              <li className="flex justify-between items-center pt-2 font-bold">
                <span>Total saídas</span>
                <span className="text-red-600">{formatBRL(summary.saidas.total)}</span>
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Lista de movimentações */}
      <Card className="border-amber-500/20">
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <List className="h-4 w-4 text-amber-500" />
            Últimas movimentações
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Até 200 registros no período selecionado
          </p>
        </CardHeader>
        <CardContent>
          {summary.movimentos.length === 0 ? (
            <p className="text-muted-foreground text-sm py-4">Nenhuma movimentação no período.</p>
          ) : (
            <div className="overflow-x-auto -mx-2">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-amber-500/20">
                    <th className="text-left py-2 px-2">Data</th>
                    <th className="text-left py-2 px-2">Tipo</th>
                    <th className="text-left py-2 px-2">Descrição</th>
                    <th className="text-right py-2 px-2">Valor</th>
                  </tr>
                </thead>
                <tbody>
                  {summary.movimentos.map((m) => (
                    <tr key={m.id} className="border-b border-border/50 hover:bg-muted/30">
                      <td className="py-2 px-2 text-muted-foreground">
                        {new Date(m.data).toLocaleString("pt-BR", {
                          day: "2-digit",
                          month: "2-digit",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>
                      <td className="py-2 px-2">{m.tipo}</td>
                      <td className="py-2 px-2 max-w-[200px] truncate" title={m.descricao}>
                        {m.descricao || "—"}
                      </td>
                      <td className={`py-2 px-2 text-right font-medium ${m.valor >= 0 ? "text-green-600" : "text-red-600"}`}>
                        {m.valor >= 0 ? "+" : ""}{formatBRL(m.valor)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
