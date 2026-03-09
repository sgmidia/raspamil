import { ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function AdminBannersPage() {
  return (
    <main className="mx-auto max-w-6xl p-4 md:p-8 space-y-6">
      <div className="flex items-center gap-4">
        <Button asChild variant="ghost" size="icon">
          <Link href="/admin">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <h1 className="text-2xl md:text-3xl font-bold">Gerenciar Banners</h1>
      </div>
      <p className="text-sm text-muted-foreground">
        Crie, edite e ative/desative banners. As imagens aparecem na Home automaticamente após salvar.
      </p>
      <section className="mt-4">
        <AdminBannerManager />
      </section>
    </main>
  )
}

import AdminBannerManager from "@/components/admin/banner-manager"
