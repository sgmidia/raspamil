import type React from "react"
import AdminThemeEnforcer from "@/components/admin/admin-theme-enforcer"
import "./admin.css"

/**
 * Layout do Admin:
 * - Usa vars do tema: bg-background/text-foreground
 * - AdminThemeEnforcer re-aplica o tema atual sem sobrescrever a escolha do usuário.
 */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <section className="admin-scope min-h-screen bg-background text-foreground">
      <AdminThemeEnforcer />
      {children}
    </section>
  )
}
