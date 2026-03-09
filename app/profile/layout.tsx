import type { ReactNode } from "react"
import Link from "next/link"

export default function ProfileLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100">
      <header className="sticky top-0 z-30 w-full bg-neutral-950/80 backdrop-blur supports-[backdrop-filter]:bg-neutral-950/70 border-b border-neutral-900">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md border border-neutral-800 bg-neutral-900 text-neutral-200 hover:bg-neutral-800 hover:text-neutral-100 transition"
            aria-label="Voltar para a Home"
          >
            {"← Início"}
          </Link>
          <span className="text-sm text-neutral-400">{"Área do Usuário"}</span>
        </div>
      </header>
      <main className="relative z-10 container mx-auto px-4 py-6">{children}</main>
    </div>
  )
}
