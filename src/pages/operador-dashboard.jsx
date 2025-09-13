import React, { useEffect, useState } from 'react'
import { authFetch } from '@/utils/authFetch'
import { FiPackage, FiFileText, FiUsers, FiClipboard, FiCheckCircle, FiClock } from 'react-icons/fi'

const OperadorDashboard = () => {
    // Usuario por defecto sin autenticación
    const user = {
        username: 'operador',
        full_name: 'Operador',
        email: 'operador@chacabana.com',
        role: 'operador'
    }
    const [stats, setStats] = useState({
        pendingOrders: 0,
        completedOrders: 0,
        totalProducts: 0,
        lowStockItems: 0,
        activeClients: 0,
        todaysTasks: 0
    })

    useEffect(() => {
        const loadStats = async () => {
            try {
                // Cargar estadísticas de órdenes
                const ordersResponse = await authFetch('/api/get_ordenes.php')
                if (ordersResponse.ok) {
                    const ordersData = await ordersResponse.json()
                    setStats(prev => ({
                        ...prev,
                        pendingOrders: ordersData.filter(o => o.status === 'Pendiente').length,
                        completedOrders: ordersData.filter(o => o.status === 'Completada').length
                    }))
                }

                // Cargar estadísticas de productos
                const productsResponse = await authFetch('/api/get_inventarios.php')
                if (productsResponse.ok) {
                    const productsData = await productsResponse.json()
                    setStats(prev => ({
                        ...prev,
                        totalProducts: productsData.length,
                        lowStockItems: productsData.filter(p => p.stock < 10).length
                    }))
                }

                // Cargar estadísticas de clientes
                const clientsResponse = await authFetch('/api/get_clients.php')
                if (clientsResponse.ok) {
                    const clientsData = await clientsResponse.json()
                    setStats(prev => ({
                        ...prev,
                        activeClients: clientsData.filter(c => c.status === 'active').length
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
                        <h4 className="page-title">Dashboard Operador</h4>
                        <p className="page-title-desc">
                            Bienvenido, {user?.full_name || user?.username}.
                            Gestión diaria de operaciones y tareas.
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
                                        <FiClipboard className="avatar-title-icon" />
                                    </div>
                                </div>
                                <div className="flex-grow-1 ms-3">
                                    <h6 className="mb-0">Órdenes Pendientes</h6>
                                    <h4 className="mb-0">{stats.pendingOrders}</h4>
                                    <p className="text-muted mb-0">Requieren atención</p>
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
                                        <FiCheckCircle className="avatar-title-icon" />
                                    </div>
                                </div>
                                <div className="flex-grow-1 ms-3">
                                    <h6 className="mb-0">Órdenes Completadas</h6>
                                    <h4 className="mb-0">{stats.completedOrders}</h4>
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
                                    <div className="avatar-title bg-info rounded">
                                        <FiPackage className="avatar-title-icon" />
                                    </div>
                                </div>
                                <div className="flex-grow-1 ms-3">
                                    <h6 className="mb-0">Productos en Stock</h6>
                                    <h4 className="mb-0">{stats.totalProducts}</h4>
                                    <p className="text-muted mb-0">
                                        <span className="text-warning">{stats.lowStockItems}</span> con stock bajo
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
                                    <div className="avatar-title bg-warning rounded">
                                        <FiUsers className="avatar-title-icon" />
                                    </div>
                                </div>
                                <div className="flex-grow-1 ms-3">
                                    <h6 className="mb-0">Clientes Activos</h6>
                                    <h4 className="mb-0">{stats.activeClients}</h4>
                                    <p className="text-muted mb-0">Disponibles</p>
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
                            <h5 className="card-title mb-0">Operaciones Diarias</h5>
                        </div>
                        <div className="card-body">
                            <div className="row">
                                <div className="col-md-4">
                                    <a href="/orders/list" className="btn btn-outline-primary w-100 mb-2">
                                        <FiClipboard className="me-2" />
                                        Gestionar Órdenes
                                    </a>
                                </div>
                                <div className="col-md-4">
                                    <a href="/inventory/list" className="btn btn-outline-success w-100 mb-2">
                                        <FiPackage className="me-2" />
                                        Revisar Inventario
                                    </a>
                                </div>
                                <div className="col-md-4">
                                    <a href="/customers/list" className="btn btn-outline-info w-100 mb-2">
                                        <FiUsers className="me-2" />
                                        Ver Clientes
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tareas pendientes */}
            <div className="row">
                <div className="col-12">
                    <div className="card">
                        <div className="card-header">
                            <h5 className="card-title mb-0">Tareas Pendientes</h5>
                        </div>
                        <div className="card-body">
                            {stats.pendingOrders > 0 && (
                                <div className="alert alert-warning">
                                    <FiClock className="me-2" />
                                    <strong>Pendiente:</strong> {stats.pendingOrders} órdenes requieren procesamiento
                                </div>
                            )}

                            {stats.lowStockItems > 0 && (
                                <div className="alert alert-danger">
                                    <FiPackage className="me-2" />
                                    <strong>Urgente:</strong> {stats.lowStockItems} productos necesitan reposición
                                </div>
                            )}

                            <div className="alert alert-info">
                                <FiCheckCircle className="me-2" />
                                <strong>Estado:</strong> Sistema operativo funcionando correctamente
                            </div>

                            <div className="alert alert-success">
                                <FiUsers className="me-2" />
                                <strong>Clientes:</strong> {stats.activeClients} clientes activos disponibles
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Resumen de actividades */}
            <div className="row">
                <div className="col-md-6">
                    <div className="card">
                        <div className="card-header">
                            <h5 className="card-title mb-0">Resumen de Órdenes</h5>
                        </div>
                        <div className="card-body">
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <span>Pendientes</span>
                                <span className="badge bg-warning">{stats.pendingOrders}</span>
                            </div>
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <span>Completadas</span>
                                <span className="badge bg-success">{stats.completedOrders}</span>
                            </div>
                            <div className="d-flex justify-content-between align-items-center">
                                <span>Total</span>
                                <span className="badge bg-primary">{stats.pendingOrders + stats.completedOrders}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-md-6">
                    <div className="card">
                        <div className="card-header">
                            <h5 className="card-title mb-0">Estado del Inventario</h5>
                        </div>
                        <div className="card-body">
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <span>Productos Totales</span>
                                <span className="badge bg-primary">{stats.totalProducts}</span>
                            </div>
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <span>Stock Bajo</span>
                                <span className="badge bg-danger">{stats.lowStockItems}</span>
                            </div>
                            <div className="d-flex justify-content-between align-items-center">
                                <span>Stock Normal</span>
                                <span className="badge bg-success">{stats.totalProducts - stats.lowStockItems}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default OperadorDashboard
