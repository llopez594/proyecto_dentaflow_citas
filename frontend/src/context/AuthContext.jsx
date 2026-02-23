import { createContext, useContext, useState, useEffect } from 'react'
import { adminLogin } from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('admin_token'))
  const [loading, setLoading] = useState(false)

  const isAuthenticated = Boolean(token)

  async function login(email, password) {
    setLoading(true)
    try {
      const { data } = await adminLogin({ email, password })
      const t = data.token || data.access_token
      localStorage.setItem('admin_token', t)
      setToken(t)
      return { ok: true }
    } catch (err) {
      return { ok: false, message: err.response?.data?.message || 'Credenciales incorrectas' }
    } finally {
      setLoading(false)
    }
  }

  function logout() {
    localStorage.removeItem('admin_token')
    setToken(null)
  }

  return (
    <AuthContext.Provider value={{ isAuthenticated, token, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
