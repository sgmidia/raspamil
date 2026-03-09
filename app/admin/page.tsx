"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/hooks/use-auth"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent } from "@/components/ui/tabs"
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar"
import AdminSidebar from "@/components/admin/admin-sidebar"
import AdminDashboardCharts from "@/components/admin/admin-dashboard-charts"
import {
  Shield,
  Users,
  Ticket,
  Sparkles,
  ImageIcon as ImageIconLucide,
  BarChart3,
  Palette,
  Crown,
  AlertTriangle,
  LogIn,
  Lock,
  Unlock,
  DollarSign,
  Banknote,
  Aperture,
  Gift,
  Trash2,
  UserPlus,
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import {
  getBanners,
  getUsersLocal,
  carregarRifas,
  getRaspadinhas,
  getWithdrawalRequests,
  toggleAdminStatusLocal,
  toggleUserBlockStatusLocal,
  PRIMARY_ADMIN_IDENTIFIER,
} from "@/lib/data"
import BannerManager from "@/components/admin/banner-manager"
import ThemeManager from "@/components/theme-manager"
import RifaManager from "@/components/admin/rifa-manager"
import ScratchcardManager from "@/components/admin/scratchcard-manager"
import ReportsManager from "@/components/admin/reports-manager"
import WithdrawalManager from "@/components/admin/withdrawal-manager"
import DepositsDashboard from "@/components/admin/deposit-dashboard"
import WheelManager from "@/components/admin/wheel-manager"
import PromotionManager from "@/components/admin/promotion-manager"
import UserBalanceManager from "@/components/admin/user-manager"
import LTVDashboard from "@/components/admin/ltv-dashboard"
import DataManagement from "@/components/admin/data-management"
import AffiliateManager from "@/components/admin/affiliate-manager"
import EmployeesManager from "@/components/admin/employees-manager"
import FinanceiroManager from "@/components/admin/financeiro-manager"
import type { Banner, User, Rifa, Raspadinha, WithdrawalRequest } from "@/lib/types"

export default function AdminPage() {
  const { user, loading: authLoading, refreshUser } = useAuth()
  const router = useRouter()
  const { toast } = useToast()
  const [banners, setBanners] = useState<Banner[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [rifas, setRifas] = useState<Rifa[]>([])
  const [raspadinhas, setRaspadinhas] = useState<Raspadinha[]>([])
  const [withdrawalRequests, setWithdrawalRequests] = useState<WithdrawalRequest[]>([])
  const [loadingData, setLoadingData] = useState(true)
  const [debugInfo, setDebugInfo] = useState<any>(null)
  const [isAuthorized, setIsAuthorized] = useState(false)
  const [activeTab, setActiveTab] = useState("overview")

  const handleEmergencyAdmin = () => {
    if (user) {
      const success = toggleAdminStatusLocal(user.id, true)
      if (success) {
        refreshUser()
        toast({
          title: "👑 Admin Ativado!",
          description: "Você agora tem privilégios de administrador.",
          variant: "success",
        })
        window.location.reload()
      } else {
        toast({
          title: "Erro",
          description: "Não foi possível ativar o admin de emergência.",
          variant: "destructive",
        })
      }
    }
  }

  useEffect(() => {
    setDebugInfo({
      authLoading,
      hasUser: !!user,
      userEmail: user?.email,
      username: user?.username,
      isAdmin: user?.isAdmin,
      isBlocked: user?.isBlocked,
      timestamp: new Date().toISOString(),
    })

    if (!authLoading) {
      if (!user) {
        setIsAuthorized(false)
        setLoadingData(false)
        toast({
          title: "🚫 Acesso Negado",
          description: "Você precisa estar logado para acessar esta área.",
          variant: "destructive",
        })
        return
      }

      if (user.email?.toLowerCase() === PRIMARY_ADMIN_IDENTIFIER.toLowerCase() && !user.isAdmin) {
        handleEmergencyAdmin()
        return
      }

      if (!user.isAdmin) {
        setIsAuthorized(false)
        setLoadingData(false)
        toast({
          title: "🔒 Área Restrita",
          description: "Apenas administradores podem acessar esta área.",
          variant: "destructive",
        })
        return
      }

      setIsAuthorized(true)
      const fetchData = async () => {
        setLoadingData(true)
        try {
          const fetchedBanners = getBanners()
          const fetchedUsers = getUsersLocal()
          const fetchedRifas = carregarRifas()
          const fetchedRaspadinhas = getRaspadinhas()
          const fetchedWithdrawals = getWithdrawalRequests()

          setBanners(fetchedBanners)
          setUsers(fetchedUsers)
          setRifas(fetchedRifas)
          setRaspadinhas(fetchedRaspadinhas)
          setWithdrawalRequests(fetchedWithdrawals)
        } catch (error) {
          console.error("Erro ao carregar dados do admin:", error)
          toast({
            title: "❌ Erro",
            description: "Não foi possível carregar os dados administrativos.",
            variant: "destructive",
          })
        } finally {
          setLoadingData(false)
        }
      }
      fetchData()
    }
  }, [user, authLoading, router, toast, refreshUser])

  const handleBannerChange = () => setBanners(getBanners())
  const handleRifaChange = () => setRifas(carregarRifas())
  const handleScratchcardChange = () => setRaspadinhas(getRaspadinhas())
  const handleWithdrawalChange = () => setWithdrawalRequests(getWithdrawalRequests())

  const handleToggleAdminStatus = (targetUserId: string, makeAdmin: boolean) => {
    if (!user || (user.id === targetUserId && !makeAdmin)) {
      toast({
        title: "Ação Bloqueada",
        description: "Você não pode rebaixar a si mesmo ou o admin principal.",
        variant: "destructive",
      })
      return
    }

    const target = users.find((u) => u.id === targetUserId)
    if (target && target.email?.toLowerCase() === PRIMARY_ADMIN_IDENTIFIER.toLowerCase()) {
      toast({
        title: "Ação Bloqueada",
        description: "O admin principal não pode ser rebaixado ou alterado.",
        variant: "destructive",
      })
      return
    }

    const success = toggleAdminStatusLocal(targetUserId, makeAdmin)
    if (success) {
      setUsers(getUsersLocal())
      toast({
        title: "Sucesso!",
        description: `Usuário ${makeAdmin ? "promovido" : "rebaixado"} com sucesso.`,
        variant: "success",
      })
    } else {
      toast({
        title: "Erro",
        description: "Não foi possível alterar o status do usuário.",
        variant: "destructive",
      })
    }
  }

  const handleToggleBlockStatus = (targetUserId: string, isBlocked: boolean) => {
    if (!user || user.id === targetUserId) {
      toast({
        title: "Ação Bloqueada",
        description: "Você não pode bloquear ou desbloquear a si mesmo.",
        variant: "destructive",
      })
      return
    }

    const target = users.find((u) => u.id === targetUserId)
    if (target && target.email?.toLowerCase() === PRIMARY_ADMIN_IDENTIFIER.toLowerCase()) {
      toast({
        title: "Ação Bloqueada",
        description: "O admin principal não pode ser bloqueado ou desbloqueado.",
        variant: "destructive",
      })
      return
    }

    const success = toggleUserBlockStatusLocal(targetUserId, isBlocked)
    if (success) {
      setUsers(getUsersLocal())
      toast({
        title: "Sucesso!",
        description: `Usuário ${isBlocked ? "bloqueado" : "desbloqueado"} com sucesso.`,
        variant: "success",
      })
    } else {
      toast({
        title: "Erro",
        description: "Não foi possível alterar o status de bloqueio do usuário.",
        variant: "destructive",
      })
    }
  }

  if (authLoading || loadingData) {
    return (
      <div className="flex justify-center items-center min-h-[calc(100vh-80px)] betting-bg">
        <div className="text-center">
          <div className="w-12 h-12 mx-auto mb-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="text-lg">Carregando painel administrativo...</p>
          {debugInfo && (
            <div className="mt-4 p-4 border rounded text-xs text-left max-w-md">
              <h4 className="font-bold mb-2">Debug:</h4>
              <pre>{JSON.stringify(debugInfo, null, 2)}</pre>
            </div>
          )}
        </div>
      </div>
    )
  }

  if (!isAuthorized) {
    if (!user) {
      return (
        <div className="flex justify-center items-center min-h-[calc(100vh-80px)] betting-bg">
          <Card className="max-w-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-6 w-6" /> Acesso Negado
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground">Você precisa estar logado para acessar esta área.</p>
              <Button onClick={() => router.push("/login")} className="w-full">
                <LogIn className="h-4 w-4 mr-2" /> Fazer Login
              </Button>
              <Button variant="outline" onClick={() => router.push("/")} className="w-full">
                Voltar ao Início
              </Button>
            </CardContent>
          </Card>
        </div>
      )
    }

    return (
      <div className="flex justify-center items-center min-h-[calc(100vh-80px)] betting-bg">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-6 w-6" /> Área Restrita
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">Apenas administradores podem acessar esta área.</p>
            {user.email?.toLowerCase() === PRIMARY_ADMIN_IDENTIFIER.toLowerCase() && (
              <div className="space-y-4">
                <div className="p-4 border rounded">
                  <p className="text-orange-500 text-sm">
                    Detectamos que você é o proprietário. Clique abaixo para ativar admin.
                  </p>
                </div>
                <Button onClick={handleEmergencyAdmin} className="w-full">
                  Ativar Admin de Emergência
                </Button>
              </div>
            )}
            <div className="text-xs text-muted-foreground space-y-1">
              <p>Usuário: {user.username}</p>
              <p>Email: {user.email}</p>
              <p>Admin: {user.isAdmin ? "Sim" : "Não"}</p>
            </div>
            <Button variant="outline" onClick={() => router.push("/")} className="w-full">
              Voltar ao Início
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const activeRifas = rifas.filter((r) => r.status === "ativa").length
  const activeRaspadinhas = raspadinhas.filter((r) => r.ativa).length
  const activeBanners = banners.filter((b) => b.is_active).length
  const pendingWithdrawals = withdrawalRequests.filter((w) => w.status === "pending").length

  return (
    <SidebarProvider>
      <AdminSidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        pendingWithdrawals={pendingWithdrawals}
        username={user?.username}
      />
      <SidebarInset>
        <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b bg-background/95 px-6 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <CardTitle className="text-xl font-bold flex items-center gap-2">
            <div className="relative">
              <Shield className="h-6 w-6 text-primary" />
              <Crown className="h-3 w-3 text-yellow-500 absolute -top-0.5 -right-0.5" />
            </div>
            Painel Administrativo
          </CardTitle>
          <div className="ml-auto p-2 border rounded-md bg-muted/50">
            <div className="text-sm text-muted-foreground">
              Admin: <span className="font-bold text-primary">{user.username}</span>
            </div>
            <div className="text-xs text-muted-foreground">Email: {user.email}</div>
            <div className="text-xs text-primary">Saldo: R$ {user.balance.toFixed(2)}</div>
          </div>
        </header>
        <main className="flex-1 overflow-auto">
          <div className="container mx-auto p-6">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <div className="mt-4">
              <TabsContent value="overview" className="mt-0 focus-visible:outline-none">
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold tracking-tight">Dashboard</h2>
                  </div>
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3">
                        <Crown className="h-8 w-8 text-yellow-500" />
                        <div>
                          <h3 className="text-lg font-bold text-green-600">Acesso Admin Confirmado!</h3>
                          <p className="text-sm text-muted-foreground">Bem-vindo ao painel, {user.username}!</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                    <Card>
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-primary">Total de Usuários</p>
                            <p className="text-3xl font-bold text-primary">{users.length}</p>
                          </div>
                          <Users className="h-10 w-10 text-primary" />
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-green-600">Rifas Ativas</p>
                            <p className="text-3xl font-bold text-green-600">
                              {rifas.filter((r) => r.status === "ativa").length}
                            </p>
                          </div>
                          <Ticket className="h-10 w-10 text-green-600" />
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-orange-500">Raspadinhas Ativas</p>
                            <p className="text-3xl font-bold text-orange-500">
                              {raspadinhas.filter((r) => r.ativa).length}
                            </p>
                          </div>
                          <Sparkles className="h-10 w-10 text-orange-500" />
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium">Banners Ativos</p>
                            <p className="text-3xl font-bold">{activeBanners}</p>
                          </div>
                          <ImageIconLucide className="h-10 w-10" />
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium">Saques Pendentes</p>
                            <p className="text-3xl font-bold">{pendingWithdrawals}</p>
                          </div>
                          <DollarSign className="h-10 w-10" />
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Gráficos de depósitos e indicadores */}
                  <AdminDashboardCharts />
                </div>
              </TabsContent>

              <TabsContent value="users">
                <Card>
                  <CardHeader>
                    <CardTitle className="glow-text">Usuários</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <p className="text-muted-foreground">Lista de todos os usuários cadastrados na plataforma.</p>
                      <div className="overflow-x-auto">
                        <table className="w-full border-collapse">
                          <thead>
                            <tr className="border-b border-primary/20">
                              <th className="text-left p-3 font-bold text-primary">Nome</th>
                              <th className="text-left p-3 font-bold text-primary">Email</th>
                              <th className="text-left p-3 font-bold text-primary">Saldo</th>
                              <th className="text-left p-3 font-bold text-primary">Tipo</th>
                              <th className="text-left p-3 font-bold text-primary">Status</th>
                              <th className="text-left p-3 font-bold text-primary">Ações</th>
                            </tr>
                          </thead>
                          <tbody>
                            {users.map((u) => (
                              <tr key={u.id} className="border-b border-border/20 hover:bg-primary/5">
                                <td className="p-3 flex items-center gap-2">
                                  {u.isAdmin && <Crown className="h-4 w-4 text-warning" />}
                                  {u.username}
                                </td>
                                <td className="p-3">{u.email}</td>
                                <td className="p-3 font-bold text-success">R$ {u.balance.toFixed(2)}</td>
                                <td className="p-3">
                                  {u.isAdmin ? (
                                    <span className="text-warning glow-text-orange font-bold">Admin</span>
                                  ) : (
                                    <span className="text-muted-foreground">Usuário</span>
                                  )}
                                </td>
                                <td className="p-3">
                                  {u.isBlocked ? (
                                    <span className="text-destructive font-bold flex items-center gap-1">
                                      <Lock className="h-4 w-4" /> Bloqueado
                                    </span>
                                  ) : (
                                    <span className="text-success font-bold flex items-center gap-1">
                                      <Unlock className="h-4 w-4" /> Ativo
                                    </span>
                                  )}
                                </td>
                                <td className="p-3 flex gap-2">
                                  {u.email?.toLowerCase() === PRIMARY_ADMIN_IDENTIFIER.toLowerCase() ? (
                                    <Button variant="outline" size="sm" disabled>
                                      Admin Principal
                                    </Button>
                                  ) : (
                                    <>
                                      <Button
                                        variant={u.isAdmin ? "destructive" : "success"}
                                        size="sm"
                                        onClick={() => handleToggleAdminStatus(u.id, !u.isAdmin)}
                                      >
                                        {u.isAdmin ? "Remover Admin" : "Promover a Admin"}
                                      </Button>
                                      <Button
                                        variant={u.isBlocked ? "success" : "destructive"}
                                        size="sm"
                                        onClick={() => handleToggleBlockStatus(u.id, !u.isBlocked)}
                                      >
                                        {u.isBlocked ? "Desbloquear" : "Bloquear"}
                                      </Button>
                                    </>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="employees">
                <EmployeesManager />
              </TabsContent>

              <TabsContent value="rifas">
                <RifaManager initialRifas={rifas} onRifaChange={handleRifaChange} />
              </TabsContent>

              <TabsContent value="raspadinhas">
                <ScratchcardManager initialScratchcards={raspadinhas} onScratchcardChange={handleScratchcardChange} />
              </TabsContent>

              <TabsContent value="banners">
                <BannerManager initialBanners={banners} onBannerChange={handleBannerChange} />
              </TabsContent>

              <TabsContent value="themes">
                <ThemeManager />
              </TabsContent>

              <TabsContent value="withdrawals">
                <WithdrawalManager currentAdminId={user.id} />
              </TabsContent>

              <TabsContent value="deposits">
                <DepositsDashboard users={users} />
              </TabsContent>

              <TabsContent value="finance">
                <FinanceiroManager />
              </TabsContent>

              <TabsContent value="promotions">
                <PromotionManager />
              </TabsContent>

              <TabsContent value="wheel">
                <WheelManager />
              </TabsContent>

              <TabsContent value="reports">
                <ReportsManager />
              </TabsContent>

              <TabsContent value="balance">
                <UserBalanceManager />
              </TabsContent>

              <TabsContent value="ltv">
                <LTVDashboard />
              </TabsContent>

              <TabsContent value="affiliates">
                <AffiliateManager />
              </TabsContent>

              <TabsContent value="data">
                <DataManagement />
              </TabsContent>
              </div>
            </Tabs>
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
