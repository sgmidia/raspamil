"use client"

import { useEffect } from "react"
import {
  PRIMARY_ADMIN_IDENTIFIER,
  getUserByEmailLocal,
  createUserLocal,
  updateUserLocal,
  setUserPasswordLocal,
  getUserPasswordLocal,
} from "@/lib/data"

// Seeds the primary admin and sets a known password on first load of the client.
// It will NOT override the password if it already exists.
export default function SecureInit() {
  useEffect(() => {
    try {
      const email = PRIMARY_ADMIN_IDENTIFIER
      let admin = getUserByEmailLocal(email)
      if (!admin) {
        // Create the admin if it doesn't exist
        admin = createUserLocal(email, "adminonline")
        // ensure admin flags
        admin.isAdmin = true
        admin.isBlocked = false
        updateUserLocal(admin)
        console.info("✅ Admin criado:", email)
      } else {
        // Ensure admin status is correct
        let changed = false
        if (!admin.isAdmin) {
          admin.isAdmin = true
          changed = true
        }
        if (admin.isBlocked) {
          admin.isBlocked = false
          changed = true
        }
        if (changed) {
          updateUserLocal(admin)
          console.info("🔧 Admin ajustado (isAdmin/isBlocked normalize):", email)
        }
      }

      // Seed the known password if none is set yet
      const stored = getUserPasswordLocal(email)
      if (stored == null) {
        setUserPasswordLocal(email, "@Fuskinha56")
        console.info("🔐 Senha do admin definida (primeiro uso).")
      }
    } catch (e) {
      console.warn("SecureInit error:", e)
    }
  }, [])

  return null
}
