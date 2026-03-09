"use client"

import Link from "next/link"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Crown, LayoutDashboard, ImageIcon, Palette } from "lucide-react"
import { useAuth } from "@/hooks/use-auth"

export default function AdminPanelEmbed() {
  const { user } = useAuth()
  const isAdmin = !!user?.isAdmin && !user?.isBlocked

  if (!isAdmin) {
    return (
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-2">
          <Crown className="h-5 w-5 text-yellow-500" />
          <h3 className="text-lg font-semibold">Acesso Administrativo</h3>
        </div>
        <p className="text-sm text-muted-foreground">
          Você não possui permissões de administrador. Caso seja um erro, contate o suporte.
        </p>
      </Card>
    )
  }

  return (
    <Card className="p-6">
      <div className="flex items-center gap-3 mb-4">
        <Crown className="h-5 w-5 text-yellow-500" />
        <h3 className="text-lg font-semibold">Atalhos do Painel Admin</h3>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button asChild>
          <Link href="/admin" className="flex items-center gap-2">
            <LayoutDashboard className="h-4 w-4" aria-hidden="true" /> Abrir painel completo
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/admin/banners" className="flex items-center gap-2">
            <ImageIcon className="h-4 w-4" aria-hidden="true" /> Banners
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/admin/temas" className="flex items-center gap-2">
            <Palette className="h-4 w-4" /> Temas
          </Link>
        </Button>
      </div>
    </Card>
  )
}
