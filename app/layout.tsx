import type React from "react"
import type { Metadata } from "next"
import "./globals.css"
import { ThemeProvider as CustomThemeProvider } from "@/hooks/use-theme"
import { AuthProvider } from "@/hooks/use-auth"
import GlobalDarkEnforcer from "@/components/global-dark-enforcer"

export const metadata: Metadata = {
  title: "Rifa Online",
  description: "Plataforma de rifas e raspadinhas",
    generator: 'v0.app'
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <AuthProvider>
          <CustomThemeProvider>
            <GlobalDarkEnforcer />
            {children}
          </CustomThemeProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
