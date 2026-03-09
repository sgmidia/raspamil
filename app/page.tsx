"use client"

import { Sheet, SheetContent } from "@/components/ui/sheet"
import Link from "next/link"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import {
  Menu,
  X,
  User,
  Ticket,
  Trophy,
  Sparkles,
  UserPlus,
  Crown,
  LogIn,
  Gem,
  CircleDollarSign,
} from "lucide-react"
import { useAuth } from "@/hooks/use-auth"
import { useRouter } from "next/navigation"
import { RifaCard } from "@/components/rifa-card"
import { RaspadinhaCard } from "@/components/raspadinha-card"
import type { Banner, Rifa, Raspadinha } from "@/lib/types"
import {
  carregarRifas,
  getRaspadinhas,
  getBanners,
  getUserRaspadinhasLocal,
  scrubBrandReferencesLocal,
} from "@/lib/data"
import { useToast } from "@/hooks/use-toast"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"
import { Card } from "@/components/ui/card"
import Image from "next/image"
import Autoplay from "embla-carousel-autoplay"
import WinnersTicker from "@/components/winners-ticker"
import SignupPromoModal from "@/components/signup-promo-modal"

export default function HomePage() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [activeCategory, setActiveCategory] = useState("destaques")
  const [rifas, setRifas] = useState<Rifa[]>([])
  const [raspadinhas, setRaspadinhas] = useState<Raspadinha[]>([])
  const [banners, setBanners] = useState<Banner[]>([])
  const [loadingContent, setLoadingContent] = useState(true)
  const [showPromoModal, setShowPromoModal] = useState(false)
  const { user, loading: authLoading, logout } = useAuth()
  const { toast } = useToast()
  const router = useRouter()
  const [unraspedCount, setUnraspedCount] = useState(0)

  useEffect(() => {
    // Remover quaisquer referências residuais de marcas/nomes proibidos
    scrubBrandReferencesLocal()

    const fetchData = async () => {
      setLoadingContent(true)
      const [fetchedRifas, fetchedRaspadinhas, fetchedBanners] = await Promise.all([
        carregarRifas(),
        getRaspadinhas(),
        getBanners(),
      ])
      setRifas(fetchedRifas)
      setRaspadinhas(fetchedRaspadinhas)
      setBanners(fetchedBanners.filter((b) => b.is_active))
      setLoadingContent(false)
    }
    fetchData()
  }, [])

  useEffect(() => {
    if (!authLoading && !user) {
      const timer = setTimeout(() => {
        setShowPromoModal(true)
      }, 3000) // 3 segundos

      return () => clearTimeout(timer)
    }
  }, [authLoading, user])

  useEffect(() => {
    if (!user?.id) {
      setUnraspedCount(0)
      return
    }
    const update = () => {
      try {
        const list = getUserRaspadinhasLocal(user.id)
        setUnraspedCount(list.filter((s) => !s.raspada).length)
      } catch {
        setUnraspedCount(0)
      }
    }
    update()
    window.addEventListener("storage", update)
    return () => window.removeEventListener("storage", update)
  }, [user?.id])

  const handleLogout = async () => {
    try {
      await logout()
      toast({
        title: "Até logo",
        description: "Você foi desconectado com sucesso.",
        variant: "success",
      })
    } catch (err) {
      toast({
        title: "Erro ao sair",
        description: err instanceof Error ? err.message : "Ocorreu um erro ao sair. Tente novamente.",
        variant: "destructive",
      })
    }
  }

  const categories = [
    { id: "destaques", name: "Destaques", icon: <Trophy className="h-5 w-5" /> },
    { id: "rifas", name: "Rifas", icon: <Ticket className="h-5 w-5" /> },
    { id: "raspadinhas", name: "Raspadinhas", icon: <Sparkles className="h-5 w-5" /> },
  ]

  const renderContent = () => {
    if (loadingContent) {
      return (
        <div className="flex justify-center items-center h-64">
          <div className="neon-loader w-12 h-12"></div>
          <p className="ml-4 text-lg glow-text">Carregando...</p>
        </div>
      )
    }

    switch (activeCategory) {
      case "destaques":
        return (
          <div className="space-y-10">
            {/* Banner promocional no topo - mais largo */}
            {banners.length > 0 && (
              <section className="w-full py-4 md:py-8">
                <Carousel
                  className="w-full max-w-6xl md:max-w-7xl mx-auto"
                  plugins={[
                    Autoplay({
                      delay: 4000,
                      stopOnInteraction: true,
                    }),
                  ]}
                  opts={{
                    align: "start",
                    loop: true,
                  }}
                >
                  <CarouselContent>
                    {banners.map((banner) => (
                      <CarouselItem key={banner.id}>
                        <Link href={banner.link_url}>
                          <Card className="relative w-full h-72 md:h-96 overflow-hidden rounded-2xl border border-amber-500/20 shadow-xl">
                            <Image
                              src={
                                banner.image_url || "/placeholder.svg?height=384&width=1280&query=home-carousel-banner"
                              }
                              alt={banner.title}
                              fill
                              sizes="(min-width: 1280px) 1280px, 100vw"
                              className="object-cover lg:object-top object-center transition-transform duration-700 will-change-transform hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-6 flex flex-col justify-end text-white">
                              <h3 className="text-2xl md:text-3xl font-bold mb-2 glow-text">{banner.title}</h3>
                              <p className="text-sm md:text-base opacity-90">{banner.description}</p>
                            </div>
                          </Card>
                        </Link>
                      </CarouselItem>
                    ))}
                  </CarouselContent>
                  <CarouselPrevious className="left-4 rounded-full border-2 border-amber-500/40 bg-card hover:bg-amber-500/10 text-amber-600 dark:text-amber-400" />
                  <CarouselNext className="right-4 rounded-full border-2 border-amber-500/40 bg-card hover:bg-amber-500/10 text-amber-600 dark:text-amber-400" />
                </Carousel>
              </section>
            )}

            {/* Letreiro de vencedores logo abaixo do banner */}
            <section>
              <WinnersTicker useRandomNames className="w-full" />
            </section>

            {/* Hero / Área de entrada principal */}
            <section className="relative py-14 md:py-24 rounded-2xl overflow-hidden border border-amber-500/20 bg-gradient-to-br from-card via-card to-amber-950/30 shadow-xl">
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,hsl(38_92%_50%_/_.12),transparent)]" />
              <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-amber-950/20 to-transparent pointer-events-none" />
              <div className="relative z-10 text-center px-6 max-w-4xl mx-auto">
                <div className="inline-flex items-center justify-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-1.5 text-sm font-medium text-amber-600 dark:text-amber-400 mb-6">
                  <Sparkles className="h-4 w-4" />
                  Sorte e prêmios na palma da mão
                </div>
                <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-foreground mb-4">
                  Rifa <span className="text-amber-500 bg-clip-text text-transparent bg-gradient-to-r from-amber-400 to-amber-600">Online</span>
                </h1>
                <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
                  Sua sorte está a um clique de distância. Rifas, raspadinhas e roleta diária.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center flex-wrap">
                  <Button
                    size="lg"
                    className="rounded-xl text-base px-6 py-6 bg-amber-500 hover:bg-amber-600 text-white font-semibold shadow-lg shadow-amber-500/25 transition-all hover:shadow-amber-500/40"
                    onClick={() => setActiveCategory("rifas")}
                  >
                    <Ticket className="mr-2 h-5 w-5" /> Ver Rifas
                  </Button>
                  <Button
                    size="lg"
                    className="rounded-xl text-base px-6 py-6 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold shadow-lg shadow-emerald-500/25 transition-all hover:shadow-emerald-500/40"
                    onClick={() => setActiveCategory("raspadinhas")}
                  >
                    <Sparkles className="mr-2 h-5 w-5" /> Raspadinhas
                  </Button>
                  <Button
                    size="lg"
                    asChild
                    variant="outline"
                    className="rounded-xl text-base px-6 py-6 border-2 border-amber-500/50 text-amber-600 dark:text-amber-400 hover:bg-amber-500/15 font-semibold"
                  >
                    <Link href="/roleta">
                      <Gem className="mr-2 h-5 w-5" /> Roleta Diária
                    </Link>
                  </Button>
                </div>
              </div>
            </section>

            {/* Rifas em Destaque */}
            <section>
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-xl border border-amber-500/20 bg-amber-500/10">
                    <Trophy className="w-8 h-8 text-amber-500" />
                  </div>
                  <h2 className="text-2xl md:text-3xl font-bold text-foreground">
                    Rifas em Destaque
                  </h2>
                </div>
                <Button
                  variant="ghost"
                  className="text-amber-600 dark:text-amber-400 hover:bg-amber-500/10 font-semibold"
                  onClick={() => setActiveCategory("rifas")}
                >
                  Ver todas →
                </Button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {rifas
                  .filter((r) => r.status === "ativa")
                  .slice(0, 3)
                  .map((rifa) => (
                    <RifaCard key={rifa.id} rifa={rifa} />
                  ))}
              </div>
            </section>

            {/* Raspadinhas Populares */}
            <section>
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10">
                    <Sparkles className="w-8 h-8 text-emerald-500" />
                  </div>
                  <h2 className="text-2xl md:text-3xl font-bold text-foreground">
                    Raspadinhas Populares
                  </h2>
                </div>
                <Button
                  variant="ghost"
                  className="text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10 font-semibold"
                  onClick={() => setActiveCategory("raspadinhas")}
                >
                  Ver todas →
                </Button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {raspadinhas
                  .filter((sc) => sc.ativa)
                  .slice(0, 3)
                  .map((raspadinha) => (
                    <RaspadinhaCard
                      key={raspadinha.id}
                      raspadinha={raspadinha}
                      onBuyClick={() => router.push("/raspadinhas")}
                    />
                  ))}
              </div>
            </section>
          </div>
        )

      case "rifas":
        return (
          <section className="py-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-4 text-foreground">Todas as Rifas</h2>
              <p className="text-xl text-muted-foreground">Escolha sua rifa da sorte e concorra a prêmios incríveis</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {rifas
                .filter((r) => r.status === "ativa")
                .map((rifa) => (
                  <RifaCard key={rifa.id} rifa={rifa} />
                ))}
            </div>
            {rifas.filter((r) => r.status === "ativa").length === 0 && (
              <div className="text-center py-12">
                <Ticket className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <p className="text-xl text-muted-foreground">Nenhuma rifa ativa no momento.</p>
              </div>
            )}
          </section>
        )

      case "raspadinhas":
        return (
          <section className="py-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-4 text-foreground">Todas as Raspadinhas</h2>
              <p className="text-xl text-muted-foreground">Raspe e descubra se você é o próximo ganhador</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {raspadinhas
                .filter((sc) => sc.ativa)
                .map((raspadinha) => (
                  <RaspadinhaCard
                    key={raspadinha.id}
                    raspadinha={raspadinha}
                    onBuyClick={() => router.push(`/raspadinhas?id=${raspadinha.id}`)}
                  />
                ))}
            </div>
            {raspadinhas.filter((sc) => sc.ativa).length === 0 && (
              <div className="text-center py-12">
                <Sparkles className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <p className="text-xl text-muted-foreground">Nenhuma raspadinha disponível no momento.</p>
              </div>
            )}
          </section>
        )

      default:
        return null
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-background via-background to-amber-950/10 dark:to-amber-950/20">
      <header className="sticky top-0 z-40 w-full border-b border-amber-500/20 bg-background/95 backdrop-blur-md shadow-sm">
        <div className="container mx-auto px-3 sm:px-4 py-3 sm:py-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-4">
            <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
              <Button variant="ghost" size="icon" className="lg:hidden text-amber-500 hover:text-amber-400 hover:bg-amber-500/10">
                <Menu className="h-5 w-5 sm:h-6 sm:w-6" />
                <span className="sr-only">Abrir menu</span>
              </Button>
              <SheetContent side="left" className="w-72 border-amber-500/20 bg-card p-4">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500/20 text-amber-500">
                      <Gem className="h-5 w-5" />
                    </div>
                    <h2 className="text-xl font-bold text-foreground">Rifa Online</h2>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => setIsMobileMenuOpen(false)}>
                    <X className="h-5 w-5" />
                  </Button>
                </div>
                <nav className="grid gap-1">
                  {categories.map((category) => (
                    <Button
                      key={category.id}
                      variant="ghost"
                      className={`w-full justify-start gap-3 h-11 rounded-lg transition-colors ${
                        activeCategory === category.id
                          ? "bg-amber-500/15 text-amber-600 dark:text-amber-400 font-semibold border border-amber-500/30"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      }`}
                      onClick={() => {
                        setActiveCategory(category.id)
                        setIsMobileMenuOpen(false)
                      }}
                    >
                      {category.icon}
                      {category.name}
                    </Button>
                  ))}
                  {!user && (
                    <>
                      <div className="my-3 border-t border-border" />
                      <Button asChild variant="outline" className="w-full justify-center gap-2 rounded-lg border-amber-500/40 text-amber-600 dark:text-amber-400 hover:bg-amber-500/10" size="sm">
                        <Link href="/login" onClick={() => setIsMobileMenuOpen(false)}>
                          <LogIn className="h-4 w-4" /> Entrar
                        </Link>
                      </Button>
                      <Button asChild className="w-full justify-center gap-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-semibold" size="sm">
                        <Link href="/signup" onClick={() => setIsMobileMenuOpen(false)}>
                          <UserPlus className="h-4 w-4" /> Cadastrar
                        </Link>
                      </Button>
                    </>
                  )}
                </nav>
              </SheetContent>
            </Sheet>
            <Link
              href="/"
              className="flex items-center gap-2 text-lg sm:text-xl font-bold text-foreground hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
            >
              <div className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg bg-amber-500/20 text-amber-600 dark:text-amber-400">
                <Gem className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
              <span>Rifa Online</span>
            </Link>
          </div>

          <nav className="hidden lg:flex items-center gap-1">
            {categories.map((category) => (
              <Button
                key={category.id}
                variant="ghost"
                className={`gap-2 rounded-lg px-4 py-2 font-medium transition-colors ${
                  activeCategory === category.id
                    ? "bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/20"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
                onClick={() => setActiveCategory(category.id)}
              >
                {category.icon}
                {category.name}
              </Button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    className="flex items-center gap-2 border-amber-500/30 bg-card/80 hover:bg-muted/50 px-3 py-2 text-sm rounded-lg"
                  >
                    {user.isAdmin && <Crown className="h-4 w-4 text-amber-500" />}
                    <User className="h-4 w-4" />
                    <span className="hidden sm:inline font-semibold truncate max-w-[100px] md:max-w-[140px]">
                      {user.username}
                    </span>
                    <span className="text-xs font-bold rounded-md bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 border border-emerald-500/30">
                      R$ {user.balance.toFixed(2)}
                    </span>
                    {unraspedCount > 0 && (
                      <span className="hidden md:inline text-xs font-bold rounded-md bg-amber-500/20 text-amber-600 dark:text-amber-400 px-2 py-0.5 border border-amber-500/30">
                        {unraspedCount} rasp.
                      </span>
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52 rounded-xl border-amber-500/20 bg-card shadow-xl">
                  <DropdownMenuItem asChild>
                    <Link href="/profile" className="flex items-center gap-2 cursor-pointer">
                      <User className="h-4 w-4" /> Meu Perfil
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/depositar" className="flex items-center gap-2 cursor-pointer">
                      <CircleDollarSign className="h-4 w-4" /> Depositar
                    </Link>
                  </DropdownMenuItem>
                  {user.isAdmin && (
                    <DropdownMenuItem asChild>
                      <Link href="/admin" className="flex items-center gap-2 text-amber-600 dark:text-amber-400 cursor-pointer">
                        <Crown className="h-4 w-4" /> Área Admin
                      </Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:text-destructive cursor-pointer">
                    Sair
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="flex items-center gap-2">
                <Button asChild variant="outline" size="sm" className="rounded-lg border-amber-500/40 text-amber-600 dark:text-amber-400 hover:bg-amber-500/10 hidden sm:inline-flex" >
                  <Link href="/login">Entrar</Link>
                </Button>
                <Button asChild size="sm" className="rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-semibold px-4">
                  <Link href="/signup" className="flex items-center gap-2">
                    <UserPlus className="h-4 w-4" /> Cadastrar
                  </Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-3 sm:px-4 py-4 sm:py-6 md:py-8">{renderContent()}</main>

      <SignupPromoModal open={showPromoModal} onOpenChange={setShowPromoModal} />
    </div>
  )
}
