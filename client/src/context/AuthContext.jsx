import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { authApi } from '../api/client'
import { clearMockOrders } from '../mockOrderStore'

const AuthContext = createContext(null)

function getStoredAuth() {
  try {
    const stored = JSON.parse(localStorage.getItem('lnc_auth'))
    const token = stored?.token || localStorage.getItem('lnc_token') || localStorage.getItem('token') || null
    return stored?.user && token
      ? { user: stored.user, token }
      : { user: null, token: null }
  } catch {
    return { user: null, token: null }
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(getStoredAuth)
  const [verifying, setVerifying] = useState(() => Boolean(auth.token))

  const login = useCallback((user, token) => {
    if (!user || !token) {
      throw new Error('Authentication response did not include a user and token.')
    }
    clearMockOrders()
    const nextAuth = { user, token }
    setAuth(nextAuth)
    setVerifying(false)
    localStorage.setItem('lnc_auth', JSON.stringify(nextAuth))
    localStorage.setItem('lnc_token', token)
    localStorage.setItem('token', token)
  }, [])

  const logout = useCallback(() => {
    clearMockOrders()
    setAuth({ user: null, token: null })
    setVerifying(false)
    localStorage.removeItem('lnc_auth')
    localStorage.removeItem('lnc_token')
    localStorage.removeItem('token')
  }, [])

  useEffect(() => {
    const initialToken = getStoredAuth().token
    if (!initialToken) {
      setVerifying(false)
      return
    }

    let active = true
    authApi.me()
      .then((user) => {
        if (!active || !user) return
        setAuth((current) => {
          if (current.token !== initialToken) return current
          const nextAuth = { user, token: current.token }
          localStorage.setItem('lnc_auth', JSON.stringify(nextAuth))
          return nextAuth
        })
      })
      .catch((error) => {
        if (!active) return
        if (error?.status === 401) {
          const activeToken = localStorage.getItem('lnc_token') || localStorage.getItem('token')
          if (activeToken === initialToken) {
            logout()
          }
        }
      })
      .finally(() => {
        if (active) setVerifying(false)
      })

    return () => {
      active = false
    }
  }, [logout])

  return (
    <AuthContext.Provider value={{ ...auth, verifying, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
