import React from 'react'
import PageHeader from '@/components/shared/pageHeader/PageHeader'
import OrdersListHeader from '@/components/ordersList/OrdersListHeader'
import OrdersTable from '@/components/ordersList/OrdersTable'
import '@/styles/modern-orders.css'
// OrdersDebugInfo removed for safety in production builds. Use dev tools to inspect localStorage.

const OrdersList = () => {
    return (
        <div className="modern-orders-page">
            <PageHeader>
                <OrdersListHeader />
            </PageHeader>
            <div className='main-content'>
                <div className='row'>
                    <div className='col-12'>
                        <div className="modern-orders-card">
                            <div className="modern-orders-header">
                                <div className="modern-orders-header-content">
                                    <h1 className="modern-orders-title">📋 Gestión de Órdenes</h1>
                                    <p className="modern-orders-subtitle">Administra todas tus órdenes de manera eficiente y moderna</p>
                                </div>
                            </div>
                            <div className="card-body p-0">
                                <OrdersTable />
                            </div>
                        </div>
                    </div>
                </div>
                <div className='row mt-4'>
                    <div className='col-12'>
                        <div className="modern-orders-card">
                            <div className="card-body">
                                <small className='text-muted'>
                                    💡 <strong>Tip:</strong> Si no ves la orden que creaste, abre el botón "Debug Órdenes"
                                    (arriba a la derecha) para inspeccionar el objeto 'ordenes' en localStorage y refrescarla.
                                </small>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default OrdersList
