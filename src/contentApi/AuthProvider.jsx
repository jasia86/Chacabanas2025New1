import React, { createContext, useContext, useEffect, useState, useCallback } from 'react'

const STORAGE_KEY = 'auth_session'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw)
        if (parsed && parsed.token) {
          if (parsed.expiresAt) {
            const expMs = new Date(parsed.expiresAt.replace(' ', 'T')).getTime()
            if (isFinite(expMs) && expMs < Date.now()) {
              localStorage.removeItem(STORAGE_KEY)
            } else {
              setSession(parsed)
            }
          } else {
            setSession(parsed)
          }
        }
      }
    } catch(_){}
    setLoading(false)
  }, [])

  const logout = useCallback(() => {
    const token = session?.token
    if (token) {
      try {
        fetch('/api/logout.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token }) })
          .catch(()=>{})
      } catch(_){}
    }
    try { localStorage.removeItem(STORAGE_KEY) } catch(_){}
    setSession(null)
    try { window.dispatchEvent(new CustomEvent('auth:logout')) } catch(_){ }
  }, [session])

  useEffect(() => {
    if (!session?.expiresAt) return
    const id = setInterval(() => {
      try {
        const expMs = new Date(session.expiresAt.replace(' ', 'T')).getTime()
        if (isFinite(expMs) && expMs <= Date.now()) {
          logout()
        }
      } catch(_){}
    }, 60000)
    return () => clearInterval(id)
  }, [session, logout])

  const value = {
    user: session?.user || null,
    token: session?.token || null,
    isAuthenticated: !!session?.token,
    loading,
    logout,
    setSession,
  }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)

export default AuthProvider