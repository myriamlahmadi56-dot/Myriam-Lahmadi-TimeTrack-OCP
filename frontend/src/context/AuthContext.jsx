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
      let msg = 'Erreur de connexion';
      if (err.response) {
        // Le serveur a répondu avec un code d'erreur (401, 403, 500, etc.)
        msg = err.response.data?.message || `Erreur serveur (${err.response.status})`;
      } else if (err.request) {
        // La requête a été faite mais aucune réponse n'a été reçue (ex: backend éteint ou proxy planté)
        msg = "Le serveur ne répond pas. Vérifiez que le backend est démarré (port 5001).";
      } else {
        // Erreur lors de la configuration de la requête
        msg = err.message;
      }
      setError(msg); 
      throw new Error(msg);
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
      let msg = "Erreur d'inscription";
      if (err.response) {
        msg = err.response.data?.message || `Erreur serveur (${err.response.status})`;
      } else if (err.request) {
        msg = "Le serveur ne répond pas. Vérifiez que le backend est démarré.";
      } else {
        msg = err.message;
      }
      setError(msg); 
      throw new Error(msg);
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
