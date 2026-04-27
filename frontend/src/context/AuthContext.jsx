import { createContext, useContext, useState, useEffect } from 'react'
import api from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('tt_user')) } catch { return null }
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const login = async (email, password) => {
    setLoading(true); setError('')
    try {
      const { data } = await api.post('/auth/login', { email, password })
      localStorage.setItem('tt_token', data.token)
      localStorage.setItem('tt_user', JSON.stringify(data.user))
      setUser(data.user)
      return data.user
    } catch (err) {
      const msg = err.response?.data?.message || 'Erreur de connexion'
      setError(msg); throw new Error(msg)
    } finally { setLoading(false) }
  }

  const register = async (formData) => {
    setLoading(true); setError('')
    try {
      const { data } = await api.post('/auth/register', formData)
      localStorage.setItem('tt_token', data.token)
      localStorage.setItem('tt_user', JSON.stringify(data.user))
      setUser(data.user)
      return data.user
    } catch (err) {
      const msg = err.response?.data?.message || "Erreur d'inscription"
      setError(msg); throw new Error(msg)
    } finally { setLoading(false) }
  }

  const logout = () => {
    localStorage.removeItem('tt_token')
    localStorage.removeItem('tt_user')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, error, setError, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
