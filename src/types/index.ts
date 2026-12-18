export interface User {
  id: string
  email: string
  password: string
  name: string
  phone?: string
  firstName?: string
  lastName?: string
  username?: string
  avatar?: string
  profileComplete?: boolean
  siteCustomized?: boolean
  siteColor?: string
  siteFont?: string
}

export interface AuthState {
  user: User | null
  isAuthenticated: boolean
}
