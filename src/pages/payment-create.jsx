import React, { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import PageHeader from '@/components/shared/pageHeader/PageHeader'
import InvoiceCreate from '@/components/payment/InvoiceCreate'
import { findOrder } from '@/utils/orders'

const useQuery = () => new URLSearchParams(useLocation().search)

const genInvoiceNumber = () => {
    try {
        const facturas = JSON.parse(localStorage.getItem('facturas') || '[]')
        const last = facturas[facturas.length - 1]
        if (!last || !last.invoiceNumber) return 'INV-00001'
        const m = last.invoiceNumber.match(/(\d+)$/)
        const next = m ? String(parseInt(m[0], 10) + 1).padStart(m[0].length, '0') : String(facturas.length + 1).padStart(5, '0')
        return `INV-${next}`
    } catch (e) {
        return 'INV-00001'
    }
}

const PaymentCreate = () => {
    const query = useQuery()
    const [initialData, setInitialData] = React.useState({})

    useEffect(() => {
        const orderCode = query.get('orderCode')
        const invoiceNumber = genInvoiceNumber()
        if (!orderCode) {
            setInitialData({ invoiceNumber })
            return
        }

        const orders = JSON.parse(localStorage.getItem('ordenes') || '[]')
        const ord = findOrder(orders, { orderCode })
        if (!ord) {
            setInitialData({ invoiceNumber })
            return
        }

        let items = []
        if (Array.isArray(ord.products) && ord.products.length) {
            items = ord.products.map((p, idx) => ({ id: idx + 1, product: p.productType || p.product || 'Item', description: p.description || '', qty: p.qty || 1, price: p.unitPrice || 0 }))
        } else {
            const measurements = ord.measurements || {}
            items = Object.keys(measurements).map((k, idx) => ({ id: idx + 1, product: k, qty: 1, price: 0 }))
        }

        let clientEmail = ''
        let clientAddress = ''
        try {
            const clients = JSON.parse(localStorage.getItem('clientes') || '[]')
            const client = clients.find(c => String(c.id) === String(ord.clientId))
            if (client) {
                clientEmail = client.email || client.correo || ''
                clientAddress = client.address || client.direccion || client.addressLine || ''
            }
        } catch (e) { }

        setInitialData({
            invoiceNumber,
            orderId: ord.id,
            orderCode: ord.orderCode,
            clientId: ord.clientId || null,
            clientName: ord.clientName || '',
            clientPhone: ord.phone || '',
            clientRnc: ord.clientRnc || '',
            clientEmail,
            clientAddress,
            product: `Orden ${ord.orderCode}`,
            items
        })
    }, [])

    return (
        <>
            <PageHeader>
                {/* <PaymentHeader /> */}
            </PageHeader>
            <div className='main-content'>
                <div className='row'>
                    <InvoiceCreate initialData={initialData} />
                </div>
            </div>
        </>
    )
}

export default PaymentCreate