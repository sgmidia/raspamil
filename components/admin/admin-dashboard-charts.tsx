"use client"

import { useMemo, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import {
  getDepositsAggregatedByDateRange,
  getDepositSummaryByDateRange,
} from "@/lib/data"
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts"
import { Calendar } from "lucide-react"

function formatBRL(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
}

function formatShortDate(dateStr: string) {
  const d = new Date(dateStr)
  return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })
}

function toISO(date: Date) {
  return date.toISOString().slice(0, 10)
}

const depositChartConfig: ChartConfig = {
  total: {
    label: "Total (R$)",
    color: "hsl(38 92% 50%)",
  },
  count: {
    label: "Qtd depósitos",
    color: "hsl(142 76% 36%)",
  },
}

type Preset = "7" | "30" | "custom"

export default function AdminDashboardCharts() {
  const [preset, setPreset] = useState<Preset>("30")
  const today = toISO(new Date())
  const [startInput, setStartInput] = useState(() => {
    const d = new Date()
    d.setDate(d.getDate() - 30)
    return toISO(d)
  })
  const [endInput, setEndInput] = useState(today)

  const { startDate, endDate, label } = useMemo(() => {
    const end = new Date(today + "T12:00:00")
    if (preset === "7") {
      const start = new Date(end)
      start.setDate(start.getDate() - 6)
      return {
        startDate: toISO(start),
        endDate: today,
        label: "últimos 7 dias",
      }
    }
    if (preset === "30") {
      const start = new Date(end)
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

  const byDay = useMemo(
    () => getDepositsAggregatedByDateRange(startDate, endDate),
    [startDate, endDate],
  )
  const summary = useMemo(
    () => getDepositSummaryByDateRange(startDate, endDate),
    [startDate, endDate],
  )

  const areaData = useMemo(
    () =>
      byDay.map((d) => ({
        ...d,
        dateShort: formatShortDate(d.date),
      })),
    [byDay],
  )

  return (
    <div className="space-y-6">
      {/* Filtro por datas */}
      <Card className="border-amber-500/20 overflow-hidden">
        <CardHeader className="pb-2">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-amber-500" />
              <CardTitle className="text-base font-semibold">Período</CardTitle>
            </div>
            <div className="flex flex-wrap items-end gap-3">
              <div className="flex gap-2">
                <Button
                  variant={preset === "7" ? "default" : "outline"}
                  size="sm"
                  className={preset === "7" ? "bg-amber-500 hover:bg-amber-600" : "border-amber-500/40 text-amber-600 dark:text-amber-400 hover:bg-amber-500/10"}
                  onClick={() => setPreset("7")}
                >
                  Últimos 7 dias
                </Button>
                <Button
                  variant={preset === "30" ? "default" : "outline"}
                  size="sm"
                  className={preset === "30" ? "bg-amber-500 hover:bg-amber-600" : "border-amber-500/40 text-amber-600 dark:text-amber-400 hover:bg-amber-500/10"}
                  onClick={() => setPreset("30")}
                >
                  Últimos 30 dias
                </Button>
                <Button
                  variant={preset === "custom" ? "default" : "outline"}
                  size="sm"
                  className={preset === "custom" ? "bg-amber-500 hover:bg-amber-600" : "border-amber-500/40 text-amber-600 dark:text-amber-400 hover:bg-amber-500/10"}
                  onClick={() => setPreset("custom")}
                >
                  Personalizado
                </Button>
              </div>
              {preset === "custom" && (
                <div className="flex flex-wrap items-end gap-2">
                  <div className="grid gap-1">
                    <Label className="text-xs text-muted-foreground">De</Label>
                    <Input
                      type="date"
                      value={startInput}
                      onChange={(e) => setStartInput(e.target.value)}
                      className="h-9 w-[140px] border-amber-500/30"
                    />
                  </div>
                  <div className="grid gap-1">
                    <Label className="text-xs text-muted-foreground">Até</Label>
                    <Input
                      type="date"
                      value={endInput}
                      onChange={(e) => setEndInput(e.target.value)}
                      className="h-9 w-[140px] border-amber-500/30"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
          <p className="text-sm text-muted-foreground">
            Visualizando: <span className="font-medium text-foreground">{label}</span>
          </p>
        </CardHeader>
      </Card>

      {/* Resumo do período */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-amber-500/20 bg-gradient-to-br from-card to-amber-950/20">
          <CardContent className="p-4">
            <p className="text-xs font-medium uppercase tracking-wider text-amber-400/90">
              Total depositado
            </p>
            <p className="text-2xl font-bold text-amber-400">
              {formatBRL(summary.totalAmount)}
            </p>
          </CardContent>
        </Card>
        <Card className="border-emerald-500/20 bg-gradient-to-br from-card to-emerald-950/20">
          <CardContent className="p-4">
            <p className="text-xs font-medium uppercase tracking-wider text-emerald-400/90">
              Nº de depósitos
            </p>
            <p className="text-2xl font-bold text-emerald-400">
              {summary.totalCount}
            </p>
          </CardContent>
        </Card>
        <Card className="border-blue-500/20 bg-gradient-to-br from-card to-blue-950/20">
          <CardContent className="p-4">
            <p className="text-xs font-medium uppercase tracking-wider text-blue-400/90">
              Depositantes únicos
            </p>
            <p className="text-2xl font-bold text-blue-400">
              {summary.depositorCount}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Gráfico de área: valor depositado por dia */}
      <Card className="border-amber-500/20 overflow-hidden">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg font-semibold text-amber-400/95">
            Depósitos por dia
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Valor total depositado por dia em R$
          </p>
        </CardHeader>
        <CardContent>
          <ChartContainer
            config={depositChartConfig}
            className="h-[280px] w-full"
          >
            <AreaChart
              data={areaData}
              margin={{ top: 8, right: 8, bottom: 8, left: 8 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                className="stroke-muted/30"
                vertical={false}
              />
              <XAxis
                dataKey="dateShort"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                className="text-xs"
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                className="text-xs"
                tickFormatter={(v) => `R$ ${v}`}
              />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    formatter={(value) => [
                      typeof value === "number" ? formatBRL(value) : value,
                      "Total",
                    ]}
                    labelFormatter={(_, payload) =>
                      payload?.[0]?.payload?.date
                        ? new Date(payload[0].payload.date).toLocaleDateString(
                            "pt-BR",
                            {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            },
                          )
                        : ""
                    }
                  />
                }
              />
              <Area
                type="monotone"
                dataKey="total"
                stroke="hsl(38 92% 50%)"
                fill="hsl(38 92% 50% / 0.25)"
                strokeWidth={2}
              />
            </AreaChart>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Gráfico de barras: quantidade de depósitos por dia */}
      <Card className="border-emerald-500/20 overflow-hidden">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg font-semibold text-emerald-400/95">
            Quantidade de depósitos por dia
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Número de transações de depósito por dia
          </p>
        </CardHeader>
        <CardContent>
          <ChartContainer
            config={depositChartConfig}
            className="h-[260px] w-full"
          >
            <BarChart
              data={areaData}
              margin={{ top: 8, right: 8, bottom: 8, left: 8 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                className="stroke-muted/30"
                vertical={false}
              />
              <XAxis
                dataKey="dateShort"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                className="text-xs"
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                className="text-xs"
              />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    formatter={(value, name) => [
                      name === "count" ? `${value} depósitos` : value,
                      name === "count" ? "Quantidade" : "Total",
                    ]}
                    labelFormatter={(_, payload) =>
                      payload?.[0]?.payload?.date
                        ? new Date(payload[0].payload.date).toLocaleDateString(
                            "pt-BR",
                            {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            },
                          )
                        : ""
                    }
                  />
                }
              />
              <Bar
                dataKey="count"
                fill="hsl(142 76% 36% / 0.85)"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  )
}
