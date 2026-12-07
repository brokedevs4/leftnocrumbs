import { createContext, useContext, useState } from 'react'
import { clearMockOrders } from '../mockOrderStore'

const AuthContext = createContext(null)

function getStoredAuth() {
  try {
    const stored = JSON.parse(localStorage.getItem('lnc_auth'))
    return stored?.user
      ? { user: stored.user, token: stored.token || localStorage.getItem('lnc_token') || null }
      : { user: null, token: null }
  } catch {
    return { user: null, token: null }
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(getStoredAuth)

  const login = (user, token = 'mock-token') => {
    clearMockOrders()
    const nextAuth = { user, token }
    setAuth(nextAuth)
    localStorage.setItem('lnc_auth', JSON.stringify(nextAuth))
    localStorage.setItem('lnc_token', token)
  }

  const logout = () => {
    clearMockOrders()
    setAuth({ user: null, token: null })
    localStorage.removeItem('lnc_auth')
    localStorage.removeItem('lnc_token')
  }

  return <AuthContext.Provider value={{ ...auth, login, logout }}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
