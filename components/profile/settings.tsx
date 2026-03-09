"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { useToast } from "@/components/ui/use-toast"
import { useAuth } from "@/hooks/use-auth"
import { atualizarUsuario } from "@/lib/data"
import { User, Bell, Shield, Palette } from "lucide-react"
import ThemeManager from "@/components/theme-manager"

export default function ProfileSettings() {
  const { user, updateUser } = useAuth()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    username: user?.username || "",
    email: user?.email || "",
  })
  const [notifications, setNotifications] = useState({
    email: true,
    push: false,
    sms: false,
  })

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleNotificationChange = (type: string, checked: boolean) => {
    setNotifications((prev) => ({ ...prev, [type]: checked }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return

    setLoading(true)
    try {
      const updatedUser = {
        ...user,
        username: formData.username,
        email: formData.email,
        updated_at: new Date().toISOString(),
      }

      atualizarUsuario(updatedUser)
      updateUser(updatedUser)

      toast({
        title: "Perfil atualizado!",
        description: "Suas informações foram salvas com sucesso.",
      })
    } catch (error) {
      console.error("Erro ao atualizar perfil:", error)
      toast({
        title: "Erro",
        description: "Não foi possível atualizar o perfil.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const inputClass =
    "bg-neutral-900 border-neutral-800 text-neutral-100 placeholder-neutral-500 focus-visible:ring-neutral-700"

  const buttonNeutral = "bg-neutral-800 hover:bg-neutral-700 text-neutral-100 border border-neutral-700"

  return (
    <div className="space-y-6">
      {/* Informações Pessoais */}
      <Card className="bg-neutral-900 border-neutral-800">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-neutral-200">
            <User className="h-5 w-5 text-neutral-400" />
            Informações Pessoais
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="username" className="text-neutral-300">
                  Nome de Usuário
                </Label>
                <Input
                  id="username"
                  name="username"
                  value={formData.username}
                  onChange={handleInputChange}
                  className={inputClass}
                />
              </div>
              <div>
                <Label htmlFor="email" className="text-neutral-300">
                  E-mail
                </Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className={inputClass}
                />
              </div>
            </div>
            <Button type="submit" disabled={loading} className={buttonNeutral}>
              {loading ? "Salvando..." : "Salvar Alterações"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Notificações */}
      <Card className="bg-neutral-900 border-neutral-800">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-neutral-200">
            <Bell className="h-5 w-5 text-neutral-400" />
            Notificações
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="email-notifications" className="text-neutral-300">
                Notificações por E-mail
              </Label>
              <p className="text-sm text-neutral-400">Receba atualizações sobre rifas e prêmios</p>
            </div>
            <Switch
              id="email-notifications"
              checked={notifications.email}
              onCheckedChange={(checked) => handleNotificationChange("email", checked)}
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="push-notifications" className="text-neutral-300">
                Notificações Push
              </Label>
              <p className="text-sm text-neutral-400">Receba notificações no navegador</p>
            </div>
            <Switch
              id="push-notifications"
              checked={notifications.push}
              onCheckedChange={(checked) => handleNotificationChange("push", checked)}
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="sms-notifications" className="text-neutral-300">
                Notificações SMS
              </Label>
              <p className="text-sm text-neutral-400">Receba SMS sobre sorteios importantes</p>
            </div>
            <Switch
              id="sms-notifications"
              checked={notifications.sms}
              onCheckedChange={(checked) => handleNotificationChange("sms", checked)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Tema */}
      <Card className="bg-neutral-900 border-neutral-800">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-neutral-200">
            <Palette className="h-5 w-5 text-neutral-400" />
            Personalização
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ThemeManager />
        </CardContent>
      </Card>

      {/* Segurança */}
      <Card className="bg-neutral-900 border-neutral-800">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-neutral-200">
            <Shield className="h-5 w-5 text-neutral-400" />
            Segurança
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label className="text-neutral-300">Alterar Senha</Label>
            <p className="text-sm text-neutral-400 mb-2">Mantenha sua conta segura com uma senha forte</p>
            <Button variant="outline" className="w-full md:w-auto border-neutral-700 text-neutral-200 bg-transparent">
              Alterar Senha
            </Button>
          </div>
          <div>
            <Label className="text-neutral-300">Autenticação de Dois Fatores</Label>
            <p className="text-sm text-neutral-400 mb-2">Adicione uma camada extra de segurança à sua conta</p>
            <Button variant="outline" className="w-full md:w-auto border-neutral-700 text-neutral-200 bg-transparent">
              Configurar 2FA
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
