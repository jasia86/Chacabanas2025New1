import React, { useState, useEffect } from 'react'
import { FiTarget, FiTrendingUp, FiAlertCircle, FiCheckCircle, FiLightbulb } from 'react-icons/fi'

const PaymentInsightsAndPredictions = ({ payments }) => {
    const [insights, setInsights] = useState(null)
    const [predictions, setPredictions] = useState(null)

    useEffect(() => {
        if (payments && payments.length > 0) {
            const insightsData = generateInsights(payments)
            const predictionsData = generatePredictions(payments)
            setInsights(insightsData)
            setPredictions(predictionsData)
        }
    }, [payments])

    const generateInsights = (payments) => {
        // Análisis de patrones
        const totalPayments = payments.length
        const paidPayments = payments.filter(p =>
            String(p.status || '').toLowerCase().includes('paid') || Number(p.amount || 0) > 0
        )
        const overduePayments = payments.filter(p =>
            String(p.status || '').toLowerCase().includes('over')
        )

        const collectionRate = totalPayments > 0 ? (paidPayments.length / totalPayments) * 100 : 0
        const overdueRate = totalPayments > 0 ? (overduePayments.length / totalPayments) * 100 : 0

        // Análisis por día de la semana
        const dayAnalysis = analyzePaymentsByDay(payments)

        // Análisis por método de pago
        const methodAnalysis = analyzePaymentMethods(payments)

        // Análisis de montos
        const amountAnalysis = analyzePaymentAmounts(payments)

        return {
            collectionRate,
            overdueRate,
            dayAnalysis,
            methodAnalysis,
            amountAnalysis,
            recommendations: generateRecommendations(collectionRate, overdueRate, dayAnalysis, methodAnalysis)
        }
    }

    const analyzePaymentsByDay = (payments) => {
        const daysOfWeek = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']
        const dayStats = Array.from({ length: 7 }, () => ({ count: 0, amount: 0, paid: 0 }))

        payments.forEach(payment => {
            const date = new Date(payment.createdAt || payment.date)
            const dayOfWeek = date.getDay()
            dayStats[dayOfWeek].count++
            dayStats[dayOfWeek].amount += Number(payment.amount || 0)
            if (String(payment.status || '').toLowerCase().includes('paid')) {
                dayStats[dayOfWeek].paid++
            }
        })

        const bestDay = dayStats.reduce((best, current, index) => {
            return current.amount > dayStats[best].amount ? index : best
        }, 0)

        const worstDay = dayStats.reduce((worst, current, index) => {
            return current.amount < dayStats[worst].amount ? index : worst
        }, 0)

        return {
            dailyStats: dayStats.map((stat, index) => ({
                day: daysOfWeek[index],
                ...stat,
                successRate: stat.count > 0 ? (stat.paid / stat.count) * 100 : 0
            })),
            bestDay: daysOfWeek[bestDay],
            worstDay: daysOfWeek[worstDay],
            bestAmount: dayStats[bestDay].amount,
            worstAmount: dayStats[worstDay].amount
        }
    }

    const analyzePaymentMethods = (payments) => {
        const methods = {}

        payments.forEach(payment => {
            const method = payment.paymentMethod || payment.method || 'Sin especificar'
            if (!methods[method]) {
                methods[method] = { count: 0, amount: 0, paid: 0, failed: 0 }
            }
            methods[method].count++
            methods[method].amount += Number(payment.amount || 0)
            if (String(payment.status || '').toLowerCase().includes('paid')) {
                methods[method].paid++
            } else {
                methods[method].failed++
            }
        })

        const methodStats = Object.entries(methods).map(([method, stats]) => ({
            method,
            ...stats,
            successRate: stats.count > 0 ? (stats.paid / stats.count) * 100 : 0,
            avgAmount: stats.count > 0 ? stats.amount / stats.count : 0
        }))

        const bestMethod = methodStats.reduce((best, current) =>
            current.successRate > best.successRate ? current : best, methodStats[0] || {}
        )

        return {
            methodStats,
            bestMethod: bestMethod.method,
            bestSuccessRate: bestMethod.successRate || 0
        }
    }

    const analyzePaymentAmounts = (payments) => {
        const amounts = payments.map(p => Number(p.amount || 0)).filter(amount => amount > 0)

        if (amounts.length === 0) return { avg: 0, median: 0, mode: 0, range: 0 }

        const sorted = amounts.sort((a, b) => a - b)
        const avg = amounts.reduce((sum, amount) => sum + amount, 0) / amounts.length
        const median = sorted.length % 2 === 0
            ? (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2
            : sorted[Math.floor(sorted.length / 2)]
        const range = sorted[sorted.length - 1] - sorted[0]

        // Calcular moda (valor más frecuente)
        const frequency = {}
        amounts.forEach(amount => {
            frequency[amount] = (frequency[amount] || 0) + 1
        })
        const mode = Object.keys(frequency).reduce((a, b) =>
            frequency[a] > frequency[b] ? a : b, 0
        )

        return { avg, median, mode: Number(mode), range, distribution: frequency }
    }

    const generateRecommendations = (collectionRate, overdueRate, dayAnalysis, methodAnalysis) => {
        const recommendations = []

        if (collectionRate < 70) {
            recommendations.push({
                type: 'warning',
                title: 'Mejorar Tasa de Cobranza',
                description: `Tu tasa de cobranza es del ${collectionRate.toFixed(1)}%. Considera implementar recordatorios automáticos y mejorar el proceso de seguimiento.`,
                priority: 'high'
            })
        }

        if (overdueRate > 20) {
            recommendations.push({
                type: 'danger',
                title: 'Reducir Pagos Vencidos',
                description: `El ${overdueRate.toFixed(1)}% de tus pagos están vencidos. Implementa políticas más estrictas de crédito y mejora la comunicación con clientes.`,
                priority: 'high'
            })
        }

        if (dayAnalysis.bestDay) {
            recommendations.push({
                type: 'success',
                title: 'Optimizar Días de Cobranza',
                description: `Los ${dayAnalysis.bestDay}s son tus días más productivos con $${dayAnalysis.bestAmount.toLocaleString('es-DO')}. Considera programar más actividades de cobranza estos días.`,
                priority: 'medium'
            })
        }

        if (methodAnalysis.bestMethod && methodAnalysis.bestSuccessRate < 80) {
            recommendations.push({
                type: 'info',
                title: 'Mejorar Método de Pago',
                description: `${methodAnalysis.bestMethod} tiene una tasa de éxito del ${methodAnalysis.bestSuccessRate.toFixed(1)}%. Considera promover métodos de pago más confiables.`,
                priority: 'medium'
            })
        }

        return recommendations
    }

    const generatePredictions = (payments) => {
        // Predicciones simples basadas en tendencias históricas
        const recentPayments = payments
            .filter(p => {
                const paymentDate = new Date(p.createdAt || p.date)
                const thirtyDaysAgo = new Date()
                thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
                return paymentDate >= thirtyDaysAgo
            })

        const monthlyAverage = recentPayments.length
        const monthlyRevenue = recentPayments.reduce((sum, p) => sum + Number(p.amount || 0), 0)

        // Predicción para el próximo mes
        const nextMonthPrediction = {
            expectedPayments: Math.round(monthlyAverage * 1.1), // 10% de crecimiento esperado
            expectedRevenue: monthlyRevenue * 1.1,
            confidence: 75 // porcentaje de confianza
        }

        // Análisis de estacionalidad
        const seasonalAnalysis = analyzeSeasonality(payments)

        return {
            nextMonth: nextMonthPrediction,
            seasonality: seasonalAnalysis,
            risks: identifyRisks(payments)
        }
    }

    const analyzeSeasonality = (payments) => {
        const monthlyData = Array.from({ length: 12 }, () => ({ count: 0, amount: 0 }))

        payments.forEach(payment => {
            const date = new Date(payment.createdAt || payment.date)
            const month = date.getMonth()
            monthlyData[month].count++
            monthlyData[month].amount += Number(payment.amount || 0)
        })

        const avgMonthlyPayments = monthlyData.reduce((sum, month) => sum + month.count, 0) / 12
        const bestMonth = monthlyData.reduce((best, current, index) => {
            return current.amount > monthlyData[best].amount ? index : best
        }, 0)

        const worstMonth = monthlyData.reduce((worst, current, index) => {
            return current.amount < monthlyData[worst].amount ? index : worst
        }, 0)

        const months = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
                       'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']

        return {
            bestMonth: months[bestMonth],
            worstMonth: months[worstMonth],
            bestAmount: monthlyData[bestMonth].amount,
            seasonalVariation: ((monthlyData[bestMonth].amount - monthlyData[worstMonth].amount) / avgMonthlyPayments) * 100
        }
    }

    const identifyRisks = (payments) => {
        const risks = []

        const overdueRate = payments.filter(p =>
            String(p.status || '').toLowerCase().includes('over')
        ).length / payments.length * 100

        if (overdueRate > 25) {
            risks.push({
                level: 'high',
                title: 'Alto Riesgo de Incumplimiento',
                description: `${overdueRate.toFixed(1)}% de pagos están vencidos. Considera revisar políticas de crédito.`
            })
        }

        const unpaidRate = payments.filter(p =>
            !String(p.status || '').toLowerCase().includes('paid') && Number(p.amount || 0) === 0
        ).length / payments.length * 100

        if (unpaidRate > 40) {
            risks.push({
                level: 'medium',
                title: 'Pagos Pendientes Elevados',
                description: `${unpaidRate.toFixed(1)}% de pagos están pendientes. Monitorea de cerca.`
            })
        }

        return risks
    }

    if (!insights || !predictions) {
        return (
            <div className="card">
                <div className="card-body text-center py-5">
                    <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Analizando datos...</span>
                    </div>
                    <h6 className="mt-3">Generando insights y predicciones...</h6>
                </div>
            </div>
        )
    }

    return (
        <div className="payment-insights">
            {/* Insights principales */}
            <div className="row mb-4">
                <div className="col-md-6">
                    <div className="card h-100">
                        <div className="card-header">
                            <h6 className="card-title mb-0 d-flex align-items-center">
                                <FiLightbulb className="me-2 text-warning" />
                                Insights Clave
                            </h6>
                        </div>
                        <div className="card-body">
                            <div className="mb-3">
                                <div className="d-flex justify-content-between align-items-center mb-2">
                                    <span className="text-muted">Tasa de Cobranza</span>
                                    <span className={`badge bg-${insights.collectionRate >= 80 ? 'success' : insights.collectionRate >= 60 ? 'warning' : 'danger'}`}>
                                        {insights.collectionRate.toFixed(1)}%
                                    </span>
                                </div>
                                <div className="progress" style={{ height: '6px' }}>
                                    <div
                                        className={`progress-bar bg-${insights.collectionRate >= 80 ? 'success' : insights.collectionRate >= 60 ? 'warning' : 'danger'}`}
                                        style={{ width: `${insights.collectionRate}%` }}
                                    ></div>
                                </div>
                            </div>

                            <div className="mb-3">
                                <div className="d-flex justify-content-between align-items-center mb-2">
                                    <span className="text-muted">Mejor Día</span>
                                    <span className="fw-bold text-success">{insights.dayAnalysis.bestDay}</span>
                                </div>
                                <small className="text-muted">
                                    ${insights.dayAnalysis.bestAmount.toLocaleString('es-DO')} en promedio
                                </small>
                            </div>

                            <div className="mb-3">
                                <div className="d-flex justify-content-between align-items-center mb-2">
                                    <span className="text-muted">Mejor Método</span>
                                    <span className="fw-bold text-primary">{insights.methodAnalysis.bestMethod}</span>
                                </div>
                                <small className="text-muted">
                                    {insights.methodAnalysis.bestSuccessRate.toFixed(1)}% tasa de éxito
                                </small>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-md-6">
                    <div className="card h-100">
                        <div className="card-header">
                            <h6 className="card-title mb-0 d-flex align-items-center">
                                <FiTrendingUp className="me-2 text-info" />
                                Predicciones
                            </h6>
                        </div>
                        <div className="card-body">
                            <div className="mb-3">
                                <div className="d-flex justify-content-between align-items-center mb-2">
                                    <span className="text-muted">Próximo Mes - Pagos</span>
                                    <span className="fw-bold text-info">{predictions.nextMonth.expectedPayments}</span>
                                </div>
                                <small className="text-muted">
                                    {predictions.nextMonth.confidence}% confianza
                                </small>
                            </div>

                            <div className="mb-3">
                                <div className="d-flex justify-content-between align-items-center mb-2">
                                    <span className="text-muted">Próximo Mes - Ingresos</span>
                                    <span className="fw-bold text-success">
                                        ${predictions.nextMonth.expectedRevenue.toLocaleString('es-DO', { minimumFractionDigits: 2 })}
                                    </span>
                                </div>
                            </div>

                            <div className="mb-3">
                                <div className="d-flex justify-content-between align-items-center mb-2">
                                    <span className="text-muted">Mes Más Productivo</span>
                                    <span className="fw-bold text-primary">{predictions.seasonality.bestMonth}</span>
                                </div>
                                <small className="text-muted">
                                    ${predictions.seasonality.bestAmount.toLocaleString('es-DO')} generados
                                </small>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Recomendaciones */}
            <div className="card mb-4">
                <div className="card-header">
                    <h6 className="card-title mb-0 d-flex align-items-center">
                        <FiTarget className="me-2 text-success" />
                        Recomendaciones
                    </h6>
                </div>
                <div className="card-body">
                    {insights.recommendations.length > 0 ? (
                        <div className="row">
                            {insights.recommendations.map((rec, index) => (
                                <div key={index} className="col-md-6 mb-3">
                                    <div className={`alert alert-${rec.type === 'warning' ? 'warning' : rec.type === 'danger' ? 'danger' : rec.type === 'success' ? 'success' : 'info'} d-flex align-items-start`}>
                                        <div className="me-3">
                                            {rec.type === 'warning' && <FiAlertCircle size={20} />}
                                            {rec.type === 'danger' && <FiAlertCircle size={20} />}
                                            {rec.type === 'success' && <FiCheckCircle size={20} />}
                                            {rec.type === 'info' && <FiLightbulb size={20} />}
                                        </div>
                                        <div>
                                            <h6 className="alert-heading mb-1">{rec.title}</h6>
                                            <p className="mb-0 small">{rec.description}</p>
                                            <small className="text-muted mt-1 d-block">
                                                Prioridad: <span className={`badge bg-${rec.priority === 'high' ? 'danger' : rec.priority === 'medium' ? 'warning' : 'success'}`}>
                                                    {rec.priority === 'high' ? 'Alta' : rec.priority === 'medium' ? 'Media' : 'Baja'}
                                                </span>
                                            </small>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-4">
                            <FiCheckCircle size={48} className="text-success mb-3" />
                            <h6>¡Excelente rendimiento!</h6>
                            <p className="text-muted">No se encontraron áreas críticas que requieran atención inmediata.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Riesgos identificados */}
            {predictions.risks.length > 0 && (
                <div className="card">
                    <div className="card-header">
                        <h6 className="card-title mb-0 d-flex align-items-center">
                            <FiAlertCircle className="me-2 text-warning" />
                            Riesgos Identificados
                        </h6>
                    </div>
                    <div className="card-body">
                        <div className="row">
                            {predictions.risks.map((risk, index) => (
                                <div key={index} className="col-md-6 mb-3">
                                    <div className={`border border-${risk.level === 'high' ? 'danger' : 'warning'} rounded p-3`}>
                                        <div className="d-flex align-items-center mb-2">
                                            <FiAlertCircle className={`me-2 text-${risk.level === 'high' ? 'danger' : 'warning'}`} size={20} />
                                            <h6 className="mb-0">{risk.title}</h6>
                                        </div>
                                        <p className="text-muted small mb-0">{risk.description}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default PaymentInsightsAndPredictions
