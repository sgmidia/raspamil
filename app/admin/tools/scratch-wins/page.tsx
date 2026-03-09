"use client"

import { useEffect, useMemo, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { useToast } from "@/hooks/use-toast"
import {
  getUsersLocal,
  getScratchWinsGlobalEnabled,
  setScratchWinsGlobalEnabled,
  setUserScratchWinsLocal,
  setUserScratchWinBonusLocal,
  PRIMARY_ADMIN_IDENTIFIER,
} from "@/lib/data"
import type { User } from "@/lib/types"
import { Shield, UserCheck } from "lucide-react"

export default function ScratchWinsAdminPage() {
  const { toast } = useToast()
  const [users, setUsers] = useState<User[]>([])
  const [globalEnabled, setGlobalEnabled] = useState<boolean>(false)
  const [query, setQuery] = useState("")

  // Load initial data from localStorage
  useEffect(() => {
    try {
      setUsers(getUsersLocal())
      setGlobalEnabled(getScratchWinsGlobalEnabled())
    } catch (e) {
      console.error(e)
    }
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return users
    return users.filter((u) => {
      return (u.username || "").toLowerCase().includes(q) || (u.email || "").toLowerCase().includes(q)
    })
  }, [users, query])

  const handleToggleGlobal = async (checked: boolean) => {
    try {
      setScratchWinsGlobalEnabled(checked)
      setGlobalEnabled(checked)
      toast({
        title: "Configuração salva",
        description: checked
          ? "Vitórias em raspadinhas habilitadas globalmente."
          : "Vitórias em raspadinhas bloqueadas globalmente.",
      })
    } catch (e) {
      console.error(e)
      toast({ title: "Erro", description: "Falha ao salvar configuração global.", variant: "destructive" })
    }
  }

  const saveUserRow = (user: User) => {
    try {
      // Persist allow flag
      setUserScratchWinsLocal(user.id, !!user.allow_scratch_wins)
      // Persist bonus fraction (UI uses percent 0..100, we store 0..1)
      const frac = Math.max(0, Math.min(1, user.scratch_win_chance_bonus ?? 0))
      setUserScratchWinBonusLocal(user.id, frac)
      // Refresh local list
      setUsers(getUsersLocal())
      toast({ title: "Salvo", description: `Configurações de ${user.username || user.email} atualizadas.` })
    } catch (e) {
      console.error(e)
      toast({ title: "Erro", description: "Falha ao salvar usuário.", variant: "destructive" })
    }
  }

  const updateAllow = (id: string, allowed: boolean) => {
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, allow_scratch_wins: allowed } : u)))
  }

  const updateBonusPercent = (id: string, percentStr: string) => {
    const num = Number(percentStr)
    const pct = isFinite(num) ? Math.max(0, Math.min(100, num)) : 0
    const frac = pct / 100
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, scratch_win_chance_bonus: frac } : u)))
  }

  return (
    <div className="container mx-auto p-4">
      <div className="mb-6 flex flex-col gap-2">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Shield className="h-6 w-6 text-primary" />
          Controle de Vitórias nas Raspadinhas
        </h1>
        <p className="text-sm text-muted-foreground">
          Defina se os usuários podem ganhar raspadinhas e ajuste um bônus de chance individual.
        </p>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-base">Configuração Global</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium">Permitir vitórias globalmente</p>
            <p className="text-xs text-muted-foreground">
              Quando desligado, ninguém ganha a não ser que seja autorizado individualmente.
            </p>
          </div>
          <Switch checked={globalEnabled} onCheckedChange={handleToggleGlobal} />
        </CardContent>
      </Card>

      <Card className="mb-4">
        <CardHeader>
          <CardTitle className="text-base">Usuários</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <Label htmlFor="busca">Buscar usuário</Label>
            <Input
              id="busca"
              placeholder="Digite nome ou e-mail"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="mt-1"
            />
          </div>

          <div className="space-y-3">
            {filtered.length === 0 && <p className="text-sm text-muted-foreground">Nenhum usuário encontrado.</p>}
            {filtered.map((u) => {
              const isPrimary = (u.email || "").toLowerCase() === PRIMARY_ADMIN_IDENTIFIER.toLowerCase()
              const bonusPct = Math.round(((u.scratch_win_chance_bonus ?? 0) * 100 + Number.EPSILON) * 100) / 100
              return (
                <div key={u.id} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end border rounded-md p-3">
                  <div className="md:col-span-4">
                    <div className="flex items-center gap-2">
                      <UserCheck className="h-4 w-4 text-primary" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{u.username || "Usuário"}</p>
                        <p className="text-xs text-muted-foreground truncate">{u.email}</p>
                        {isPrimary && (
                          <span className="mt-1 inline-block text-[10px] font-semibold text-foreground/80 bg-primary/10 px-2 py-0.5 rounded">
                            Admin Principal
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="md:col-span-3">
                    <Label className="text-xs">Pode ganhar</Label>
                    <div className="mt-1">
                      <Switch
                        checked={!!u.allow_scratch_wins}
                        onCheckedChange={(v) => updateAllow(u.id, v)}
                        disabled={false}
                      />
                    </div>
                  </div>

                  <div className="md:col-span-3">
                    <Label className="text-xs">Bônus de chance (%)</Label>
                    <Input
                      type="number"
                      min={0}
                      max={100}
                      step={1}
                      value={bonusPct}
                      onChange={(e) => updateBonusPercent(u.id, e.target.value)}
                      className="mt-1"
                    />
                    <p className="text-[11px] text-muted-foreground mt-1">
                      Aumenta a chance dos prêmios (somado à chance base, até 100%).
                    </p>
                  </div>

                  <div className="md:col-span-2">
                    <Button onClick={() => saveUserRow(u)} className="w-full" variant="default">
                      Salvar
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
