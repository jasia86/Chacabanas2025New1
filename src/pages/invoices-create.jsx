import React, { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import InvoiceCreate from '@/components/payment/InvoiceCreate'
import { findOrder } from '@/utils/orders'

// Helper to parse query params
const useQuery = () => {
    return new URLSearchParams(useLocation().search)
}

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

const InvoicesCreatePage = () => {
    const query = useQuery()
    const navigate = useNavigate()
    const [initialData, setInitialData] = React.useState({})

    useEffect(() => {
        const loadOrderData = async () => {
            const orderCode = query.get('orderCode')
            const orderNumber = query.get('orderNumber') || query.get('orderNo')
            const clientParam = query.get('client') || query.get('clientName') || query.get('cliente')
            const invoiceNumber = genInvoiceNumber()

            // 1) If an orderCode is provided, prefer that (existing behavior)
            if (orderCode) {
                // First try to load from API, then fallback to localStorage
                const loadOrderFromAPI = async (orderCode) => {
                    try {
                        const response = await fetch(`/api/get_orden.php?id=${encodeURIComponent(orderCode)}`);
                        if (response.ok) {
                            const orderData = await response.json();
                            if (orderData && !orderData.error) {
                                console.log('Orden cargada desde API:', orderData);
                                return orderData;
                            }
                        }
                    } catch (e) {
                        console.warn('Error cargando orden desde API:', e);
                    }
                    return null;
                };

                // Try API first
                let ord = await loadOrderFromAPI(orderCode);

                // Fallback to localStorage if API fails
                if (!ord) {
                    const orders = JSON.parse(localStorage.getItem('ordenes') || '[]');
                    ord = findOrder(orders, { orderCode });
                    console.log('Orden cargada desde localStorage:', ord);
                }

                if (!ord) {
                    setInitialData({ invoiceNumber });
                    return;
                }

                // Prefer explicit products on the order (productType, qty, unitPrice)
                let items = []
                if (Array.isArray(ord.products) && ord.products.length) {
                    // Mapear productos de la orden a items de factura
                    items = ord.products.map((p, idx) => ({
                        id: idx + 1,
                        product: p.product || p.productType || p.description || 'Producto',
                        qty: Number(p.qty) || Number(p.quantity) || 1,
                        price: Number(p.unitPrice) || Number(p.price) || 0,
                        description: p.description || p.productType || ''
                    }))
                } else {
                    const measurements = ord.measurements || {}
                    items = Object.keys(measurements).map((k, idx) => ({ id: idx + 1, product: k, qty: 1, price: 0, description: '' }))
                }

                // try to find client details from clientes by id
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
                return
            }

            // 2) If an orderNumber param was provided (alternate name), try to resolve an order
            if (orderNumber) {
                // Try API first for orderNumber too
                let ord = await loadOrderFromAPI(orderNumber);

                // Fallback to localStorage if API fails
                if (!ord) {
                    const orders = JSON.parse(localStorage.getItem('ordenes') || '[]');
                    ord = findOrder(orders, { orderNumber });
                    console.log('Orden cargada desde localStorage (orderNumber):', ord);
                }

                if (ord) {
                    const items = Array.isArray(ord.products) && ord.products.length
                        ? ord.products.map((p, idx) => ({
                            id: idx + 1,
                            product: p.product || p.productType || p.description || 'Producto',
                            qty: Number(p.qty) || Number(p.quantity) || 1,
                            price: Number(p.unitPrice) || Number(p.price) || 0,
                            description: p.description || p.productType || ''
                          }))
                        : Object.keys(ord.measurements || {}).map((k, idx) => ({ id: idx + 1, product: k, qty: 1, price: 0, description: '' }))

                    setInitialData({
                        invoiceNumber,
                        orderId: ord.id,
                        orderCode: ord.orderCode || ord.orderNumber,
                        orderNumber: ord.orderNumber || ord.orderCode || String(ord.id || ''),
                        clientId: ord.clientId || null,
                        clientName: ord.clientName || ord.client || '',
                        clientPhone: ord.phone || ord.clientPhone || '',
                        clientRnc: ord.clientRnc || ord.rnc || '',
                        clientEmail: ord.email || ord.clientEmail || '',
                        clientAddress: ord.address || ord.clientAddress || ord.direccion || '',
                        items,
                        product: `Orden ${ord.orderCode || ord.orderNumber || ord.id}`
                    })
                    return
                }
            }            // 3) If a client name (or partial) is provided, try to find a matching cliente and prefill
            if (clientParam) {
                try {
                    const clients = JSON.parse(localStorage.getItem('clientes') || '[]')
                    const client = clients.find(c => (c.name || c.clientName || c.nombre || '').toLowerCase().includes(clientParam.toLowerCase()))
                    if (client) {
                        setInitialData({
                            invoiceNumber,
                            clientId: client.id || null,
                            clientName: client.name || client.clientName || client.nombre || '',
                            clientEmail: client.email || client.correo || '',
                            clientPhone: client.phone || client.telefono || '',
                            clientAddress: client.address || client.direccion || client.addressLine || ''
                        })
                        return
                    }
                } catch (e) { }
            }

            // Default: only fill invoice number
            setInitialData({ invoiceNumber })
        };

        loadOrderData();
    }, [])

    return (
        <div className='row'>
            <InvoiceCreate initialData={initialData} />
        </div>
    )
}

export default InvoicesCreatePage
