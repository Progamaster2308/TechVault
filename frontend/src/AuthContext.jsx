import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { api, tokenStore } from './api.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const loadMe = useCallback(async () => {
    if (!tokenStore.get()) {
      setUser(null)
      return null
    }
    try {
      const me = await api.me()
      setUser(me)
      return me
    } catch {
      tokenStore.clear()
      setUser(null)
      return null
    }
  }, [])

  // Al abrir la página: si hay tokens guardados, se valida la sesión contra
  // /api/v1/auth/me/ (que consulta MySQL). Así, tras `docker compose down/up`,
  // el usuario sigue logueado si sus datos siguen en la base de datos.
  useEffect(() => {
    loadMe().finally(() => setLoading(false))
  }, [loadMe])

  const login = async (identifier, password) => {
    const tokens = await api.login(identifier.trim(), password)
    tokenStore.set(tokens)
    return loadMe()
  }

  const register = async (payload) => {
    const created = await api.register(payload)
    await login(payload.username, payload.password)
    return created
  }

  const logout = () => {
    tokenStore.clear()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, reload: loadMe }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
