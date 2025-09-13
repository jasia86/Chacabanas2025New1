import React, { useEffect, useState } from 'react'
import { initializeSampleData } from '@/utils/sampleData'

const BusinessDashboardCharts = () => {
    const [orders, setOrders] = useState([])
    const [payments, setPayments] = useState([])
    const [inventory, setInventory] = useState([])

    useEffect(() => {
        // Inicializar datos de ejemplo
        initializeSampleData()

        // Cargar datos
        const loadData = () => {
            try {
                const ordersData = JSON.parse(localStorage.getItem('ordenes') || '[]')
                const inventoryData = JSON.parse(localStorage.getItem('inventario') || '[]')

                // Extraer pagos de las órdenes
                const paymentsData = []
                ordersData.forEach(order => {
                    if (order.payments && Array.isArray(order.payments)) {
                        paymentsData.push(...order.payments.map(p => ({
                            ...p,
                            orderId: order.id,
                            orderCode: order.orderCode,
                            clientName: order.clientName
                        })))
                    }
                })

                setOrders(ordersData)
                setPayments(paymentsData)
                setInventory(inventoryData)
            } catch (e) {
                console.error('Error loading business data:', e)
            }
        }

        loadData()

        // Escuchar cambios en localStorage
        const handleStorageChange = (e) => {
            if (e.key === 'ordenes' || e.key === 'inventario') {
                loadData()
            }
        }

        window.addEventListener('storage', handleStorageChange)
        return () => window.removeEventListener('storage', handleStorageChange)
    }, [])

    // Calcular métricas
    const totalOrders = orders.length
    const completedOrders = orders.filter(o => o.status === 'completed' || o.status === 'delivered').length
    const pendingOrders = orders.filter(o => o.status === 'pending' || o.status === 'in_progress').length
    const totalRevenue = orders.reduce((sum, o) => sum + Number(o.total || 0), 0)
    const pendingRevenue = orders.reduce((sum, o) => {
        const total = Number(o.total || 0)
        const orderPayments = Array.isArray(o.payments) ? o.payments : []
        const paid = orderPayments.reduce((pSum, p) => pSum + Number(p.amount || p.amountPaid || 0), 0)
        return sum + Math.max(0, total - paid)
    }, 0)

    const totalPaid = payments.reduce((sum, p) => sum + Number(p.amount || p.amountPaid || 0), 0)
    const totalProducts = inventory.length
    const lowStockProducts = inventory.filter(p => Number(p.stock || 0) <= 10).length

    return (
        <div className='row'>
            {/* KPIs principales adaptados del Sales Report */}
            <div className="col-xxl-3 col-md-6">
                <div className="card stretch stretch-full">
                    <div className="card-body">
                        <div className="hstack justify-content-between">
                            <div>
                                <div className="hstack gap-2 mb-4">
                                    <span>📦</span>
                                    <span>Órdenes Totales</span>
                                </div>
                                <h4 className="fw-bolder mb-3">{totalOrders}</h4>
                                <p className="fs-12 text-muted mb-0">Completadas: {completedOrders}</p>
                            </div>
                            <span className={`badge ${pendingOrders > 0 ? 'bg-soft-warning text-warning' : 'bg-soft-success text-success'}`}>
                                {pendingOrders > 0 ? `+${pendingOrders}` : 'OK'}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="col-xxl-3 col-md-6">
                <div className="card stretch stretch-full">
                    <div className="card-body">
                        <div className="hstack justify-content-between">
                            <div>
                                <div className="hstack gap-2 mb-4">
                                    <span>💰</span>
                                    <span>Ingresos Totales</span>
                                </div>
                                <h4 className="fw-bolder mb-3">${totalRevenue.toLocaleString()}</h4>
                                <p className="fs-12 text-muted mb-0">Pendiente: ${pendingRevenue.toLocaleString()}</p>
                            </div>
                            <span className={`badge ${pendingRevenue > 0 ? 'bg-soft-danger text-danger' : 'bg-soft-success text-success'}`}>
                                {pendingRevenue > 0 ? `$${pendingRevenue.toLocaleString()}` : 'Pagado'}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="col-xxl-3 col-md-6">
                <div className="card stretch stretch-full">
                    <div className="card-body">
                        <div className="hstack justify-content-between">
                            <div>
                                <div className="hstack gap-2 mb-4">
                                    <span>💳</span>
                                    <span>Pagos Recibidos</span>
                                </div>
                                <h4 className="fw-bolder mb-3">${totalPaid.toLocaleString()}</h4>
                                <p className="fs-12 text-muted mb-0">Transacciones: {payments.length}</p>
                            </div>
                            <span className="badge bg-soft-success text-success">
                                {payments.filter(p => p.status === 'paid').length}/{payments.length}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="col-xxl-3 col-md-6">
                <div className="card stretch stretch-full">
                    <div className="card-body">
                        <div className="hstack justify-content-between">
                            <div>
                                <div className="hstack gap-2 mb-4">
                                    <span>📦</span>
                                    <span>Inventario</span>
                                </div>
                                <h4 className="fw-bolder mb-3">{totalProducts}</h4>
                                <p className="fs-12 text-muted mb-0">Stock bajo: {lowStockProducts}</p>
                            </div>
                            <span className={`badge ${lowStockProducts > 0 ? 'bg-soft-warning text-warning' : 'bg-soft-success text-success'}`}>
                                {lowStockProducts > 0 ? `⚠️ ${lowStockProducts}` : 'OK'}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Gráfico de barras estilo Sales Pipeline - Estado de Órdenes */}
            <div className="col-xxl-8">
                <div className="card stretch stretch-full">
                    <div className="card-header">
                        <h5 className="card-title">Estado de Órdenes</h5>
                    </div>
                    <div className="card-body">
                        <div className="row text-center mb-4">
                            <div className="col-md-3">
                                <div className="p-3 bg-light rounded">
                                    <h3 className="text-success mb-1">{completedOrders}</h3>
                                    <p className="text-muted mb-0">Completadas</p>
                                </div>
                            </div>
                            <div className="col-md-3">
                                <div className="p-3 bg-light rounded">
                                    <h3 className="text-warning mb-1">{pendingOrders}</h3>
                                    <p className="text-muted mb-0">Pendientes</p>
                                </div>
                            </div>
                            <div className="col-md-3">
                                <div className="p-3 bg-light rounded">
                                    <h3 className="text-danger mb-1">{orders.filter(o => o.status === 'cancelled').length}</h3>
                                    <p className="text-muted mb-0">Canceladas</p>
                                </div>
                            </div>
                            <div className="col-md-3">
                                <div className="p-3 bg-light rounded">
                                    <h3 className="text-secondary mb-1">{orders.filter(o => !o.status || o.status === 'draft').length}</h3>
                                    <p className="text-muted mb-0">Borrador</p>
                                </div>
                            </div>
                        </div>

                        {/* Barra de progreso visual */}
                        <div className="mb-3">
                            <div className="d-flex justify-content-between mb-2">
                                <span>Progreso General</span>
                                <span>{totalOrders > 0 ? Math.round((completedOrders / totalOrders) * 100) : 0}%</span>
                            </div>
                            <div className="progress" style={{ height: '25px' }}>
                                <div className="progress-bar bg-success" style={{ width: `${totalOrders > 0 ? (completedOrders / totalOrders) * 100 : 0}%` }}>
                                    Completadas
                                </div>
                                <div className="progress-bar bg-warning" style={{ width: `${totalOrders > 0 ? (pendingOrders / totalOrders) * 100 : 0}%` }}>
                                    Pendientes
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Gráfico circular estilo Revenue Forecast */}
            <div className="col-xxl-4">
                <div className="card stretch stretch-full">
                    <div className="card-header">
                        <h5 className="card-title">Flujo de Caja</h5>
                    </div>
                    <div className="card-body text-center">
                        <div className="mb-4">
                            <div style={{
                                width: '120px',
                                height: '120px',
                                borderRadius: '50%',
                                background: `conic-gradient(#28a745 ${totalRevenue > 0 ? (totalPaid / totalRevenue) * 360 : 0}deg, #e9ecef 0deg)`
                            }} className="mx-auto d-flex align-items-center justify-content-center">
                                <div style={{
                                    width: '80px',
                                    height: '80px',
                                    borderRadius: '50%',
                                    background: 'white'
                                }} className="d-flex align-items-center justify-content-center">
                                    <span className="fw-bold text-success">
                                        {totalRevenue > 0 ? Math.round((totalPaid / totalRevenue) * 100) : 0}%
                                    </span>
                                </div>
                            </div>
                        </div>
                        <h4 className="mb-1">${totalPaid.toLocaleString()}</h4>
                        <p className="text-muted mb-0">de ${totalRevenue.toLocaleString()} total</p>
                        <small className="text-muted">Pagado</small>
                    </div>
                </div>
            </div>

            {/* Tabla de productos con stock bajo */}
            <div className="col-lg-8">
                <div className="card stretch stretch-full">
                    <div className="card-header">
                        <h5 className="card-title">Alertas de Inventario</h5>
                    </div>
                    <div className="card-body">
                        <div className="table-responsive">
                            <table className="table table-hover">
                                <thead>
                                    <tr>
                                        <th>Producto</th>
                                        <th>SKU</th>
                                        <th>Stock Actual</th>
                                        <th>Estado</th>
                                        <th>Acción</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {inventory.filter(p => Number(p.stock || 0) <= 10).map(product => (
                                        <tr key={product.id}>
                                            <td className="fw-semibold">{product.name}</td>
                                            <td><code>{product.sku || '-'}</code></td>
                                            <td>
                                                <span className={`fw-bold ${Number(product.stock || 0) === 0 ? 'text-danger' : 'text-warning'}`}>
                                                    {product.stock}
                                                </span>
                                            </td>
                                            <td>
                                                <span className={`badge ${Number(product.stock || 0) === 0 ? 'bg-danger' : 'bg-warning'}`}>
                                                    {Number(product.stock || 0) === 0 ? 'Sin Stock' : 'Stock Bajo'}
                                                </span>
                                            </td>
                                            <td>
                                                <button className="btn btn-sm btn-outline-primary">
                                                    Reabastecer
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                    {inventory.filter(p => Number(p.stock || 0) <= 10).length === 0 && (
                                        <tr>
                                            <td colSpan="5" className="text-center py-4">
                                                <div className="text-success">
                                                    <i className="fas fa-check-circle fa-2x mb-2"></i>
                                                    <p className="mb-0">Todos los productos tienen stock suficiente</p>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>

            {/* Resumen de pagos recientes */}
            <div className="col-lg-4">
                <div className="card stretch stretch-full">
                    <div className="card-header">
                        <h5 className="card-title">Pagos Recientes</h5>
                    </div>
                    <div className="card-body">
                        {payments.slice(-5).reverse().map((payment, index) => (
                            <div key={index} className="d-flex justify-content-between align-items-center mb-3 p-2 border rounded">
                                <div>
                                    <small className="text-muted d-block">{payment.clientName || 'Cliente'}</small>
                                    <div className="fw-bold">${Number(payment.amount || payment.amountPaid || 0).toLocaleString()}</div>
                                    <small className="text-muted">{payment.date || 'Fecha no disponible'}</small>
                                </div>
                                <span className="badge bg-success">✓ Pagado</span>
                            </div>
                        ))}
                        {payments.length === 0 && (
                            <div className="text-center py-4">
                                <div className="text-muted">
                                    <i className="fas fa-credit-card fa-2x mb-2"></i>
                                    <p className="mb-0">No hay pagos registrados</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default BusinessDashboardCharts
