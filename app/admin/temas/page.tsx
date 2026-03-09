"use client"

import ThemeManager from "@/components/theme-manager"

export default function AdminTemasPage() {
  return (
    <main className="mx-auto max-w-6xl p-4 md:p-8 space-y-6">
      <h1 className="text-2xl md:text-3xl font-bold">Gerenciar Temas</h1>
      <p className="text-sm text-muted-foreground">
        Altere o tema visual da plataforma. As mudanças são aplicadas imediatamente.
      </p>
      <section className="mt-4">
        <ThemeManager />
      </section>
    </main>
  )
}
