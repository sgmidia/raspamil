"use client"

import type React from "react"
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import type { User as AppUser } from "@/lib/types"
import {
  getUserByEmailLocal,
  getUserByIdLocal,
  createUserLocal,
  setUserPasswordLocal,
  getUserPasswordLocal,
  PRIMARY_ADMIN_IDENTIFIER,
  grantSignupBonusLocal, // Importando função de bônus
} from "@/lib/data"

type AuthContextValue = {
  user: AppUser | null
  loading: boolean
  isAdmin: boolean
  login: (email: string, password: string) => Promise<{ user?: AppUser; error?: string }>
  signup: (email: string, username: string, password: string) => Promise<{ user?: AppUser; error?: string }>
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

const CURRENT_USER_ID_KEY = "rifa_online_v2_current_user_id"

function setCurrentUserId(id: string | null) {
  if (typeof window === "undefined") return
  try {
    if (id) localStorage.setItem(CURRENT_USER_ID_KEY, id)
    else localStorage.removeItem(CURRENT_USER_ID_KEY)
  } catch {}
}

function getCurrentUserId(): string | null {
  if (typeof window === "undefined") return null
  try {
    return localStorage.getItem(CURRENT_USER_ID_KEY)
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null)
  const [loading, setLoading] = useState(true)

  const hydrate = useCallback(async () => {
    if (typeof window === "undefined") return
    const id = getCurrentUserId()
    if (!id) {
      setUser(null)
      return
    }
    const u = getUserByIdLocal(id) || null
    setUser(u)
  }, [])

  useEffect(() => {
    ;(async () => {
      setLoading(true)
      await hydrate()
      setLoading(false)
    })()
  }, [hydrate])

  const refreshUser = useCallback(async () => {
    await hydrate()
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("rifa:data-changed", { detail: { type: "auth-refresh" } }))
    }
  }, [hydrate])

  const login = useCallback(
    async (email: string, password: string) => {
      if (!email || !password) return { error: "Informe e-mail e senha." }

      // If primary admin, auto-create on-the-fly if missing
      let existing = getUserByEmailLocal(email)
      if (!existing && email.toLowerCase() === PRIMARY_ADMIN_IDENTIFIER.toLowerCase()) {
        existing = createUserLocal(email, "adminonline")
      }

      if (!existing) return { error: "Usuário não encontrado." }
      if (existing.isBlocked) return { error: "Usuário bloqueado." }

      // Password behavior: if none saved yet, set on first login; otherwise validate
      const stored = getUserPasswordLocal(email)
      if (stored == null) {
        setUserPasswordLocal(email, password)
      } else if (stored !== password) {
        return { error: "Senha incorreta." }
      }

      setCurrentUserId(existing.id)
      await hydrate()
      return { user: getUserByIdLocal(existing.id) || existing }
    },
    [hydrate],
  )

  const signup = useCallback(
    async (email: string, username: string, password: string) => {
      if (!email || !username || !password) return { error: "Preencha todos os campos." }
      const exists = getUserByEmailLocal(email)
      if (exists) return { error: "E-mail já cadastrado." }
      const u = createUserLocal(email, username)
      setUserPasswordLocal(email, password)

      try {
        grantSignupBonusLocal(u.id)
      } catch (error) {
        console.error("Erro ao conceder bônus de cadastro:", error)
      }

      setCurrentUserId(u.id)
      await hydrate()
      return { user: getUserByIdLocal(u.id) || u }
    },
    [hydrate],
  )

  const logout = useCallback(async () => {
    setCurrentUserId(null)
    setUser(null)
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("rifa:data-changed", { detail: { type: "logout" } }))
    }
  }, [])

  const isAdmin = !!user?.isAdmin && !user?.isBlocked

  const value: AuthContextValue = useMemo(
    () => ({ user, loading, isAdmin, login, signup, logout, refreshUser }),
    [user, loading, isAdmin, login, signup, logout, refreshUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider")
  return ctx
}
