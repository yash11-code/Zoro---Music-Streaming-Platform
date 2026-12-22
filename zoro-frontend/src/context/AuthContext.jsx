import { createContext, useContext, useEffect, useState } from 'react'

const AuthContext = createContext(null)
const STORAGE_KEY = 'zoro_user' // mirrors the token payload, so a page refresh doesn't log the user out

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true) // true until we've checked localStorage once

  // On first load, restore the session from localStorage if a token was saved earlier.
  useEffect(() => {
    const token = localStorage.getItem('token')
    const savedUser = localStorage.getItem(STORAGE_KEY)
    if (token && savedUser) {
      try {
        setUser(JSON.parse(savedUser))
      } catch {
        localStorage.removeItem('token')
        localStorage.removeItem(STORAGE_KEY)
      }
    }
    setLoading(false)
  }, [])

  // Called after a successful register/login/admin-login API response,
  // which looks like { token, user: { id, name, email, role } }.
  const login = ({ token, user: userData }) => {
    localStorage.setItem('token', token)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(userData))
    setUser(userData)
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem(STORAGE_KEY)
    setUser(null)
  }

  const isAdmin = user?.role === 'admin' || user?.role === 'superadmin'
  const isSuperAdmin = user?.role === 'superadmin'

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, isAdmin, isSuperAdmin }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
