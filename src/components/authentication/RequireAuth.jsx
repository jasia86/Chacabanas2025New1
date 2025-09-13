import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/contentApi/AuthProvider'

// Guard component to wrap protected route elements
const RequireAuth = ({ children }) => {
  const { isAuthenticated, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className='d-flex justify-content-center align-items-center min-vh-100'>
        <div className='text-center'>
          <div className='spinner-border text-primary' role='status'>
            <span className='visually-hidden'>Cargando...</span>
          </div>
          <div className='mt-2'>Verificando sesión...</div>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to='/authentication/login/minimal' state={{ from: location.pathname }} replace />
  }

  return children
}

export default RequireAuth