"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { ArrowLeft, Gift, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import type { User } from "@/lib/types"
import { getUsersLocal, grantWheelSpinsLocal, getUserByIdLocal } from "@/lib/data"

export default function AdminRoletaPage() {
  const { toast } = useToast()
  const [users, setUsers] = useState<User[]>([])
  const [selectedUserId, setSelectedUserId] = useState<string>("")
  const [spins, setSpins] = useState<number>(0)
  const selectedUser = useMemo(() => users.find((u) => u.id === selectedUserId), [users, selectedUserId])

  useEffect(() => {
    // Carrega usuários do storage
    const all = getUsersLocal()
    setUsers(all)
    // Pré-seleciona: admin principal, senão o primeiro usuário
    const primaryAdmin = all.find((u) => u.email?.toLowerCase?.() === "gonexmidia@gmail.com")
    const first = primaryAdmin || all[0]
    if (first) {
      setSelectedUserId(first.id)
      setSpins(first.wheel_spins_available || 0)
    }
  }, [])

  useEffect(() => {
    if (!selectedUserId) return
    const u = getUserByIdLocal(selectedUserId)
    if (u) setSpins(u.wheel_spins_available || 0)
  }, [selectedUserId])

  const handleGrant10 = () => {
    if (!selectedUserId) {
      toast({
        title: "Selecione um usuário",
        description: "Escolha um usuário para conceder giros.",
        variant: "destructive",
      })
      return
    }
    try {
      const total = grantWheelSpinsLocal(selectedUserId, 10)
      setSpins(total)
      toast({
        title: "Giros concedidos",
        description: `Foram adicionados 10 giros. Agora este usuário tem ${total} giros disponíveis.`,
      })
    } catch (e: any) {
      toast({ title: "Erro", description: e?.message || "Não foi possível conceder giros.", variant: "destructive" })
    }
  }

  const handleRefresh = () => {
    if (!selectedUserId) return
    const u = getUserByIdLocal(selectedUserId)
    if (u) setSpins(u.wheel_spins_available || 0)
  }

  return (
    <main className="container mx-auto px-4 py-6 space-y-4">
      <header className="flex items-center justify-between">
        <Link href="/admin" aria-label="Voltar para o Admin">
          <Button variant="ghost" className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Voltar</span>
            <span className="sm:hidden">Admin</span>
          </Button>
        </Link>
        <h1 className="text-base sm:text-lg font-semibold">Roleta • Ferramentas de teste</h1>
      </header>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Conceder giros (teste)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="user">Usuário</Label>
              <Select value={selectedUserId} onValueChange={setSelectedUserId}>
                <SelectTrigger id="user" className="w-full">
                  <SelectValue placeholder="Selecione um usuário" />
                </SelectTrigger>
                <SelectContent>
                  {users.map((u) => (
                    <SelectItem key={u.id} value={u.id}>
                      {u.username || u.email} {u.isAdmin ? "(admin)" : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Giros disponíveis</Label>
              <div className="flex items-center gap-3">
                <div className="text-2xl font-bold tabular-nums">{spins}</div>
                <Button variant="outline" size="icon" onClick={handleRefresh} title="Atualizar">
                  <RotateCcw className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button onClick={handleGrant10} className="gap-2">
              <Gift className="h-4 w-4" />
              Conceder 10 giros (teste)
            </Button>
            <Link href="/roleta">
              <Button variant="secondary">Ir para a Roleta</Button>
            </Link>
          </div>

          {selectedUser && (
            <p className="text-sm text-muted-foreground">
              Usuário selecionado: {selectedUser.username || selectedUser.email}
            </p>
          )}
        </CardContent>
      </Card>
    </main>
  )
}
