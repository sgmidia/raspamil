"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/components/ui/use-toast"
import { useAuth } from "@/hooks/use-auth"
import { useRouter } from "next/navigation"
import { Eye, EyeOff, Sparkles, DollarSign } from "lucide-react"
import Link from "next/link"

interface AuthFormProps {
  type: "login" | "signup"
}

export default function AuthForm({ type }: AuthFormProps) {
  const [email, setEmail] = useState("")
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const { login, signup, loading } = useAuth()
  const { toast } = useToast()
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (type === "login") {
      const { user, error } = await login(email, password)
      if (user) {
        toast({
          title: "🎉 Login realizado!",
          description: `Bem-vindo de volta, ${user.username}!`,
          variant: "success",
        })
        router.push("/")
      } else {
        toast({
          title: "❌ Erro no Login",
          description: error || "Verifique suas credenciais.",
          variant: "destructive",
        })
      }
    } else {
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
          description: `Bem-vindo, ${user.username}! Sua conta foi criada.`,
          variant: "success",
        })
        router.push("/")
      } else {
        toast({
          title: "❌ Erro no Cadastro",
          description: error || "Tente novamente.",
          variant: "destructive",
        })
      }
    }
  }

  return (
    <Card className="w-full">
      <CardHeader className="text-center space-y-4">
        <div className="flex items-center justify-center gap-3">
          <div className="relative">
            <DollarSign className="h-8 w-8 text-primary" />
            <Sparkles className="h-4 w-4 text-warning absolute -top-1 -right-1" />
          </div>
          <span className="text-2xl font-bold">Rifa Online</span>
        </div>
        <CardTitle className="text-3xl font-bold">{type === "login" ? "🎯 Entrar" : "🚀 Cadastre-se"}</CardTitle>
        <CardDescription className="text-muted-foreground">
          {type === "login" ? "Acesse sua conta com segurança." : "Crie sua conta para começar a jogar."}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          {type === "signup" && (
            <div className="space-y-2">
              <Label htmlFor="username" className="font-semibold">
                👤 Nome de Usuário
              </Label>
              <Input
                id="username"
                type="text"
                placeholder="Seu nome de usuário"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="h-12"
              />
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="email" className="font-semibold">
              📧 Email
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="seu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="h-12"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password" className="font-semibold">
              🔒 Senha
            </Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="********"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="h-12 pr-12"
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-0 top-0 h-12 px-3 hover:bg-transparent"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </Button>
            </div>
          </div>
          <Button type="submit" className="w-full h-12 text-lg font-bold" disabled={loading}>
            {loading ? (
              <> {type === "login" ? "Entrando..." : "Cadastrando..."} </>
            ) : (
              <>{type === "login" ? "🎯 Entrar Agora" : "🚀 Criar Conta"}</>
            )}
          </Button>
        </form>

        <div className="text-center">
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">ou</span>
            </div>
          </div>
        </div>

        <div className="text-center text-sm">
          {type === "login" ? (
            <p className="text-muted-foreground">
              Não tem uma conta?{" "}
              <Link href="/signup" className="text-primary hover:text-primary/80 font-bold transition-colors">
                🎁 Cadastre-se grátis
              </Link>
            </p>
          ) : (
            <p className="text-muted-foreground">
              Já tem uma conta?{" "}
              <Link href="/login" className="text-primary hover:text-primary/80 font-bold transition-colors">
                🎯 Fazer login
              </Link>
            </p>
          )}
        </div>

        {type === "signup" && (
          <div className="p-4 border rounded-md">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5" />
              <span className="font-bold">Bônus de Boas-vindas!</span>
            </div>
            <p className="text-sm mt-1 text-muted-foreground">
              Cadastre-se agora e ganhe créditos para começar a jogar!
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
