import React, { useState } from 'react'
import { FiBarChart2, FiTrendingUp, FiTarget, FiSettings } from 'react-icons/fi'
import PaymentAnalyticsDashboard from './PaymentAnalyticsDashboard'
import PaymentDataVisualization from './PaymentDataVisualization'
import PaymentInsightsAndPredictions from './PaymentInsightsAndPredictions'

const PaymentDataAnalysisSuite = ({ payments }) => {
    const [activeTab, setActiveTab] = useState('analytics')

    const tabs = [
        {
            id: 'analytics',
            label: 'Dashboard Analítico',
            icon: <FiBarChart2 size={18} />,
            component: PaymentAnalyticsDashboard
        },
        {
            id: 'visualization',
            label: 'Visualización de Datos',
            icon: <FiTrendingUp size={18} />,
            component: PaymentDataVisualization
        },
        {
            id: 'insights',
            label: 'Insights y Predicciones',
            icon: <FiTarget size={18} />,
            component: PaymentInsightsAndPredictions
        }
    ]

    const ActiveComponent = tabs.find(tab => tab.id === activeTab)?.component || PaymentAnalyticsDashboard

    return (
        <div className="payment-analysis-suite">
            {/* Header con navegación de pestañas */}
            <div className="card mb-4">
                <div className="card-body">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                        <div>
                            <h4 className="card-title mb-1">Suite de Análisis de Pagos</h4>
                            <p className="text-muted mb-0">Análisis completo y visualización de tus datos de pagos</p>
                        </div>
                        <div className="d-flex align-items-center">
                            <span className="badge bg-primary fs-6 me-3">
                                {payments ? payments.length : 0} registros
                            </span>
                            <FiSettings size={20} className="text-muted" />
                        </div>
                    </div>

                    {/* Pestañas de navegación */}
                    <div className="nav nav-pills nav-fill" role="tablist">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                className={`nav-link ${activeTab === tab.id ? 'active' : ''}`}
                                onClick={() => setActiveTab(tab.id)}
                                type="button"
                            >
                                <span className="me-2">{tab.icon}</span>
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Contenido de la pestaña activa */}
            <div className="tab-content">
                <div className="tab-pane fade show active">
                    <ActiveComponent payments={payments} />
                </div>
            </div>

            {/* Información de ayuda */}
            <div className="card mt-4 bg-light">
                <div className="card-body">
                    <h6 className="card-title mb-3">💡 ¿Qué puedes hacer con estos datos?</h6>
                    <div className="row">
                        <div className="col-md-4 mb-3">
                            <div className="d-flex">
                                <div className="flex-shrink-0 me-3">
                                    <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center" style={{ width: '40px', height: '40px' }}>
                                        📊
                                    </div>
                                </div>
                                <div>
                                    <h6 className="mb-1">Análisis de Tendencias</h6>
                                    <p className="text-muted small mb-0">Identifica patrones temporales y estacionales en tus cobros</p>
                                </div>
                            </div>
                        </div>
                        <div className="col-md-4 mb-3">
                            <div className="d-flex">
                                <div className="flex-shrink-0 me-3">
                                    <div className="bg-success text-white rounded-circle d-flex align-items-center justify-content-center" style={{ width: '40px', height: '40px' }}>
                                        🎯
                                    </div>
                                </div>
                                <div>
                                    <h6 className="mb-1">Optimización de Procesos</h6>
                                    <p className="text-muted small mb-0">Mejora tus métodos de pago y días de cobranza más efectivos</p>
                                </div>
                            </div>
                        </div>
                        <div className="col-md-4 mb-3">
                            <div className="d-flex">
                                <div className="flex-shrink-0 me-3">
                                    <div className="bg-warning text-white rounded-circle d-flex align-items-center justify-content-center" style={{ width: '40px', height: '40px' }}>
                                        🔮
                                    </div>
                                </div>
                                <div>
                                    <h6 className="mb-1">Predicciones Financieras</h6>
                                    <p className="text-muted small mb-0">Anticipa ingresos futuros y identifica riesgos potenciales</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <hr />

                    <div className="row">
                        <div className="col-md-6">
                            <h6 className="mb-2">📈 KPIs Principales a Monitorear:</h6>
                            <ul className="list-unstyled small">
                                <li>• <strong>Tasa de Cobranza:</strong> Porcentaje de pagos completados</li>
                                <li>• <strong>Pago Promedio:</strong> Monto promedio por transacción</li>
                                <li>• <strong>Días de Mayor Actividad:</strong> Optimiza horarios de cobranza</li>
                                <li>• <strong>Métodos de Pago:</strong> Identifica los más efectivos</li>
                            </ul>
                        </div>
                        <div className="col-md-6">
                            <h6 className="mb-2">🚀 Acciones Recomendadas:</h6>
                            <ul className="list-unstyled small">
                                <li>• Implementar recordatorios automáticos para pagos pendientes</li>
                                <li>• Promocionar métodos de pago con mayor tasa de éxito</li>
                                <li>• Programar actividades de cobranza en días más productivos</li>
                                <li>• Establecer alertas para pagos vencidos</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default PaymentDataAnalysisSuite
