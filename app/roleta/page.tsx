"use client"

import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import DailyWheel from "@/components/daily-wheel"

export default function RoletaPage() {
  return (
    <main className="container mx-auto px-4 py-6">
      <header className="flex items-center justify-between mb-4">
        <Link href="/" aria-label="Voltar para a Home">
          <Button variant="ghost" className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Voltar para a Home</span>
            <span className="sm:hidden">Início</span>
          </Button>
        </Link>
        <h1 className="text-base sm:text-lg font-semibold">Roleta</h1>
      </header>

      <section aria-label="Roleta diária" className="flex items-center justify-center">
        <DailyWheel />
      </section>
    </main>
  )
}
