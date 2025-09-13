import React from 'react'

const ProtectedRoute = ({ children, requiredRole = null }) => {
    // Simplificado: siempre permite el acceso
    return children
}

export default ProtectedRoute
