"use client"

import { DepositForm } from "@/components/deposit-form"
import { useAuth } from "@/hooks/use-auth"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import { Loader2, ArrowLeft } from "@/lib/icons"
import { Button } from "@/components/ui/button"

export default function DepositarPage() {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login")
    }
  }, [user, loading, router])

  if (loading || !user) {
    return (
      <div className="flex min-h-[calc(100vh-64px)] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <span className="sr-only">Carregando...</span>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-4 md:p-6">
      <div className="flex items-center gap-4 mb-6">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => router.back()}
          className="text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-6 w-6" />
          <span className="sr-only">Voltar</span>
        </Button>
        <h1 className="text-3xl font-bold text-foreground">Área de Depósito</h1>
      </div>
      <DepositForm />
    </div>
  )
}
