import { useAuth } from "./useAuth"

const ROLE_LABELS = { SUPER_ADMIN: "Super Admin", ADMIN: "Admin", GUIDE: "Guide", USER: "Traveler" } as const

/** Signed-in user for the dashboard chrome (the dashboard is only reachable when signed in). */
export function useProfile() {
  const { user } = useAuth()
  return {
    name: user?.name ?? "",
    email: user?.email ?? "",
    role: user ? (ROLE_LABELS[user.role] ?? user.role) : "",
    avatar: user?.picture ?? "",
  }
}
