import React, { useState, useEffect } from 'react'
import { FiBarChart2, FiPieChart, FiTrendingUp, FiCalendar, FiFilter } from 'react-icons/fi'

const PaymentDataVisualization = ({ payments }) => {
    const [viewMode, setViewMode] = useState('overview')
    const [timeRange, setTimeRange] = useState('month')
    const [visualizationData, setVisualizationData] = useState(null)

    useEffect(() => {
        if (payments && payments.length > 0) {
            const data = processVisualizationData(payments, timeRange)
            setVisualizationData(data)
        }
    }, [payments, timeRange])

    const processVisualizationData = (payments, range) => {
        // Filtrar datos por rango de tiempo
        const now = new Date()
        let filteredPayments = payments

        switch (range) {
            case 'week':
                const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
                filteredPayments = payments.filter(p =>
                    new Date(p.createdAt || p.date) >= weekAgo
                )
                break
            case 'month':
                const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
                filteredPayments = payments.filter(p =>
                    new Date(p.createdAt || p.date) >= monthAgo
                )
                break
            case 'quarter':
                const quarterAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000)
                filteredPayments = payments.filter(p =>
                    new Date(p.createdAt || p.date) >= quarterAgo
                )
                break
        }

        // Procesar datos para diferentes visualizaciones
        const statusBreakdown = {
            paid: filteredPayments.filter(p =>
                String(p.status || '').toLowerCase().includes('paid') || Number(p.amount || 0) > 0
            ),
            unpaid: filteredPayments.filter(p =>
                !String(p.status || '').toLowerCase().includes('paid') && Number(p.amount || 0) === 0
            ),
            overdue: filteredPayments.filter(p =>
                String(p.status || '').toLowerCase().includes('over')
            ),
            draft: filteredPayments.filter(p =>
                String(p.status || '').toLowerCase().includes('draft')
            )
        }

        // Datos para gráfico de barras
        const barChartData = Object.entries(statusBreakdown).map(([status, payments]) => ({
            status: status.charAt(0).toUpperCase() + status.slice(1),
            count: payments.length,
            amount: payments.reduce((sum, p) => sum + Number(p.amount || 0), 0),
            percentage: filteredPayments.length > 0 ? (payments.length / filteredPayments.length) * 100 : 0
        }))

        // Datos para gráfico circular
        const pieChartData = barChartData.map(item => ({
            name: item.status,
            value: item.amount,
            count: item.count,
            percentage: item.percentage
        }))

        // Tendencias temporales
        const timeSeriesData = generateTimeSeriesData(filteredPayments, range)

        // KPIs calculados
        const totalRevenue = filteredPayments.reduce((sum, p) => sum + Number(p.amount || 0), 0)
        const avgPayment = filteredPayments.length > 0 ? totalRevenue / filteredPayments.length : 0
        const collectionRate = totalRevenue > 0 ?
            (statusBreakdown.paid.reduce((sum, p) => sum + Number(p.amount || 0), 0) / totalRevenue) * 100 : 0

        return {
            barChartData,
            pieChartData,
            timeSeriesData,
            kpis: {
                totalRevenue,
                avgPayment,
                collectionRate,
                totalPayments: filteredPayments.length,
                paidPayments: statusBreakdown.paid.length,
                overduePayments: statusBreakdown.overdue.length
            },
            rawData: filteredPayments
        }
    }

    const generateTimeSeriesData = (payments, range) => {
        const periods = range === 'week' ? 7 : range === 'month' ? 30 : 90
        const data = []

        for (let i = periods - 1; i >= 0; i--) {
            const date = new Date()
            date.setDate(date.getDate() - i)

            const dayPayments = payments.filter(p => {
                const paymentDate = new Date(p.createdAt || p.date)
                return paymentDate.toDateString() === date.toDateString()
            })

            data.push({
                date: date.toLocaleDateString('es-DO', { month: 'short', day: 'numeric' }),
                fullDate: date,
                payments: dayPayments.length,
                amount: dayPayments.reduce((sum, p) => sum + Number(p.amount || 0), 0),
                paid: dayPayments.filter(p =>
                    String(p.status || '').toLowerCase().includes('paid')
                ).length
            })
        }

        return data
    }

    const renderOverview = () => (
        <div className="row">
            {/* KPIs principales */}
            <div className="col-xl-3 col-md-6 mb-4">
                <div className="card h-100">
                    <div className="card-body">
                        <div className="d-flex align-items-center justify-content-between">
                            <div>
                                <h6 className="card-title text-muted mb-1">Ingresos Totales</h6>
                                <h4 className="mb-0 text-success">
                                    ${visualizationData.kpis.totalRevenue.toLocaleString('es-DO', { minimumFractionDigits: 2 })}
                                </h4>
                            </div>
                            <FiBarChart2 size={32} className="text-success opacity-75" />
                        </div>
                    </div>
                </div>
            </div>

            <div className="col-xl-3 col-md-6 mb-4">
                <div className="card h-100">
                    <div className="card-body">
                        <div className="d-flex align-items-center justify-content-between">
                            <div>
                                <h6 className="card-title text-muted mb-1">Tasa de Cobranza</h6>
                                <h4 className="mb-0 text-primary">
                                    {visualizationData.kpis.collectionRate.toFixed(1)}%
                                </h4>
                            </div>
                            <FiTrendingUp size={32} className="text-primary opacity-75" />
                        </div>
                    </div>
                </div>
            </div>

            <div className="col-xl-3 col-md-6 mb-4">
                <div className="card h-100">
                    <div className="card-body">
                        <div className="d-flex align-items-center justify-content-between">
                            <div>
                                <h6 className="card-title text-muted mb-1">Pago Promedio</h6>
                                <h4 className="mb-0 text-info">
                                    ${visualizationData.kpis.avgPayment.toLocaleString('es-DO', { minimumFractionDigits: 2 })}
                                </h4>
                            </div>
                            <FiPieChart size={32} className="text-info opacity-75" />
                        </div>
                    </div>
                </div>
            </div>

            <div className="col-xl-3 col-md-6 mb-4">
                <div className="card h-100">
                    <div className="card-body">
                        <div className="d-flex align-items-center justify-content-between">
                            <div>
                                <h6 className="card-title text-muted mb-1">Pagos Vencidos</h6>
                                <h4 className="mb-0 text-warning">
                                    {visualizationData.kpis.overduePayments}
                                </h4>
                            </div>
                            <FiCalendar size={32} className="text-warning opacity-75" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )

    const renderBarChart = () => (
        <div className="card">
            <div className="card-header">
                <h6 className="card-title mb-0">Distribución por Estado</h6>
            </div>
            <div className="card-body">
                <div className="row">
                    {visualizationData.barChartData.map((item, index) => (
                        <div key={index} className="col-md-3 mb-3">
                            <div className="text-center">
                                <div className={`badge bg-${item.status === 'Paid' ? 'success' : item.status === 'Unpaid' ? 'danger' : item.status === 'Overdue' ? 'warning' : 'secondary'} fs-6 mb-2 w-100`}>
                                    {item.status}
                                </div>
                                <div className="mb-2">
                                    <div className="progress" style={{ height: '8px' }}>
                                        <div
                                            className={`progress-bar bg-${item.status === 'Paid' ? 'success' : item.status === 'Unpaid' ? 'danger' : item.status === 'Overdue' ? 'warning' : 'secondary'}`}
                                            style={{ width: `${item.percentage}%` }}
                                        ></div>
                                    </div>
                                </div>
                                <h5 className="mb-1">{item.count}</h5>
                                <p className="text-muted small mb-1">{item.percentage.toFixed(1)}%</p>
                                <small className="text-muted">
                                    ${item.amount.toLocaleString('es-DO', { minimumFractionDigits: 2 })}
                                </small>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )

    const renderTimeSeries = () => (
        <div className="card">
            <div className="card-header">
                <h6 className="card-title mb-0">Tendencia Temporal</h6>
            </div>
            <div className="card-body">
                <div className="table-responsive">
                    <table className="table table-hover">
                        <thead>
                            <tr>
                                <th>Fecha</th>
                                <th>Pagos</th>
                                <th>Monto</th>
                                <th>Completados</th>
                                <th>Tasa Éxito</th>
                            </tr>
                        </thead>
                        <tbody>
                            {visualizationData.timeSeriesData.map((item, index) => (
                                <tr key={index}>
                                    <td className="fw-bold">{item.date}</td>
                                    <td>{item.payments}</td>
                                    <td className="text-success fw-bold">
                                        ${item.amount.toLocaleString('es-DO', { minimumFractionDigits: 2 })}
                                    </td>
                                    <td>{item.paid}</td>
                                    <td>
                                        <span className={`badge bg-${item.payments > 0 ? (item.paid / item.payments) >= 0.8 ? 'success' : (item.paid / item.payments) >= 0.5 ? 'warning' : 'danger' : 'secondary'}`}>
                                            {item.payments > 0 ? Math.round((item.paid / item.payments) * 100) : 0}%
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )

    if (!visualizationData) {
        return (
            <div className="card">
                <div className="card-body text-center py-5">
                    <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Cargando visualización...</span>
                    </div>
                    <h6 className="mt-3">Procesando datos de pagos...</h6>
                </div>
            </div>
        )
    }

    return (
        <div className="payment-visualization">
            {/* Controles */}
            <div className="card mb-4">
                <div className="card-body">
                    <div className="row align-items-center">
                        <div className="col-md-6">
                            <h5 className="card-title mb-0">Visualización de Datos de Pago</h5>
                        </div>
                        <div className="col-md-6">
                            <div className="d-flex justify-content-end gap-2">
                                <div className="btn-group" role="group">
                                    <button
                                        type="button"
                                        className={`btn btn-sm ${viewMode === 'overview' ? 'btn-primary' : 'btn-outline-primary'}`}
                                        onClick={() => setViewMode('overview')}
                                    >
                                        Resumen
                                    </button>
                                    <button
                                        type="button"
                                        className={`btn btn-sm ${viewMode === 'bars' ? 'btn-primary' : 'btn-outline-primary'}`}
                                        onClick={() => setViewMode('bars')}
                                    >
                                        Barras
                                    </button>
                                    <button
                                        type="button"
                                        className={`btn btn-sm ${viewMode === 'trends' ? 'btn-primary' : 'btn-outline-primary'}`}
                                        onClick={() => setViewMode('trends')}
                                    >
                                        Tendencias
                                    </button>
                                </div>
                                <select
                                    className="form-select form-select-sm"
                                    style={{ width: 'auto' }}
                                    value={timeRange}
                                    onChange={(e) => setTimeRange(e.target.value)}
                                >
                                    <option value="week">Esta semana</option>
                                    <option value="month">Este mes</option>
                                    <option value="quarter">Este trimestre</option>
                                    <option value="all">Todo el tiempo</option>
                                </select>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Contenido según el modo de vista */}
            {viewMode === 'overview' && renderOverview()}
            {viewMode === 'bars' && renderBarChart()}
            {viewMode === 'trends' && renderTimeSeries()}

            {/* Información adicional */}
            <div className="card mt-4">
                <div className="card-body">
                    <h6 className="card-title">Información del Dataset</h6>
                    <div className="row text-center">
                        <div className="col-md-3">
                            <div className="border rounded p-3">
                                <h4 className="text-primary">{visualizationData.kpis.totalPayments}</h4>
                                <small className="text-muted">Total de Pagos</small>
                            </div>
                        </div>
                        <div className="col-md-3">
                            <div className="border rounded p-3">
                                <h4 className="text-success">{visualizationData.kpis.paidPayments}</h4>
                                <small className="text-muted">Pagos Completados</small>
                            </div>
                        </div>
                        <div className="col-md-3">
                            <div className="border rounded p-3">
                                <h4 className="text-warning">{visualizationData.kpis.overduePayments}</h4>
                                <small className="text-muted">Pagos Vencidos</small>
                            </div>
                        </div>
                        <div className="col-md-3">
                            <div className="border rounded p-3">
                                <h4 className="text-info">
                                    ${visualizationData.kpis.totalRevenue.toLocaleString('es-DO', { minimumFractionDigits: 2 })}
                                </h4>
                                <small className="text-muted">Ingresos Totales</small>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default PaymentDataVisualization
