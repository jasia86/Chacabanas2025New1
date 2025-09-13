import React, { useState, useEffect } from 'react'
import { FiTrendingUp, FiTrendingDown, FiDollarSign, FiClock, FiAlertTriangle, FiCheckCircle } from 'react-icons/fi'

const PaymentAnalyticsDashboard = ({ payments }) => {
    const [analyticsData, setAnalyticsData] = useState(null)
    const [selectedPeriod, setSelectedPeriod] = useState('all')

    useEffect(() => {
        if (payments && payments.length > 0) {
            const data = computeAdvancedAnalytics(payments, selectedPeriod)
            setAnalyticsData(data)
        }
    }, [payments, selectedPeriod])

    const computeAdvancedAnalytics = (payments, period) => {
        // Filtrar por período si es necesario
        let filteredPayments = payments
        if (period !== 'all') {
            const now = new Date()
            const periodStart = new Date()
            switch (period) {
                case 'week':
                    periodStart.setDate(now.getDate() - 7)
                    break
                case 'month':
                    periodStart.setMonth(now.getMonth() - 1)
                    break
                case 'quarter':
                    periodStart.setMonth(now.getMonth() - 3)
                    break
            }
            filteredPayments = payments.filter(p =>
                new Date(p.createdAt || p.date) >= periodStart
            )
        }

        // Cálculos avanzados
        const totalPayments = filteredPayments.length
        const totalAmount = filteredPayments.reduce((sum, p) => sum + Number(p.amount || 0), 0)

        const paidPayments = filteredPayments.filter(p =>
            String(p.status || '').toLowerCase().includes('paid') || Number(p.amount || 0) > 0
        )
        const unpaidPayments = filteredPayments.filter(p =>
            !String(p.status || '').toLowerCase().includes('paid') && Number(p.amount || 0) === 0
        )
        const overduePayments = filteredPayments.filter(p =>
            String(p.status || '').toLowerCase().includes('over')
        )
        const draftPayments = filteredPayments.filter(p =>
            String(p.status || '').toLowerCase().includes('draft')
        )

        // Métricas financieras
        const paidAmount = paidPayments.reduce((sum, p) => sum + Number(p.amount || 0), 0)
        const unpaidAmount = unpaidPayments.reduce((sum, p) => sum + Number(p.amount || 0), 0)
        const overdueAmount = overduePayments.reduce((sum, p) => sum + Number(p.amount || 0), 0)

        // KPIs importantes
        const collectionRate = totalAmount > 0 ? (paidAmount / totalAmount) * 100 : 0
        const overdueRate = totalPayments > 0 ? (overduePayments.length / totalPayments) * 100 : 0
        const avgPaymentAmount = totalPayments > 0 ? totalAmount / totalPayments : 0

        // Tendencias (comparación con período anterior)
        const previousPeriodPayments = payments.filter(p => {
            const paymentDate = new Date(p.createdAt || p.date)
            const periodStart = new Date()
            switch (period) {
                case 'week':
                    periodStart.setDate(periodStart.getDate() - 14)
                    return paymentDate >= periodStart && paymentDate < new Date(new Date().setDate(new Date().getDate() - 7))
                case 'month':
                    periodStart.setMonth(periodStart.getMonth() - 2)
                    return paymentDate >= periodStart && paymentDate < new Date(new Date().setMonth(new Date().getMonth() - 1))
                default:
                    return true
            }
        })

        const previousPaidAmount = previousPeriodPayments
            .filter(p => String(p.status || '').toLowerCase().includes('paid') || Number(p.amount || 0) > 0)
            .reduce((sum, p) => sum + Number(p.amount || 0), 0)

        const growthRate = previousPaidAmount > 0 ?
            ((paidAmount - previousPaidAmount) / previousPaidAmount) * 100 : 0

        return {
            summary: {
                totalPayments,
                totalAmount,
                paidAmount,
                unpaidAmount,
                overdueAmount,
                collectionRate,
                overdueRate,
                avgPaymentAmount,
                growthRate
            },
            breakdown: {
                paid: {
                    count: paidPayments.length,
                    amount: paidAmount,
                    percentage: totalPayments > 0 ? (paidPayments.length / totalPayments) * 100 : 0
                },
                unpaid: {
                    count: unpaidPayments.length,
                    amount: unpaidAmount,
                    percentage: totalPayments > 0 ? (unpaidPayments.length / totalPayments) * 100 : 0
                },
                overdue: {
                    count: overduePayments.length,
                    amount: overdueAmount,
                    percentage: totalPayments > 0 ? (overduePayments.length / totalPayments) * 100 : 0
                },
                draft: {
                    count: draftPayments.length,
                    amount: draftPayments.reduce((sum, p) => sum + Number(p.amount || 0), 0),
                    percentage: totalPayments > 0 ? (draftPayments.length / totalPayments) * 100 : 0
                }
            },
            trends: {
                dailyPayments: computeDailyTrends(filteredPayments),
                monthlyPayments: computeMonthlyTrends(filteredPayments),
                paymentMethods: computePaymentMethods(filteredPayments)
            }
        }
    }

    const computeDailyTrends = (payments) => {
        const last7Days = Array.from({ length: 7 }, (_, i) => {
            const date = new Date()
            date.setDate(date.getDate() - (6 - i))
            return date.toISOString().split('T')[0]
        })

        return last7Days.map(date => {
            const dayPayments = payments.filter(p => {
                const paymentDate = new Date(p.createdAt || p.date).toISOString().split('T')[0]
                return paymentDate === date
            })

            return {
                date,
                count: dayPayments.length,
                amount: dayPayments.reduce((sum, p) => sum + Number(p.amount || 0), 0),
                paid: dayPayments.filter(p => String(p.status || '').toLowerCase().includes('paid')).length
            }
        })
    }

    const computeMonthlyTrends = (payments) => {
        const last6Months = Array.from({ length: 6 }, (_, i) => {
            const date = new Date()
            date.setMonth(date.getMonth() - (5 - i))
            return date.toISOString().slice(0, 7) // YYYY-MM format
        })

        return last6Months.map(month => {
            const monthPayments = payments.filter(p => {
                const paymentDate = new Date(p.createdAt || p.date).toISOString().slice(0, 7)
                return paymentDate === month
            })

            return {
                month,
                count: monthPayments.length,
                amount: monthPayments.reduce((sum, p) => sum + Number(p.amount || 0), 0),
                paid: monthPayments.filter(p => String(p.status || '').toLowerCase().includes('paid')).length
            }
        })
    }

    const computePaymentMethods = (payments) => {
        const methods = {}
        payments.forEach(p => {
            const method = p.paymentMethod || p.method || 'Sin especificar'
            if (!methods[method]) {
                methods[method] = { count: 0, amount: 0 }
            }
            methods[method].count++
            methods[method].amount += Number(p.amount || 0)
        })
        return Object.entries(methods).map(([method, data]) => ({ method, ...data }))
    }

    if (!analyticsData) {
        return (
            <div className="card">
                <div className="card-body text-center">
                    <div className="spinner-border" role="status">
                        <span className="visually-hidden">Cargando análisis...</span>
                    </div>
                    <p className="mt-2">Procesando datos de pagos...</p>
                </div>
            </div>
        )
    }

    const { summary, breakdown, trends } = analyticsData

    return (
        <div className="payment-analytics-dashboard">
            {/* Filtros de período */}
            <div className="card mb-4">
                <div className="card-body">
                    <div className="d-flex justify-content-between align-items-center">
                        <h5 className="card-title mb-0">Análisis de Pagos</h5>
                        <div className="btn-group" role="group">
                            {[
                                { value: 'all', label: 'Todo' },
                                { value: 'week', label: 'Esta semana' },
                                { value: 'month', label: 'Este mes' },
                                { value: 'quarter', label: 'Este trimestre' }
                            ].map(period => (
                                <button
                                    key={period.value}
                                    type="button"
                                    className={`btn btn-sm ${selectedPeriod === period.value ? 'btn-primary' : 'btn-outline-primary'}`}
                                    onClick={() => setSelectedPeriod(period.value)}
                                >
                                    {period.label}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* KPIs principales */}
            <div className="row mb-4">
                <div className="col-xl-3 col-md-6">
                    <div className="card">
                        <div className="card-body">
                            <div className="d-flex align-items-center">
                                <div className="flex-shrink-0">
                                    <FiDollarSign size={24} className="text-success" />
                                </div>
                                <div className="flex-grow-1 ms-3">
                                    <h6 className="card-title mb-1">Tasa de Cobranza</h6>
                                    <h4 className="mb-0 text-success">{summary.collectionRate.toFixed(1)}%</h4>
                                    <small className="text-muted">
                                        ${summary.paidAmount.toLocaleString('es-DO', { minimumFractionDigits: 2 })}
                                    </small>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-xl-3 col-md-6">
                    <div className="card">
                        <div className="card-body">
                            <div className="d-flex align-items-center">
                                <div className="flex-shrink-0">
                                    <FiAlertTriangle size={24} className="text-warning" />
                                </div>
                                <div className="flex-grow-1 ms-3">
                                    <h6 className="card-title mb-1">Pagos Vencidos</h6>
                                    <h4 className="mb-0 text-warning">{summary.overdueRate.toFixed(1)}%</h4>
                                    <small className="text-muted">
                                        ${summary.overdueAmount.toLocaleString('es-DO', { minimumFractionDigits: 2 })}
                                    </small>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-xl-3 col-md-6">
                    <div className="card">
                        <div className="card-body">
                            <div className="d-flex align-items-center">
                                <div className="flex-shrink-0">
                                    <FiTrendingUp size={24} className={`text-${summary.growthRate >= 0 ? 'success' : 'danger'}`} />
                                </div>
                                <div className="flex-grow-1 ms-3">
                                    <h6 className="card-title mb-1">Crecimiento</h6>
                                    <h4 className={`mb-0 text-${summary.growthRate >= 0 ? 'success' : 'danger'}`}>
                                        {summary.growthRate >= 0 ? '+' : ''}{summary.growthRate.toFixed(1)}%
                                    </h4>
                                    <small className="text-muted">vs período anterior</small>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-xl-3 col-md-6">
                    <div className="card">
                        <div className="card-body">
                            <div className="d-flex align-items-center">
                                <div className="flex-shrink-0">
                                    <FiClock size={24} className="text-info" />
                                </div>
                                <div className="flex-grow-1 ms-3">
                                    <h6 className="card-title mb-1">Pago Promedio</h6>
                                    <h4 className="mb-0 text-info">
                                        ${summary.avgPaymentAmount.toLocaleString('es-DO', { minimumFractionDigits: 2 })}
                                    </h4>
                                    <small className="text-muted">por transacción</small>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Gráfico de distribución de estados */}
            <div className="row mb-4">
                <div className="col-lg-8">
                    <div className="card">
                        <div className="card-header">
                            <h6 className="card-title mb-0">Distribución de Estados de Pago</h6>
                        </div>
                        <div className="card-body">
                            <div className="row">
                                {Object.entries(breakdown).map(([status, data]) => (
                                    <div key={status} className="col-md-3 mb-3">
                                        <div className="text-center">
                                            <div className={`badge bg-${status === 'paid' ? 'success' : status === 'unpaid' ? 'danger' : status === 'overdue' ? 'warning' : 'secondary'} fs-6 mb-2`}>
                                                {status.charAt(0).toUpperCase() + status.slice(1)}
                                            </div>
                                            <h4 className="mb-1">{data.count}</h4>
                                            <p className="text-muted mb-1">{data.percentage.toFixed(1)}%</p>
                                            <small className="text-muted">
                                                ${data.amount.toLocaleString('es-DO', { minimumFractionDigits: 2 })}
                                            </small>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-lg-4">
                    <div className="card">
                        <div className="card-header">
                            <h6 className="card-title mb-0">Métodos de Pago</h6>
                        </div>
                        <div className="card-body">
                            {trends.paymentMethods.slice(0, 5).map((method, index) => (
                                <div key={index} className="d-flex justify-content-between align-items-center mb-2">
                                    <span className="text-truncate" style={{ maxWidth: '120px' }}>{method.method}</span>
                                    <div className="text-end">
                                        <small className="text-muted d-block">{method.count} pagos</small>
                                        <small className="fw-bold">${method.amount.toLocaleString('es-DO', { minimumFractionDigits: 2 })}</small>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Tendencias diarias */}
            <div className="card">
                <div className="card-header">
                    <h6 className="card-title mb-0">Tendencia de Pagos - Últimos 7 días</h6>
                </div>
                <div className="card-body">
                    <div className="table-responsive">
                        <table className="table table-sm">
                            <thead>
                                <tr>
                                    <th>Fecha</th>
                                    <th>Total Pagos</th>
                                    <th>Monto Total</th>
                                    <th>Pagos Completados</th>
                                    <th>Tasa de Éxito</th>
                                </tr>
                            </thead>
                            <tbody>
                                {trends.dailyPayments.map((day, index) => (
                                    <tr key={index}>
                                        <td>{new Date(day.date).toLocaleDateString('es-DO')}</td>
                                        <td>{day.count}</td>
                                        <td>${day.amount.toLocaleString('es-DO', { minimumFractionDigits: 2 })}</td>
                                        <td>{day.paid}</td>
                                        <td>
                                            <span className={`badge bg-${day.count > 0 ? (day.paid / day.count) >= 0.8 ? 'success' : (day.paid / day.count) >= 0.5 ? 'warning' : 'danger' : 'secondary'}`}>
                                                {day.count > 0 ? Math.round((day.paid / day.count) * 100) : 0}%
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default PaymentAnalyticsDashboard
