import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react'
import type { User } from '../types/index.ts'
import { loadUsers, saveUsers } from '../utils/storage.ts'

interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  isModalOpen: boolean
  users: User[]
  emailExists: (email: string) => boolean
  phoneExists: (phone: string) => boolean
  findByEmail: (email: string) => User | undefined
  findByPhone: (phone: string) => User | undefined
  login: (email: string, password: string) => string | null
  loginByPhone: (phone: string) => string | null
  saveUser: (user: User) => Promise<void>
  setLoggedInUser: (user: User) => void
  updateUser: (updates: Partial<User>) => Promise<User | undefined>
  logout: () => void
  openAuthModal: () => void
  closeModal: () => void
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('puple_merit_current_user')
    return saved ? JSON.parse(saved) : null
  })
  const [users, setUsers] = useState<User[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)

  useEffect(() => {
    loadUsers().then(data => {
      setUsers(data)
      const saved = localStorage.getItem('puple_merit_current_user')
      if (saved) {
        const parsed = JSON.parse(saved)
        const fresh = data.find(u => u.id === parsed.id)
        if (fresh) {
          setUser(fresh)
          localStorage.setItem('puple_merit_current_user', JSON.stringify(fresh))
        } else {
          setUser(null)
          localStorage.removeItem('puple_merit_current_user')
        }
      }
      setIsLoading(false)
    })
  }, [])

  const persistUsers = useCallback(async (updated: User[]) => {
    setUsers(updated)
    await saveUsers(updated)
  }, [])

  function emailExists(email: string): boolean {
    return users.some(u => u.email === email)
  }

  function phoneExists(phone: string): boolean {
    return users.some(u => u.phone === phone)
  }

  function findByEmail(email: string): User | undefined {
    return users.find(u => u.email === email)
  }

  function findByPhone(phone: string): User | undefined {
    return users.find(u => u.phone === phone)
  }

  // Login sets user in context + localStorage (returning users only)
  function loginByPhone(phone: string): string | null {
    const found = users.find(u => u.phone === phone)
    if (!found) return 'No account found with this phone number'
    setUser(found)
    localStorage.setItem('puple_merit_current_user', JSON.stringify(found))
    return null
  }

  function login(email: string, password: string): string | null {
    const found = users.find(u => u.email === email && u.password === password)
    if (!found) return 'Invalid email or password'
    setUser(found)
    localStorage.setItem('puple_merit_current_user', JSON.stringify(found))
    return null
  }

  // Save a user to users.json without setting them as logged in
  async function saveUser(userData: User) {
    const exists = users.find(u => u.id === userData.id)
    const updatedUsers = exists
      ? users.map(u => u.id === userData.id ? userData : u)
      : [...users, userData]
    await persistUsers(updatedUsers)
  }

  // Commit a user as the logged-in user (context + localStorage)
  function setLoggedInUser(userData: User) {
    setUser(userData)
    localStorage.setItem('puple_merit_current_user', JSON.stringify(userData))
  }

  async function updateUser(updates: Partial<User>) {
    if (!user) return
    const updated = { ...user, ...updates }
    setUser(updated)
    localStorage.setItem('puple_merit_current_user', JSON.stringify(updated))
    const updatedUsers = users.map(u => u.id === updated.id ? updated : u)
    await persistUsers(updatedUsers)
    return updated
  }

  function logout() {
    setUser(null)
    setIsModalOpen(false)
    localStorage.removeItem('puple_merit_current_user')
  }

  function openAuthModal() {
    setIsModalOpen(true)
  }

  function closeModal() {
    setIsModalOpen(false)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        isModalOpen,
        users,
        emailExists,
        phoneExists,
        findByEmail,
        findByPhone,
        login,
        loginByPhone,
        saveUser,
        setLoggedInUser,
        updateUser,
        logout,
        openAuthModal,
        closeModal,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
