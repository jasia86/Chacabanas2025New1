import React from 'react'
import PaymentDataAnalysisSuite from '../components/widgetsStatistics/PaymentDataAnalysisSuite'
import { samplePaymentData, getPaymentStats } from '../utils/samplePaymentData'

const PaymentAnalyticsPage = () => {
    const stats = getPaymentStats(samplePaymentData)

    return (
        <div className="container-fluid">
            {/* Header de la página */}
            <div className="row mb-4">
                <div className="col-12">
                    <div className="d-flex justify-content-between align-items-center">
                        <div>
                            <h1 className="h3 mb-1">Análisis de Pagos</h1>
                            <p className="text-muted mb-0">
                                Dashboard completo para el análisis y visualización de datos de pagos
                            </p>
                        </div>
                        <div className="d-flex align-items-center">
                            <div className="text-end me-3">
                                <div className="fs-4 fw-bold text-primary">
                                    RD$ {stats.totalAmount}
                                </div>
                                <div className="small text-muted">
                                    Monto Total
                                </div>
                            </div>
                            <div className="vr"></div>
                            <div className="text-end ms-3">
                                <div className="fs-4 fw-bold text-success">
                                    {stats.collectionRate}%
                                </div>
                                <div className="small text-muted">
                                    Tasa de Cobranza
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Resumen rápido */}
            <div className="row mb-4">
                <div className="col-xl-3 col-md-6 mb-3">
                    <div className="card h-100">
                        <div className="card-body">
                            <div className="d-flex align-items-center">
                                <div className="flex-grow-1">
                                    <h6 className="text-muted mb-1">Pagos Completados</h6>
                                    <h4 className="mb-0 text-success">
                                        {stats.paid}/{stats.total}
                                    </h4>
                                    <small className="text-muted">
                                        {stats.paidPercentage}% del total
                                    </small>
                                </div>
                                <div className="ms-3">
                                    <div className="bg-success bg-opacity-10 text-success rounded-circle d-flex align-items-center justify-content-center" style={{ width: '48px', height: '48px' }}>
                                        <i className="bi bi-check-circle-fill fs-4"></i>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-xl-3 col-md-6 mb-3">
                    <div className="card h-100">
                        <div className="card-body">
                            <div className="d-flex align-items-center">
                                <div className="flex-grow-1">
                                    <h6 className="text-muted mb-1">Pagos Pendientes</h6>
                                    <h4 className="mb-0 text-warning">
                                        {stats.unpaid}/{stats.total}
                                    </h4>
                                    <small className="text-muted">
                                        {stats.unpaidPercentage}% del total
                                    </small>
                                </div>
                                <div className="ms-3">
                                    <div className="bg-warning bg-opacity-10 text-warning rounded-circle d-flex align-items-center justify-content-center" style={{ width: '48px', height: '48px' }}>
                                        <i className="bi bi-clock-fill fs-4"></i>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-xl-3 col-md-6 mb-3">
                    <div className="card h-100">
                        <div className="card-body">
                            <div className="d-flex align-items-center">
                                <div className="flex-grow-1">
                                    <h6 className="text-muted mb-1">Pagos Vencidos</h6>
                                    <h4 className="mb-0 text-danger">
                                        {stats.overdue}/{stats.total}
                                    </h4>
                                    <small className="text-muted">
                                        {stats.overduePercentage}% del total
                                    </small>
                                </div>
                                <div className="ms-3">
                                    <div className="bg-danger bg-opacity-10 text-danger rounded-circle d-flex align-items-center justify-content-center" style={{ width: '48px', height: '48px' }}>
                                        <i className="bi bi-exclamation-triangle-fill fs-4"></i>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-xl-3 col-md-6 mb-3">
                    <div className="card h-100">
                        <div className="card-body">
                            <div className="d-flex align-items-center">
                                <div className="flex-grow-1">
                                    <h6 className="text-muted mb-1">Pagos en Borrador</h6>
                                    <h4 className="mb-0 text-info">
                                        {stats.draft}/{stats.total}
                                    </h4>
                                    <small className="text-muted">
                                        {stats.draftPercentage}% del total
                                    </small>
                                </div>
                                <div className="ms-3">
                                    <div className="bg-info bg-opacity-10 text-info rounded-circle d-flex align-items-center justify-content-center" style={{ width: '48px', height: '48px' }}>
                                        <i className="bi bi-pencil-fill fs-4"></i>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Suite completa de análisis */}
            <PaymentDataAnalysisSuite payments={samplePaymentData} />
        </div>
    )
}

export default PaymentAnalyticsPage
