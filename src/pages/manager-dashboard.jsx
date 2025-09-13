import React, { useEffect, useState } from 'react'
import { authFetch } from '@/utils/authFetch'
import { FiUsers, FiPackage, FiFileText, FiBarChart2, FiTrendingUp, FiDollarSign } from 'react-icons/fi'

const ManagerDashboard = () => {
    // Usuario por defecto sin autenticación
    const user = {
        username: 'manager',
        full_name: 'Gerente',
        email: 'manager@chacabana.com',
        role: 'manager'
    }
    const [stats, setStats] = useState({
        totalClients: 0,
        totalProducts: 0,
        totalOrders: 0,
        monthlyRevenue: 0,
        activeClients: 0,
        lowStockProducts: 0
    })

    useEffect(() => {
        const loadStats = async () => {
            try {
                // Cargar estadísticas de clientes
                const clientsResponse = await authFetch('/api/get_clients.php')
                if (clientsResponse.ok) {
                    const clientsData = await clientsResponse.json()
                    setStats(prev => ({
                        ...prev,
                        totalClients: clientsData.length,
                        activeClients: clientsData.filter(c => c.status === 'active').length
                    }))
                }

                // Cargar estadísticas de productos
                const productsResponse = await authFetch('/api/get_inventarios.php')
                if (productsResponse.ok) {
                    const productsData = await productsResponse.json()
                    setStats(prev => ({
                        ...prev,
                        totalProducts: productsData.length,
                        lowStockProducts: productsData.filter(p => p.stock < 10).length
                    }))
                }

                // Cargar estadísticas de órdenes
                const ordersResponse = await authFetch('/api/get_ordenes.php')
                if (ordersResponse.ok) {
                    const ordersData = await ordersResponse.json()
                    setStats(prev => ({
                        ...prev,
                        totalOrders: ordersData.length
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
                        <h4 className="page-title">Dashboard Gerente</h4>
                        <p className="page-title-desc">
                            Bienvenido, {user?.full_name || user?.username}.
                            Vista general de operaciones y rendimiento.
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
                                    <h6 className="mb-0">Total Clientes</h6>
                                    <h4 className="mb-0">{stats.totalClients}</h4>
                                    <p className="text-muted mb-0">
                                        <FiTrendingUp className="me-1" />
                                        {stats.activeClients} activos
                                    </p>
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
                                        <FiPackage className="avatar-title-icon" />
                                    </div>
                                </div>
                                <div className="flex-grow-1 ms-3">
                                    <h6 className="mb-0">Total Productos</h6>
                                    <h4 className="mb-0">{stats.totalProducts}</h4>
                                    <p className="text-muted mb-0">
                                        <span className="text-warning">{stats.lowStockProducts}</span> con stock bajo
                                    </p>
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
                                        <FiFileText className="avatar-title-icon" />
                                    </div>
                                </div>
                                <div className="flex-grow-1 ms-3">
                                    <h6 className="mb-0">Total Órdenes</h6>
                                    <h4 className="mb-0">{stats.totalOrders}</h4>
                                    <p className="text-muted mb-0">Este mes</p>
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
                                        <FiDollarSign className="avatar-title-icon" />
                                    </div>
                                </div>
                                <div className="flex-grow-1 ms-3">
                                    <h6 className="mb-0">Ingresos Mensuales</h6>
                                    <h4 className="mb-0">RD$0</h4>
                                    <p className="text-muted mb-0">
                                        <FiTrendingUp className="me-1" />
                                        +0% vs mes anterior
                                    </p>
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
                            <h5 className="card-title mb-0">Gestión Operativa</h5>
                        </div>
                        <div className="card-body">
                            <div className="row">
                                <div className="col-md-4">
                                    <a href="/customers/list" className="btn btn-outline-primary w-100 mb-2">
                                        <FiUsers className="me-2" />
                                        Gestionar Clientes
                                    </a>
                                </div>
                                <div className="col-md-4">
                                    <a href="/inventory/list" className="btn btn-outline-success w-100 mb-2">
                                        <FiPackage className="me-2" />
                                        Revisar Inventario
                                    </a>
                                </div>
                                <div className="col-md-4">
                                    <a href="/orders/list" className="btn btn-outline-info w-100 mb-2">
                                        <FiFileText className="me-2" />
                                        Ver Órdenes
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Alertas importantes */}
            <div className="row">
                <div className="col-12">
                    <div className="card">
                        <div className="card-header">
                            <h5 className="card-title mb-0">Alertas y Notificaciones</h5>
                        </div>
                        <div className="card-body">
                            {stats.lowStockProducts > 0 && (
                                <div className="alert alert-warning">
                                    <FiPackage className="me-2" />
                                    <strong>Atención:</strong> {stats.lowStockProducts} productos tienen stock bajo (menos de 10 unidades)
                                </div>
                            )}

                            <div className="alert alert-info">
                                <FiBarChart2 className="me-2" />
                                <strong>Información:</strong> El sistema está funcionando correctamente
                            </div>

                            <div className="alert alert-success">
                                <FiTrendingUp className="me-2" />
                                <strong>Éxito:</strong> {stats.activeClients} clientes activos registrados
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default ManagerDashboard
