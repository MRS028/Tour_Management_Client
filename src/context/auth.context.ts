import { createContext } from "react"
import type { Role, User } from "@/types/api"

export type { Role }
export type AuthUser = User

export interface RegisterInput {
  name: string
  email: string
  password: string
  phone?: string
}

export interface AuthState {
  user: AuthUser | null
  /** true until the first session check finishes */
  loading: boolean
  login: (email: string, password: string) => Promise<AuthUser>
  register: (input: RegisterInput) => Promise<{ emailSent: boolean }>
  logout: () => Promise<void>
  refreshUser: () => Promise<AuthUser | null>
}

export const AuthContext = createContext<AuthState | undefined>(undefined)

export const isAdminRole = (role?: Role) => role === "ADMIN" || role === "SUPER_ADMIN"
