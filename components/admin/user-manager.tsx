"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useToast } from "@/hooks/use-toast"
import { getUsersLocal, updateUserBalanceLocal, addRaffleBonusLocal } from "@/lib/data"
import type { User } from "@/lib/types"
import { Plus, Gift } from "lucide-react"

export default function UserBalanceManager() {
  const [users, setUsers] = useState<User[]>([])
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [amount, setAmount] = useState("")
  const [actionType, setActionType] = useState<"balance" | "bonus">("balance")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    loadUsers()
  }, [])

  const loadUsers = () => {
    const allUsers = getUsersLocal()
    setUsers(allUsers)
  }

  const handleOpenDialog = (user: User, type: "balance" | "bonus") => {
    setSelectedUser(user)
    setActionType(type)
    setAmount("")
    setIsDialogOpen(true)
  }

  const handleAddBalance = async () => {
    if (!selectedUser || !amount) return

    const value = Number.parseFloat(amount)
    if (isNaN(value) || value <= 0) {
      toast({
        title: "Valor inválido",
        description: "Por favor, insira um valor válido",
        variant: "destructive",
      })
      return
    }

    try {
      if (actionType === "balance") {
        updateUserBalanceLocal(selectedUser.id, value, `Saldo adicionado pelo admin`)
      } else {
        addRaffleBonusLocal(selectedUser.id, value, "Bônus adicionado pelo admin")
      }

      toast({
        title: "Sucesso!",
        description: `${actionType === "balance" ? "Saldo" : "Bônus"} adicionado com sucesso`,
        variant: "success",
      })

      loadUsers()
      setIsDialogOpen(false)
    } catch (error) {
      toast({
        title: "Erro",
        description: error instanceof Error ? error.message : "Erro ao adicionar saldo",
        variant: "destructive",
      })
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-4">Gerenciar Saldo e Bônus</h2>
        <p className="text-muted-foreground">Adicione saldo ou bônus para os usuários diretamente</p>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Usuário</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Saldo</TableHead>
            <TableHead>Bônus Rifa</TableHead>
            <TableHead>Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user) => (
            <TableRow key={user.id}>
              <TableCell>{user.username}</TableCell>
              <TableCell>{user.email}</TableCell>
              <TableCell>R$ {user.balance.toFixed(2)}</TableCell>
              <TableCell>R$ {(user.raffle_bonus_balance || 0).toFixed(2)}</TableCell>
              <TableCell>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => handleOpenDialog(user, "balance")}>
                    <Plus className="h-4 w-4 mr-1" />
                    Saldo
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => handleOpenDialog(user, "bonus")}>
                    <Gift className="h-4 w-4 mr-1" />
                    Bônus
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Adicionar {actionType === "balance" ? "Saldo" : "Bônus"} para {selectedUser?.username}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="amount">Valor (R$)</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                min="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleAddBalance}>Adicionar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
