"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  getEmployeesLocal,
  getUsersLocal,
  addEmployeeLocal,
  updateEmployeeRoleLocal,
  removeEmployeeLocal,
} from "@/lib/data"
import type { User } from "@/lib/types"
import type { Employee, EmployeeRole } from "@/lib/types"
import { useToast } from "@/hooks/use-toast"
import { Users, UserPlus, Trash2, Briefcase } from "lucide-react"

const ROLE_LABELS: Record<EmployeeRole, string> = {
  gerente: "Gerente",
  gerente_afiliados: "Gerente de Afiliados",
}

export default function EmployeesManager() {
  const { toast } = useToast()
  const [employees, setEmployees] = useState<Employee[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [selectedUserId, setSelectedUserId] = useState<string>("")
  const [selectedRole, setSelectedRole] = useState<EmployeeRole>("gerente")

  useEffect(() => {
    setEmployees(getEmployeesLocal())
    setUsers(getUsersLocal())
  }, [])

  const refresh = () => {
    setEmployees(getEmployeesLocal())
    setUsers(getUsersLocal())
  }

  const userById = (id: string) => users.find((u) => u.id === id)
  const alreadyEmployee = (userId: string) => employees.some((e) => e.user_id === userId)
  const availableUsers = users.filter((u) => !u.isAdmin && !alreadyEmployee(u.id))

  const handleAdd = () => {
    if (!selectedUserId) {
      toast({
        title: "Selecione um usuário",
        description: "Escolha quem deseja adicionar como funcionário.",
        variant: "destructive",
      })
      return
    }
    try {
      addEmployeeLocal(selectedUserId, selectedRole)
      refresh()
      setSelectedUserId("")
      toast({
        title: "Funcionário adicionado",
        description: `${userById(selectedUserId)?.username || "Usuário"} foi adicionado como ${ROLE_LABELS[selectedRole]}.`,
        variant: "success",
      })
    } catch (err) {
      toast({
        title: "Erro",
        description: err instanceof Error ? err.message : "Não foi possível adicionar.",
        variant: "destructive",
      })
    }
  }

  const handleUpdateRole = (employeeId: string, newRole: EmployeeRole) => {
    const updated = updateEmployeeRoleLocal(employeeId, newRole)
    if (updated) {
      refresh()
      toast({
        title: "Cargo atualizado",
        description: `Cargo alterado para ${ROLE_LABELS[newRole]}.`,
        variant: "success",
      })
    }
  }

  const handleRemove = (employeeId: string) => {
    const emp = employees.find((e) => e.id === employeeId)
    if (!emp) return
    if (!confirm(`Remover ${userById(emp.user_id)?.username || "este funcionário"} da equipe?`)) return
    if (removeEmployeeLocal(employeeId)) {
      refresh()
      toast({
        title: "Funcionário removido",
        description: "A pessoa foi removida da lista de funcionários.",
        variant: "success",
      })
    }
  }

  return (
    <div className="space-y-6">
      <Card className="border-amber-500/20 overflow-hidden">
        <CardHeader className="border-b border-amber-500/20">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Briefcase className="h-5 w-5 text-amber-500" />
            Funcionários
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Gerencie sua equipe interna: gerentes e gerentes de afiliados. Adicione usuários cadastrados e defina a função de cada um.
          </p>
        </CardHeader>
        <CardContent className="pt-6 space-y-6">
          {/* Adicionar funcionário */}
          <div className="rounded-xl border border-amber-500/20 bg-amber-950/20 p-4">
            <h3 className="font-semibold text-amber-400/95 mb-3 flex items-center gap-2">
              <UserPlus className="h-4 w-4" />
              Adicionar funcionário
            </h3>
            <div className="flex flex-col sm:flex-row gap-3 flex-wrap">
              <div className="grid gap-2 flex-1 min-w-[200px]">
                <Label>Usuário</Label>
                <Select value={selectedUserId} onValueChange={setSelectedUserId}>
                  <SelectTrigger className="border-amber-500/30">
                    <SelectValue placeholder="Selecione um usuário" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableUsers.length === 0 ? (
                      <SelectItem value="_none" disabled>
                        Nenhum usuário disponível (já são funcionários ou admins)
                      </SelectItem>
                    ) : (
                      availableUsers.map((u) => (
                        <SelectItem key={u.id} value={u.id}>
                          {u.username} ({u.email})
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2 w-full sm:w-[200px]">
                <Label>Cargo</Label>
                <Select
                  value={selectedRole}
                  onValueChange={(v) => setSelectedRole(v as EmployeeRole)}
                >
                  <SelectTrigger className="border-amber-500/30">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="gerente">{ROLE_LABELS.gerente}</SelectItem>
                    <SelectItem value="gerente_afiliados">{ROLE_LABELS.gerente_afiliados}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-end">
                <Button
                  onClick={handleAdd}
                  disabled={!selectedUserId || selectedUserId === "_none"}
                  className="bg-amber-500 hover:bg-amber-600"
                >
                  Adicionar
                </Button>
              </div>
            </div>
          </div>

          {/* Lista de funcionários */}
          <div>
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <Users className="h-4 w-4" />
              Equipe ({employees.length})
            </h3>
            <div className="overflow-x-auto rounded-lg border border-border">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/30">
                    <th className="text-left p-3 font-semibold">Nome</th>
                    <th className="text-left p-3 font-semibold">Email</th>
                    <th className="text-left p-3 font-semibold">Cargo</th>
                    <th className="text-left p-3 font-semibold">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-6 text-center text-muted-foreground">
                        Nenhum funcionário cadastrado. Adicione usuários acima.
                      </td>
                    </tr>
                  ) : (
                    employees.map((emp) => {
                      const u = userById(emp.user_id)
                      return (
                        <tr key={emp.id} className="border-b hover:bg-muted/20">
                          <td className="p-3 font-medium">{u?.username ?? emp.user_id}</td>
                          <td className="p-3 text-muted-foreground">{u?.email ?? "—"}</td>
                          <td className="p-3">
                            <Select
                              value={emp.role}
                              onValueChange={(v) => handleUpdateRole(emp.id, v as EmployeeRole)}
                            >
                              <SelectTrigger className="h-8 w-[180px] border-amber-500/20">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="gerente">{ROLE_LABELS.gerente}</SelectItem>
                                <SelectItem value="gerente_afiliados">{ROLE_LABELS.gerente_afiliados}</SelectItem>
                              </SelectContent>
                            </Select>
                          </td>
                          <td className="p-3">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-destructive hover:text-destructive hover:bg-destructive/10"
                              onClick={() => handleRemove(emp.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                              <span className="sr-only">Remover</span>
                            </Button>
                          </td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
