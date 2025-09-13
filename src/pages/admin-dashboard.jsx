import React, { useEffect, useState } from 'react'
import { authFetch } from '@/utils/authFetch'
import { FiUsers, FiPackage, FiFileText, FiBarChart2, FiTrendingUp, FiUserCheck } from 'react-icons/fi'

const AdminDashboard = () => {
    // Usuario por defecto sin autenticación
    const user = {
        username: 'admin',
        full_name: 'Administrador',
        email: 'admin@chacabana.com',
        role: 'admin'
    }
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalClients: 0,
        totalProducts: 0,
        totalInvoices: 0,
        activeUsers: 0,
        systemHealth: 'Good'
    })

    useEffect(() => {
        // Aquí puedes cargar estadísticas específicas del admin
        const loadStats = async () => {
            try {
                // Cargar estadísticas de usuarios
                const usersResponse = await fetch('/api/get_users.php', {
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('session_token')}`
                    }
                })
                if (usersResponse.ok) {
                    const usersData = await usersResponse.json()
                    setStats(prev => ({
                        ...prev,
                        totalUsers: usersData.users?.length || 0,
                        activeUsers: usersData.users?.filter(u => u.status === 'active').length || 0
                    }))
                }

                // Cargar estadísticas de clientes
                const clientsResponse = await authFetch('/api/get_clients.php')
                if (clientsResponse.ok) {
                    const clientsData = await clientsResponse.json()
                    setStats(prev => ({
                        ...prev,
                        totalClients: clientsData.length
                    }))
                }

                // Cargar estadísticas de productos
                const productsResponse = await authFetch('/api/get_inventarios.php')
                if (productsResponse.ok) {
                    const productsData = await productsResponse.json()
                    setStats(prev => ({
                        ...prev,
                        totalProducts: productsData.length
                    }))
                }

            } catch (error) {
                console.error('Error cargando estadísticas:', error)
            }
        }

        loadStats()
    }, [])

    return (
        <div className="container-fluid">
            <div className="row">
                <div className="col-12">
                    <div className="page-title-box">
                        <h4 className="page-title">Dashboard Administrador</h4>
                        <p className="page-title-desc">
                            Bienvenido, {user?.full_name || user?.username}.
                            Aquí tienes una vista general del sistema.
                        </p>
                    </div>
                </div>
            </div>

            {/* Estadísticas principales */}
            <div className="row">
                <div className="col-xl-3 col-md-6">
                    <div className="card">
                        <div className="card-body">
                            <div className="d-flex align-items-center">
                                <div className="avatar-sm flex-shrink-0">
                                    <div className="avatar-title bg-primary rounded">
                                        <FiUsers className="avatar-title-icon" />
                                    </div>
                                </div>
                                <div className="flex-grow-1 ms-3">
                                    <h6 className="mb-0">Total Usuarios</h6>
                                    <h4 className="mb-0">{stats.totalUsers}</h4>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-xl-3 col-md-6">
                    <div className="card">
                        <div className="card-body">
                            <div className="d-flex align-items-center">
                                <div className="avatar-sm flex-shrink-0">
                                    <div className="avatar-title bg-success rounded">
                                        <FiUserCheck className="avatar-title-icon" />
                                    </div>
                                </div>
                                <div className="flex-grow-1 ms-3">
                                    <h6 className="mb-0">Usuarios Activos</h6>
                                    <h4 className="mb-0">{stats.activeUsers}</h4>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-xl-3 col-md-6">
                    <div className="card">
                        <div className="card-body">
                            <div className="d-flex align-items-center">
                                <div className="avatar-sm flex-shrink-0">
                                    <div className="avatar-title bg-info rounded">
                                        <FiPackage className="avatar-title-icon" />
                                    </div>
                                </div>
                                <div className="flex-grow-1 ms-3">
                                    <h6 className="mb-0">Total Productos</h6>
                                    <h4 className="mb-0">{stats.totalProducts}</h4>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-xl-3 col-md-6">
                    <div className="card">
                        <div className="card-body">
                            <div className="d-flex align-items-center">
                                <div className="avatar-sm flex-shrink-0">
                                    <div className="avatar-title bg-warning rounded">
                                        <FiFileText className="avatar-title-icon" />
                                    </div>
                                </div>
                                <div className="flex-grow-1 ms-3">
                                    <h6 className="mb-0">Total Clientes</h6>
                                    <h4 className="mb-0">{stats.totalClients}</h4>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Panel de acciones rápidas */}
            <div className="row">
                <div className="col-12">
                    <div className="card">
                        <div className="card-header">
                            <h5 className="card-title mb-0">Acciones Rápidas</h5>
                        </div>
                        <div className="card-body">
                            <div className="row">
                                <div className="col-md-3">
                                    <a href="/admin/users" className="btn btn-outline-primary w-100 mb-2">
                                        <FiUsers className="me-2" />
                                        Gestionar Usuarios
                                    </a>
                                </div>
                                <div className="col-md-3">
                                    <a href="/customers/list" className="btn btn-outline-success w-100 mb-2">
                                        <FiUserCheck className="me-2" />
                                        Ver Clientes
                                    </a>
                                </div>
                                <div className="col-md-3">
                                    <a href="/inventory/list" className="btn btn-outline-info w-100 mb-2">
                                        <FiPackage className="me-2" />
                                        Gestionar Inventario
                                    </a>
                                </div>
                                <div className="col-md-3">
                                    <a href="/invoices/list" className="btn btn-outline-warning w-100 mb-2">
                                        <FiFileText className="me-2" />
                                        Ver Facturas
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Información del sistema */}
            <div className="row">
                <div className="col-12">
                    <div className="card">
                        <div className="card-header">
                            <h5 className="card-title mb-0">Información del Sistema</h5>
                        </div>
                        <div className="card-body">
                            <div className="row">
                                <div className="col-md-6">
                                    <p><strong>Usuario actual:</strong> {user?.full_name || user?.username}</p>
                                    <p><strong>Email:</strong> {user?.email}</p>
                                    <p><strong>Rol:</strong> Administrador</p>
                                </div>
                                <div className="col-md-6">
                                    <p><strong>Estado del sistema:</strong>
                                        <span className="badge bg-success ms-2">{stats.systemHealth}</span>
                                    </p>
                                    <p><strong>Último acceso:</strong> {new Date().toLocaleString()}</p>
                                    <p><strong>Versión del sistema:</strong> 1.0.0</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default AdminDashboard
