import React from 'react'
import { Link } from 'react-router-dom'
import { FiUser, FiSettings, FiBarChart2, FiFileText, FiPackage } from 'react-icons/fi'

const UserMenu = () => {
    // Usuario por defecto sin autenticación
    const user = {
        username: 'Admin',
        full_name: 'Administrador',
        email: 'admin@chacabana.com',
        role: 'admin'
    }

    const getRoleDisplayName = (role) => {
        const roles = {
            'admin': 'Administrador',
            'manager': 'Gerente',
            'contabilidad': 'Contabilidad',
            'operador': 'Operador'
        }
        return roles[role] || role
    }

    return (
        <div className="dropdown">
            <button
                className="btn btn-link dropdown-toggle d-flex align-items-center text-decoration-none"
                type="button"
                id="userMenu"
                data-bs-toggle="dropdown"
                aria-expanded="false"
            >
                <div className="avatar-circle me-2">
                    <span className="avatar-text">
                        {user.full_name?.charAt(0)?.toUpperCase() || user.username?.charAt(0)?.toUpperCase() || 'A'}
                    </span>
                </div>
                <div className="d-none d-md-block text-start">
                    <div className="fw-bold fs-12">{user.full_name || user.username}</div>
                    <div className="text-muted fs-11">{getRoleDisplayName(user.role)}</div>
                </div>
            </button>

            <ul className="dropdown-menu dropdown-menu-end" aria-labelledby="userMenu">
                <li className="dropdown-header">
                    <div className="d-flex align-items-center">
                        <FiUser className="me-2" />
                        <div>
                            <div className="fw-bold">{user.full_name || user.username}</div>
                            <div className="text-muted small">{user.email}</div>
                            <div className="badge bg-primary small">{getRoleDisplayName(user.role)}</div>
                        </div>
                    </div>
                </li>

                <li><hr className="dropdown-divider" /></li>

                <li>
                    <Link className="dropdown-item" to="/dashboard">
                        <FiBarChart2 />
                        <span className="ms-2">Dashboard</span>
                    </Link>
                </li>
                <li>
                    <Link className="dropdown-item" to="/invoices/list">
                        <FiFileText />
                        <span className="ms-2">Facturas</span>
                    </Link>
                </li>
                <li>
                    <Link className="dropdown-item" to="/orders/list">
                        <FiPackage />
                        <span className="ms-2">Órdenes</span>
                    </Link>
                </li>

                <li><hr className="dropdown-divider" /></li>

                <li>
                    <Link className="dropdown-item" to="/settings/ganeral">
                        <FiSettings />
                        <span className="ms-2">Configuración</span>
                    </Link>
                </li>
            </ul>
        </div>
    )
}

export default UserMenu
