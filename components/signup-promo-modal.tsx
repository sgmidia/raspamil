"use client"

import type React from "react"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { useToast } from "@/components/ui/use-toast"
import { useAuth } from "@/hooks/use-auth"
import { useRouter } from "next/navigation"
import { Sparkles, Gift, DollarSign, Eye, EyeOff } from "@/lib/icons"

interface SignupPromoModalProps {
  isOpen: boolean
  onClose: () => void
}

export default function SignupPromoModal({ isOpen, onClose }: SignupPromoModalProps) {
  const [email, setEmail] = useState("")
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const { signup, loading } = useAuth()
  const { toast } = useToast()
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!username.trim()) {
      toast({
        title: "⚠️ Campo obrigatório",
        description: "Por favor, insira um nome de usuário.",
        variant: "destructive",
      })
      return
    }

    const { user, error } = await signup(email, username, password)
    if (user) {
      toast({
        title: "🎉 Cadastro realizado!",
        description: `Bem-vindo, ${user.username}! Você ganhou R$ 3,00 de bônus e uma raspadinha grátis!`,
        variant: "success",
        duration: 6000,
      })
      onClose()
      router.push("/raspadinhas")
    } else {
      toast({
        title: "❌ Erro no Cadastro",
        description: error || "Tente novamente.",
        variant: "destructive",
      })
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[480px] p-0 overflow-hidden">
        <div className="bg-gradient-to-br from-primary/20 via-primary/10 to-background p-6">
          <DialogHeader className="text-center space-y-4">
            <div className="flex justify-center">
              <div className="relative">
                <Gift className="h-12 w-12 text-primary" />
                <Sparkles className="h-6 w-6 text-yellow-500 absolute -top-1 -right-1 animate-pulse" />
              </div>
            </div>
            <DialogTitle className="text-2xl font-bold">🎁 Oferta Especial!</DialogTitle>
            <DialogDescription className="text-base">
              Cadastre-se agora e ganhe bônus incríveis para começar a jogar!
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-6">
            <Card className="border-green-200 bg-green-50">
              <CardContent className="p-4 text-center">
                <DollarSign className="h-8 w-8 text-green-600 mx-auto mb-2" />
                <h3 className="font-bold text-green-800">R$ 3,00 de Bônus</h3>
                <p className="text-sm text-green-700">Creditado no seu saldo</p>
              </CardContent>
            </Card>

            <Card className="border-purple-200 bg-purple-50">
              <CardContent className="p-4 text-center">
                <Sparkles className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                <h3 className="font-bold text-purple-800">Raspadinha Grátis</h3>
                <p className="text-sm text-purple-700">Para você jogar agora</p>
              </CardContent>
            </Card>
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-6">
            <p className="text-sm text-yellow-800 text-center">
              <strong>Atenção:</strong> O bônus de R$ 3,00 só pode ser usado na rifa de R$ 1,00!
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="promo-username">👤 Nome de Usuário</Label>
              <Input
                id="promo-username"
                type="text"
                placeholder="Seu nome de usuário"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="h-11"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="promo-email">📧 Email</Label>
              <Input
                id="promo-email"
                type="email"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-11"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="promo-password">🔒 Senha</Label>
              <div className="relative">
                <Input
                  id="promo-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="********"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="h-11 pr-12"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-11 px-3 hover:bg-transparent"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </Button>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <Button type="button" variant="outline" onClick={onClose} className="flex-1 bg-transparent">
                Agora Não
              </Button>
              <Button type="submit" disabled={loading} className="flex-1 bg-gradient-to-r from-primary to-primary/80">
                {loading ? "Cadastrando..." : "🎁 Quero os Bônus!"}
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  )
}
