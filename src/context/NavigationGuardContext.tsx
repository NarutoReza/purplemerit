import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'

interface NavigationGuardContextType {
  setGuard: (guard: ((path: string) => boolean) | null) => void
  tryNavigate: (path: string, navigate: (path: string) => void) => boolean
}

const NavigationGuardContext = createContext<NavigationGuardContextType>({
  setGuard: () => {},
  tryNavigate: () => true,
})

export function NavigationGuardProvider({ children }: { children: ReactNode }) {
  const [guard, setGuardFn] = useState<((path: string) => boolean) | null>(null)

  const setGuard = useCallback((g: ((path: string) => boolean) | null) => {
    setGuardFn(() => g)
  }, [])

  const tryNavigate = useCallback((path: string, navigate: (path: string) => void) => {
    if (guard && !guard(path)) {
      return false // blocked
    }
    navigate(path)
    return true
  }, [guard])

  return (
    <NavigationGuardContext.Provider value={{ setGuard, tryNavigate }}>
      {children}
    </NavigationGuardContext.Provider>
  )
}

export function useNavigationGuard() {
  return useContext(NavigationGuardContext)
}
