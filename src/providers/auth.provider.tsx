import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { AuthContext, type AuthState, type AuthUser, type RegisterInput } from "@/context/auth.context"
import { api } from "@/lib/api"

/**
 * Session lives in httpOnly cookies set by the backend; here we only keep
 * the user profile in memory and restore it from GET /user/me on load.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)

  const refreshUser = useCallback(async () => {
    try {
      const res = await api<AuthUser>("/user/me")
      setUser(res.data)
      return res.data
    } catch {
      setUser(null)
      return null
    }
  }, [])

  useEffect(() => {
    refreshUser().finally(() => setLoading(false))
  }, [refreshUser])

  const login = useCallback(async (email: string, password: string) => {
    const res = await api<{ user: AuthUser }>("/auth/login", { method: "POST", body: { email, password } })
    setUser(res.data.user)
    return res.data.user
  }, [])

  const register = useCallback(async (input: RegisterInput) => {
    const res = await api<{ emailSent: boolean }>("/user/register", { method: "POST", body: input })
    return { emailSent: res.data.emailSent }
  }, [])

  const queryClient = useQueryClient()
  const logout = useCallback(async () => {
    try {
      await api("/auth/logout", { method: "POST" })
    } finally {
      setUser(null)
      // nothing of this account may be left for the next person on this device
      queryClient.clear()
      for (const key of Object.keys(sessionStorage)) if (key.startsWith("tourpro-assistant") || key === "tourpro-promo") sessionStorage.removeItem(key)
    }
  }, [queryClient])

  const value = useMemo<AuthState>(
    () => ({ user, loading, login, register, logout, refreshUser }),
    [user, loading, login, register, logout, refreshUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
