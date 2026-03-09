"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/hooks/use-auth"
import { useRouter } from "next/navigation" // Import useRouter
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { User, DollarSign, Sparkles, Settings, Share2, ArrowLeft, Shield } from "lucide-react" // Import ArrowLeft and Shield
import Overview from "@/components/profile/overview"
import BalancesHistory from "@/components/profile/balances-history"
import MinhasRaspadinhas from "@/components/profile/minhas-raspadinhas"
import SettingsTab from "@/components/profile/settings"
import ReferEarn from "@/components/profile/refer-earn"
import AdminPanelEmbed from "@/components/admin/admin-panel-embed"
import { getUserTransactionsLocal, getUserRaspadinhasLocal, getRaspadinhas, PRIMARY_ADMIN_IDENTIFIER } from "@/lib/data"
import type { Transaction, UserRaspadinha, Raspadinha } from "@/lib/types"

export default function ProfilePage() {
  const { user, loading: authLoading } = useAuth() // Removed logout from destructuring
  const router = useRouter()
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [userRaspadinhas, setUserRaspadinhas] = useState<UserRaspadinha[]>([])
  const [allRaspadinhas, setAllRaspadinhas] = useState<Raspadinha[]>([])
  const [loadingData, setLoadingData] = useState(true)
  const isPrimaryAdmin = user?.email?.toLowerCase() === PRIMARY_ADMIN_IDENTIFIER.toLowerCase()

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login")
    } else if (user) {
      const fetchUserData = async () => {
        setLoadingData(true)
        const fetchedTransactions = getUserTransactionsLocal(user.id)
        const fetchedUserRaspadinhas = getUserRaspadinhasLocal(user.id)
        const fetchedAllRaspadinhas = getRaspadinhas()

        setTransactions(fetchedTransactions)
        setUserRaspadinhas(fetchedUserRaspadinhas)
        setAllRaspadinhas(fetchedAllRaspadinhas)
        setLoadingData(false)
      }
      fetchUserData()
    }
  }, [user, authLoading, router])

  if (authLoading || loadingData) {
    return (
      <div className="flex justify-center items-center min-h-[calc(100vh-80px)]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        <p className="ml-4 text-lg text-primary">Carregando dados do perfil...</p>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <main className="container mx-auto px-4 py-8">
      <Card className="w-full max-w-4xl mx-auto">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <div className="flex items-center gap-4">
            {" "}
            {/* Wrap title and back button */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => router.back()}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="h-6 w-6" />
              <span className="sr-only">Voltar</span>
            </Button>
            <CardTitle className="text-2xl font-bold flex items-center gap-2">
              <User className="h-7 w-7 text-primary" /> Olá, {user.username}!
            </CardTitle>
          </div>
          {/* Removed the "Sair" button from here */}
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="overview" className="w-full">
            <TabsList className={`grid w-full ${isPrimaryAdmin ? "grid-cols-6" : "grid-cols-5"}`}>
              <TabsTrigger value="overview">
                <User className="h-4 w-4 mr-2" /> Visão Geral
              </TabsTrigger>
              <TabsTrigger value="balances">
                <DollarSign className="h-4 w-4 mr-2" /> Saldos e Histórico
              </TabsTrigger>
              <TabsTrigger value="raspadinhas">
                <Sparkles className="h-4 w-4 mr-2" /> Minhas Raspadinhas
              </TabsTrigger>
              <TabsTrigger value="settings">
                <Settings className="h-4 w-4 mr-2" /> Configurações
              </TabsTrigger>
              <TabsTrigger value="refer">
                <Share2 className="h-4 w-4 mr-2" /> Indique e Ganhe
              </TabsTrigger>
              {isPrimaryAdmin && (
                <TabsTrigger value="admin">
                  <Shield className="h-4 w-4 mr-2" /> Admin
                </TabsTrigger>
              )}
            </TabsList>
            <div className="mt-6">
              <TabsContent value="overview">
                <Overview user={user} />
              </TabsContent>
              <TabsContent value="balances">
                <BalancesHistory transactions={transactions} />
              </TabsContent>
              <TabsContent value="raspadinhas">
                <MinhasRaspadinhas userScratchcards={userRaspadinhas} allScratchcards={allRaspadinhas} />
              </TabsContent>
              <TabsContent value="settings">
                <SettingsTab user={user} />
              </TabsContent>
              <TabsContent value="refer">
                <ReferEarn />
              </TabsContent>
              {isPrimaryAdmin && (
                <TabsContent value="admin">
                  <AdminPanelEmbed />
                </TabsContent>
              )}
            </div>
          </Tabs>
        </CardContent>
      </Card>
    </main>
  )
}
