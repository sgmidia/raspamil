import { createClient, SupabaseClient } from "@supabase/supabase-js"

let client: SupabaseClient | null = null

/**
 * Cliente Supabase para uso no browser.
 * Só é criado se NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY estiverem definidos.
 * Em local: use .env.local com as variáveis do seu projeto Supabase.
 */
export function getSupabase(): SupabaseClient | null {
  if (typeof window === "undefined") return null
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) return null
  if (!client) {
    client = createClient(url, key)
  }
  return client
}

export function isSupabaseConfigured(): boolean {
  return !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
}
