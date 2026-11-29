import { createContext } from "react"

export type Role = "SUPER_ADMIN" | "ADMIN" | "GUIDE" | "USER"

export interface AuthUser {
  _id: string
  name: string
  email: string
  role: Role
  phone?: string
  picture?: string
  isVerified?: boolean
}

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
