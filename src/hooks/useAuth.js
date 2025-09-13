import { useState, useEffect, createContext, useContext } from 'react'

// Contexto de autenticación
const AuthContext = createContext()

// Hook personalizado para usar el contexto de autenticación
export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider')
  }
  return context
}

// Proveedor de autenticación (simplificado)
export const AuthProvider = ({ children }) => {
  const [user] = useState({
    id: 1,
    username: 'admin',
    role: 'admin'
  })
  const [loading] = useState(false)
  const [sessionToken] = useState('token-123')

  // Función de login (simulada)
  const login = async () => {
    return { success: true, user }
  }

  // Función de logout (simulada)
  const logout = async () => {
    // No hace nada
  }

  // Función para verificar permisos (siempre true)
  const hasPermission = () => {
    return true
  }

  // Función para obtener headers de autenticación
  const getAuthHeaders = () => {
    return {
      'Content-Type': 'application/json'
    }
  }

  const value = {
    user,
    loading,
    sessionToken,
    login,
    logout,
    hasPermission,
    getAuthHeaders,
    isAuthenticated: true
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export default AuthContext
