"use client"

import AuthForm from "@/components/auth-form"
import { useAuth } from "@/hooks/use-auth"
import { useRouter, useSearchParams } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import {
  assignReferralLocal,
  generateAffiliateCodeLocal,
  getUserByAffiliateCodeLocal,
  grantWheelSpinsLocal,
  getUserByIdLocal,
  updateUserLocal,
  createAffiliateReferral,
} from "@/lib/data"

export default function SignupPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const search = useSearchParams()
  const [capturedRef, setCapturedRef] = useState<string | null>(null)
  const referralHandled = useRef(false)

  // Captura ?ref= do link e guarda temporariamente
  useEffect(() => {
    const refCode = search?.get("ref")
    if (refCode) {
      try {
        localStorage.setItem("pending_ref_code", refCode)
        setCapturedRef(refCode)
      } catch {}
    }
  }, [search])

  // Após logar/cadastrar, vincula a indicação, concede 1 giro ao indicador e segue para o perfil
  useEffect(() => {
    if (loading || referralHandled.current) return
    if (user) {
      referralHandled.current = true
      try {
        const refCode = localStorage.getItem("pending_ref_code")
        if (refCode) {
          const referrer = getUserByAffiliateCodeLocal(refCode)
          const me = getUserByIdLocal(user.id)

          console.log("[v0] Processando referral:", { refCode, referrer: referrer?.username, me: me?.username })

          if (referrer && me && !me.referred_by && referrer.id !== me.id) {
            // Vincula o indicado ao indicador
            assignReferralLocal(referrer.id, me.id)

            // Cria registro de afiliado (aparece no admin automaticamente)
            const affiliateRecord = createAffiliateReferral(referrer.id, me.id)
            console.log("[v0] Registro de afiliado criado:", affiliateRecord)

            // Gera código próprio se ainda não tiver
            if (!me.affiliate_code) {
              generateAffiliateCodeLocal(me.id)
            }

            // Concede 1 giro grátis ao indicador
            grantWheelSpinsLocal(referrer.id, 1)

            // Atualiza métricas básicas
            const updatedReferrer = getUserByIdLocal(referrer.id)
            if (updatedReferrer) {
              updatedReferrer.affiliate_signups = (updatedReferrer.affiliate_signups || 0) + 1
              updateUserLocal(updatedReferrer)
            }

            console.log("[v0] Referral processado com sucesso")
          } else {
            console.log("[v0] Referral não processado:", {
              hasReferrer: !!referrer,
              hasMe: !!me,
              alreadyReferred: me?.referred_by,
              sameUser: referrer?.id === me?.id,
            })
          }
          localStorage.removeItem("pending_ref_code")
        }
      } catch (error) {
        console.error("[v0] Erro ao processar referral:", error)
      }
      router.push("/profile")
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center betting-bg">
        <div className="floating-elements">
          <div className="floating-coin"></div>
          <div className="floating-coin"></div>
          <div className="floating-coin"></div>
          <div className="floating-coin"></div>
          <div className="floating-coin"></div>
        </div>
        <div className="neon-loader w-10 h-10"></div>
        <span className="sr-only">Carregando...</span>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center betting-bg">
      <div className="floating-elements">
        <div className="floating-coin"></div>
        <div className="floating-coin"></div>
        <div className="floating-coin"></div>
        <div className="floating-coin"></div>
        <div className="floating-coin"></div>
      </div>
      <div className="relative z-10 w-full max-w-md mx-auto px-4">
        <AuthForm type="signup" />
        {capturedRef ? (
          <p className="mt-3 text-center text-sm text-emerald-300">
            {"✓ Aplicando código de indicação: "}
            <span className="font-semibold">{capturedRef}</span>
          </p>
        ) : null}
      </div>
    </div>
  )
}
