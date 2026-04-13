import { createContext, useContext, useEffect, useState } from 'react'
import api from '../lib/api'

const AuthContext = createContext()

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const stored = window.localStorage.getItem('flatfinder_user')

    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        setUser(parsed)
        api.defaults.headers.common.Authorization = `Bearer ${parsed.token}`
      } catch {
        window.localStorage.removeItem('flatfinder_user')
      }
    }

    setLoading(false)
  }, [])

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password })
    setUser(data)
    window.localStorage.setItem('flatfinder_user', JSON.stringify(data))
    api.defaults.headers.common.Authorization = `Bearer ${data.token}`
    return data
  }

  const register = async (name, email, password, phone) => {
    const { data } = await api.post('/auth/register', { name, email, password, phone })
    setUser(data)
    window.localStorage.setItem('flatfinder_user', JSON.stringify(data))
    api.defaults.headers.common.Authorization = `Bearer ${data.token}`
    return data
  }

  const logout = () => {
    setUser(null)
    window.localStorage.removeItem('flatfinder_user')
    delete api.defaults.headers.common.Authorization
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
