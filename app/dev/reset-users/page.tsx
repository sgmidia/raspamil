"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { AlertTriangle, CheckCircle2, RefreshCw, Shield, LogIn } from "lucide-react"
import { resetUsersToSingleAdmin, setUserPasswordLocal } from "@/lib/data"

const ADMIN_EMAIL = "adminonline@gmail.com"
const ADMIN_USERNAME = "adminonline"
const ADMIN_PASSWORD = "Fuskinha56"

export default function ResetUsersPage() {
  const router = useRouter()
  const [status, setStatus] = useState<"idle" | "working" | "done" | "error">("idle")
  const [message, setMessage] = useState<string | null>(null)
  const [createdUserId, setCreatedUserId] = useState<string | null>(null)

  const handleReset = async () => {
    try {
      setStatus("working")
      setMessage("Limpando usuários e criando admin...")

      // Reseta lista de usuários para conter apenas o admin desejado
      const admin = resetUsersToSingleAdmin(ADMIN_EMAIL, ADMIN_USERNAME, 99999.99)

      // Salva a senha (nota: o login atual pode não validar senha; esta gravação deixa preparado para validar)
      setUserPasswordLocal(ADMIN_EMAIL, ADMIN_PASSWORD)

      // Opcional: limpar uma possível sessão de usuário antiga (chave pode variar conforme o hook use-auth)
      try {
        localStorage.removeItem("rifa_online_v2_current_user_id")
      } catch {}

      setCreatedUserId(admin.id)
      setStatus("done")
      setMessage("Usuários resetados com sucesso. Admin criado.")
    } catch (e: any) {
      console.error(e)
      setStatus("error")
      setMessage(e?.message || "Falha ao resetar usuários")
    }
  }

  const goLogin = () => router.push("/login")
  const goAdmin = () => router.push("/admin")

  return (
    <main className="container mx-auto px-4 py-10 min-h-screen">
      <div className="max-w-xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-6 w-6 text-primary" />
              Resetar Usuários para um único Admin
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded border p-3 text-sm">
              <p className="font-semibold mb-1">O que este botão faz?</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Remove TODOS os usuários atuais (somente no seu navegador via localStorage).</li>
                <li>Cria um único usuário admin com as credenciais abaixo.</li>
                <li>Não altera rifas, raspadinhas, números ou transações existentes.</li>
              </ul>
            </div>

            <div className="rounded border p-3 text-sm">
              <p className="font-semibold mb-1">Credenciais configuradas:</p>
              <p>
                Email: <span className="font-mono">{ADMIN_EMAIL}</span>
              </p>
              <p>
                Senha: <span className="font-mono">{ADMIN_PASSWORD}</span>
              </p>
              <p>
                Usuário: <span className="font-mono">{ADMIN_USERNAME}</span>
              </p>
            </div>

            <Button
              onClick={handleReset}
              disabled={status === "working"}
              className="w-full flex items-center justify-center gap-2"
            >
              {status === "working" ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  Executando...
                </>
              ) : (
                <>
                  <AlertTriangle className="h-4 w-4" />
                  Resetar Usuários e Criar Admin
                </>
              )}
            </Button>

            {status === "done" && (
              <div className="rounded border p-3 text-sm flex items-start gap-2">
                <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5" />
                <div>
                  <p className="font-semibold">Sucesso!</p>
                  <p>{message}</p>
                  <p className="mt-1 text-muted-foreground">
                    Novo admin ID: <span className="font-mono">{createdUserId}</span>
                  </p>
                </div>
              </div>
            )}

            {status === "error" && (
              <div className="rounded border p-3 text-sm text-red-600">{message || "Ocorreu um erro."}</div>
            )}

            <div className="flex gap-2">
              <Button variant="outline" onClick={goLogin} className="flex-1 flex items-center gap-2 bg-transparent">
                <LogIn className="h-4 w-4" />
                Ir para Login
              </Button>
              <Button variant="outline" onClick={goAdmin} className="flex-1 flex items-center gap-2 bg-transparent">
                <Shield className="h-4 w-4" />
                Ir para Admin
              </Button>
            </div>

            <p className="text-xs text-muted-foreground">
              Nota: O fluxo de login atual usa email. A senha está salva para compatibilidade futura; se desejar, posso
              ajustar o hook de autenticação para exigir senha.
            </p>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
