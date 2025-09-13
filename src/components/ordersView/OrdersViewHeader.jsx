import React from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

const OrdersViewHeader = () => {
    const location = useLocation()
    const navigate = useNavigate()

    const query = new URLSearchParams(location.search)
    const orderCode = query.get('orderCode') || query.get('id') || ''
    const orderNumber = query.get('orderNumber') || query.get('orderNo') || orderCode

    const handleCreateInvoice = () => {
        if (!orderCode && !orderNumber) {
            // if no order in query, navigate to invoices create blank
            navigate('/invoices/create')
            return
        }
        // prefer orderCode when possible
        const q = orderCode ? `?orderCode=${encodeURIComponent(orderCode)}` : `?orderNumber=${encodeURIComponent(orderNumber)}`
        navigate(`/invoices/create${q}`)
    }

    const handlePrintMeasurements = () => {
        if (!orderCode && !orderNumber) {
            // if no order in query, navigate to orders list
            navigate('/orders/list')
            return
        }
        // prefer orderCode when possible
        const q = orderCode ? `?orderCode=${encodeURIComponent(orderCode)}` : `?orderNumber=${encodeURIComponent(orderNumber)}`
        navigate(`/orders/print-measurements${q}`)
    }

    return (
        <div className="d-flex align-items-center gap-2 page-header-right-items-wrapper">
            <button className="btn btn-outline-primary" onClick={handlePrintMeasurements}>
                <i className="fas fa-print me-1"></i>
                Imprimir Medidas
            </button>
            <button className="btn btn-primary" onClick={handleCreateInvoice}>Crear Factura</button>
        </div>
    )
}

export default OrdersViewHeader
