import React, { useEffect, useState } from 'react'
import { FiFileText, FiDollarSign, FiTrendingUp, FiBarChart2, FiCalendar, FiCreditCard } from 'react-icons/fi'

const ContabilidadDashboard = () => {
    // Usuario por defecto sin autenticación
    const user = {
        username: 'contabilidad',
        full_name: 'Contabilidad',
        email: 'contabilidad@chacabana.com',
        role: 'contabilidad'
    }
    
    const [stats, setStats] = useState({
        totalInvoices: 0,
        totalPayments: 0,
        pendingPayments: 0,
        monthlyRevenue: 0,
        overdueInvoices: 0,
        paidInvoices: 0
    })

    useEffect(() => {
        const loadStats = async () => {
            try {
                // Cargar estadísticas de facturas
                const invoicesResponse = await fetch('/api/get_facturas.php')
                if (invoicesResponse.ok) {
                    const invoicesData = await invoicesResponse.json()
                    setStats(prev => ({
                        ...prev,
                        totalInvoices: invoicesData.length,
                        paidInvoices: invoicesData.filter(f => f.status === 'paid').length,
                        overdueInvoices: invoicesData.filter(f => f.status === 'overdue').length
                    }))
                }

                // Cargar estadísticas de pagos
                const paymentsResponse = await fetch('/api/get_pagos.php')
                if (paymentsResponse.ok) {
                    const paymentsData = await paymentsResponse.json()
                    setStats(prev => ({
                        ...prev,
                        totalPayments: paymentsData.length,
                        pendingPayments: paymentsData.filter(p => p.status === 'pending').length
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
                        <h4 className="page-title">Dashboard Contabilidad</h4>
                        <p className="page-title-desc">
                            Bienvenido, {user?.full_name || user?.username}.
                            Gestión financiera y control de pagos.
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
                                        <FiFileText className="avatar-title-icon" />
                                    </div>
                                </div>
                                <div className="flex-grow-1 ms-3">
                                    <h6 className="mb-0">Total Facturas</h6>
                                    <h4 className="mb-0">{stats.totalInvoices}</h4>
                                    <p className="text-muted mb-0">
                                        <span className="text-success">{stats.paidInvoices}</span> pagadas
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
                                        <FiCreditCard className="avatar-title-icon" />
                                    </div>
                                </div>
                                <div className="flex-grow-1 ms-3">
                                    <h6 className="mb-0">Total Pagos</h6>
                                    <h4 className="mb-0">{stats.totalPayments}</h4>
                                    <p className="text-muted mb-0">
                                        <span className="text-warning">{stats.pendingPayments}</span> pendientes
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
                                        <FiAlertTriangle className="avatar-title-icon" />
                                    </div>
                                </div>
                                <div className="flex-grow-1 ms-3">
                                    <h6 className="mb-0">Facturas Vencidas</h6>
                                    <h4 className="mb-0">{stats.overdueInvoices}</h4>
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
                                    <div className="avatar-title bg-info rounded">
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
                            <h5 className="card-title mb-0">Gestión Financiera</h5>
                        </div>
                        <div className="card-body">
                            <div className="row">
                                <div className="col-md-4">
                                    <a href="/invoices/list" className="btn btn-outline-primary w-100 mb-2">
                                        <FiFileText className="me-2" />
                                        Gestionar Facturas
                                    </a>
                                </div>
                                <div className="col-md-4">
                                    <a href="/payment/list" className="btn btn-outline-success w-100 mb-2">
                                        <FiCreditCard className="me-2" />
                                        Ver Pagos
                                    </a>
                                </div>
                                <div className="col-md-4">
                                    <a href="/reports/sales" className="btn btn-outline-info w-100 mb-2">
                                        <FiTrendingUp className="me-2" />
                                        Reportes Financieros
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Estado de cuentas por cobrar */}
            <div className="row">
                <div className="col-12">
                    <div className="card">
                        <div className="card-header">
                            <h5 className="card-title mb-0">Estado de Cuentas por Cobrar</h5>
                        </div>
                        <div className="card-body">
                            <div className="row">
                                <div className="col-md-4">
                                    <div className="text-center">
                                        <h6 className="text-success">Pagadas</h6>
                                        <h4 className="text-success">{stats.paidInvoices}</h4>
                                        <div className="progress mt-2">
                                            <div
                                                className="progress-bar bg-success"
                                                style={{ width: stats.totalInvoices > 0 ? (stats.paidInvoices / stats.totalInvoices) * 100 + '%' : '0%' }}
                                            ></div>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-md-4">
                                    <div className="text-center">
                                        <h6 className="text-warning">Pendientes</h6>
                                        <h4 className="text-warning">{stats.pendingPayments}</h4>
                                        <div className="progress mt-2">
                                            <div
                                                className="progress-bar bg-warning"
                                                style={{ width: stats.totalPayments > 0 ? (stats.pendingPayments / stats.totalPayments) * 100 + '%' : '0%' }}
                                            ></div>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-md-4">
                                    <div className="text-center">
                                        <h6 className="text-danger">Vencidas</h6>
                                        <h4 className="text-danger">{stats.overdueInvoices}</h4>
                                        <div className="progress mt-2">
                                            <div
                                                className="progress-bar bg-danger"
                                                style={{ width: stats.totalInvoices > 0 ? (stats.overdueInvoices / stats.totalInvoices) * 100 + '%' : '0%' }}
                                            ></div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Alertas financieras */}
            <div className="row">
                <div className="col-12">
                    <div className="card">
                        <div className="card-header">
                            <h5 className="card-title mb-0">Alertas Financieras</h5>
                        </div>
                        <div className="card-body">
                            {stats.overdueInvoices > 0 && (
                                <div className="alert alert-danger">
                                    <FiAlertTriangle className="me-2" />
                                    <strong>Urgente:</strong> {stats.overdueInvoices} facturas están vencidas y requieren atención inmediata
                                </div>
                            )}

                            {stats.pendingPayments > 0 && (
                                <div className="alert alert-warning">
                                    <FiCalendar className="me-2" />
                                    <strong>Atención:</strong> {stats.pendingPayments} pagos están pendientes de procesamiento
                                </div>
                            )}

                            <div className="alert alert-info">
                                <FiDollarSign className="me-2" />
                                <strong>Información:</strong> Sistema de contabilidad operativo y funcionando correctamente
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default ContabilidadDashboard
