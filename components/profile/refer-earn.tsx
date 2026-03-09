"use client"

import { useEffect, useMemo, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/hooks/use-auth"
import { Share2, Users, Gift, Copy, DollarSign } from "lucide-react"
import { ensureAffiliateCodesForAllLocal, generateAffiliateCodeLocal, getUsersLocal, getAffiliateLTV } from "@/lib/data"

export default function ReferEarn() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [affiliateData, setAffiliateData] = useState<ReturnType<typeof getAffiliateLTV> | null>(null)

  // Garante que todos tenham código e que o usuário atual tenha um
  useEffect(() => {
    ensureAffiliateCodesForAllLocal()
    if (user && !user.affiliate_code) {
      try {
        generateAffiliateCodeLocal(user.id)
      } catch {}
    }
  }, [user])

  useEffect(() => {
    if (user) {
      const data = getAffiliateLTV(user.id)
      setAffiliateData(data)
    }
  }, [user])

  const myUser = useMemo(() => {
    if (!user) return undefined
    return getUsersLocal().find((u) => u.id === user.id) || user
  }, [user])

  const referralCode = useMemo(() => {
    if (!myUser) return "ABC123"
    return myUser.affiliate_code || "ABC123"
  }, [myUser])

  const referralLink = useMemo(() => {
    if (typeof window === "undefined") return ""
    return `${window.location.origin}/signup?ref=${referralCode}`
  }, [referralCode])

  const commissionRate = (myUser?.affiliate_commission_rate || 0.1) * 100

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text).then(() => {
      toast({
        title: "Copiado!",
        description: `${type} copiado para a área de transferência.`,
      })
    })
  }

  const shareReferral = () => {
    if (navigator.share) {
      navigator.share({
        title: "Participe da melhor plataforma de rifas!",
        text: "Use meu código de indicação e ganhe bônus!",
        url: referralLink,
      })
    } else {
      copyToClipboard(referralLink, "Link de indicação")
    }
  }

  const inputClass =
    "bg-neutral-900 border-neutral-800 text-neutral-100 placeholder-neutral-500 focus-visible:ring-neutral-700"

  return (
    <div className="space-y-6">
      {/* Estatísticas de Indicação */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-neutral-900 border-neutral-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-neutral-300">Total Indicados</CardTitle>
            <Users className="h-4 w-4 text-neutral-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-neutral-100">{affiliateData?.totalReferrals || 0}</div>
            <p className="text-xs text-neutral-400">Usuários cadastrados</p>
          </CardContent>
        </Card>

        <Card className="bg-neutral-900 border-neutral-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-neutral-300">Total Ganho</CardTitle>
            <DollarSign className="h-4 w-4 text-neutral-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-emerald-400">
              R$ {(affiliateData?.totalCommissions || 0).toFixed(2)}
            </div>
            <p className="text-xs text-neutral-400">Comissões recebidas</p>
          </CardContent>
        </Card>

        <Card className="bg-neutral-900 border-neutral-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-neutral-300">Depósitos dos Indicados</CardTitle>
            <Gift className="h-4 w-4 text-neutral-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-amber-400">
              R$ {(affiliateData?.totalDeposits || 0).toFixed(2)}
            </div>
            <p className="text-xs text-neutral-400">Total depositado</p>
          </CardContent>
        </Card>

        <Card className="bg-neutral-900 border-neutral-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-neutral-300">Taxa CPA</CardTitle>
            <Share2 className="h-4 w-4 text-neutral-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-neutral-100">{commissionRate}%</div>
            <p className="text-xs text-neutral-400">Por cada depósito</p>
          </CardContent>
        </Card>
      </div>

      {/* Código e Link de Indicação */}
      <Card className="bg-neutral-900 border-neutral-800">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-neutral-200">
            <Share2 className="h-5 w-5 text-neutral-400" />
            Seu Código de Indicação
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium text-neutral-300">Código</label>
            <div className="flex gap-2 mt-1">
              <Input value={referralCode} readOnly className={inputClass} />
              <Button
                variant="outline"
                size="sm"
                className="border-neutral-700 text-neutral-200 bg-transparent"
                onClick={() => copyToClipboard(referralCode, "Código")}
              >
                <Copy className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-neutral-300">Link</label>
            <div className="flex gap-2 mt-1">
              <Input value={referralLink} readOnly className={inputClass} />
              <Button
                variant="outline"
                size="sm"
                className="border-neutral-700 text-neutral-200 bg-transparent"
                onClick={() => copyToClipboard(referralLink, "Link")}
              >
                <Copy className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              onClick={shareReferral}
              className="bg-neutral-800 hover:bg-neutral-700 text-neutral-100 border border-neutral-700"
            >
              <Share2 className="h-4 w-4 mr-2" />
              Compartilhar
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Como Funciona */}
      <Card className="bg-neutral-900 border-neutral-800">
        <CardHeader>
          <CardTitle className="text-neutral-200">Como Funciona o Sistema de Afiliados CPA</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 rounded-lg border border-neutral-800 bg-neutral-950/40">
              <div className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 bg-neutral-800">
                <Share2 className="h-6 w-6 text-neutral-300" />
              </div>
              <h3 className="font-semibold mb-2 text-neutral-200">1. Compartilhe</h3>
              <p className="text-sm text-neutral-400">Envie seu link de afiliado para amigos</p>
            </div>

            <div className="text-center p-4 rounded-lg border border-neutral-800 bg-neutral-950/40">
              <div className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 bg-neutral-800">
                <Users className="h-6 w-6 text-neutral-300" />
              </div>
              <h3 className="font-semibold mb-2 text-neutral-200">2. Eles Depositam</h3>
              <p className="text-sm text-neutral-400">
                Quando seus indicados depositarem, você ganha {commissionRate}%
              </p>
            </div>

            <div className="text-center p-4 rounded-lg border border-neutral-800 bg-neutral-950/40">
              <div className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 bg-neutral-800">
                <DollarSign className="h-6 w-6 text-neutral-300" />
              </div>
              <h3 className="font-semibold mb-2 text-neutral-200">3. Ganhe Comissão</h3>
              <p className="text-sm text-neutral-400">
                Receba comissão automaticamente a cada depósito dos seus indicados
              </p>
            </div>
          </div>

          <div className="mt-4 p-4 bg-emerald-950/20 border border-emerald-900/30 rounded-lg">
            <h4 className="font-semibold text-emerald-400 mb-2">Meta de Bônus:</h4>
            <p className="text-sm text-neutral-300">
              Convide 15 amigos e ganhe R$ 100 quando os 15 depositarem na plataforma!
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Indicações Recentes */}
      <Card className="bg-neutral-900 border-neutral-800">
        <CardHeader>
          <CardTitle className="text-neutral-200">Indicações Recentes</CardTitle>
        </CardHeader>
        <CardContent>
          {!affiliateData || affiliateData.referrals.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-neutral-400">Nenhuma indicação ainda.</p>
              <p className="text-sm text-neutral-500 mt-1">Compartilhe seu link para começar a ganhar!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {affiliateData.referrals.map((referral) => (
                <div
                  key={referral.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-neutral-950/40 border border-neutral-800"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-neutral-800 flex items-center justify-center">
                      <Users className="h-4 w-4 text-neutral-300" />
                    </div>
                    <div>
                      <p className="font-medium text-neutral-200">{referral.referred_username}</p>
                      <p className="text-sm text-neutral-400">
                        {new Date(referral.created_at).toLocaleDateString("pt-BR")}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-emerald-400">R$ {referral.commission_earned.toFixed(2)}</p>
                    <p className="text-xs text-neutral-400">Dep: R$ {referral.total_deposited.toFixed(2)}</p>
                    <Badge
                      variant={referral.status === "active" ? "default" : "outline"}
                      className={
                        referral.status === "active"
                          ? "bg-emerald-900 text-emerald-200 hover:bg-emerald-900"
                          : "border-neutral-700 text-neutral-300"
                      }
                    >
                      {referral.status === "active" ? "Ativo" : "Pendente"}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
