import { useAuth } from "./useAuth"
import { currentUser } from "@/data/user"

const ROLE_LABELS = { SUPER_ADMIN: "Super Admin", ADMIN: "Admin", GUIDE: "Guide", USER: "Traveler" } as const

/** Signed-in user for the dashboard chrome, falling back to the demo profile. */
export function useProfile() {
  const { user } = useAuth()
  if (!user) return currentUser
  return {
    name: user.name,
    email: user.email,
    role: ROLE_LABELS[user.role] ?? user.role,
    avatar: user.picture ?? "",
  }
}
