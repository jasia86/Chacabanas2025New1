import React, { useEffect, useState, useRef } from 'react'
import { authFetch } from '@/utils/authFetch'
import Table from '@/components/shared/table/Table'

// Lightweight version tag for debugging
const VERSION = 'api-v2'

const OrdersTable = () => {
    const [tableData, setTableData] = useState([])
    const [pendingDelete, setPendingDelete] = useState(null) // { order, index, timeoutId }
    const undoTimeoutRef = useRef(null)

    useEffect(() => {
        const loadAndMap = async () => {
            const params = new URLSearchParams(window.location.search)
            const filter = params.get('filter') || 'all'

            const mapOrders = (orders) => {
                console.log('--- OrdersTable Debug ---', VERSION)
                console.log('[OrdersTable] source length:', Array.isArray(orders) ? orders.length : 'invalid')
                console.debug('[OrdersTable] raw ordenes:', orders)

                let mapped = (Array.isArray(orders) ? orders : []).map(o => {
                    const rawClientName = o.clientName || o.cliente_name || ''
                    const clientName = (rawClientName && !/^\d+$/.test(rawClientName) && !rawClientName.startsWith('#'))
                        ? rawClientName
                        : (o.cliente_name || 'Cliente Desconocido')
                    const search = `${o.orderCode || ''} ${clientName}`.toLowerCase()

                    const total = Number(o.total || 0)
                    const payments = Array.isArray(o.payments) ? o.payments : []
                    const paymentsSum = payments.reduce((sum, p) => sum + Number(p.amount || 0), 0)
                    const pendingBalance = Math.max(0, total - paymentsSum)

                    let progress = null
                    try {
                        const created = o.created_at ? new Date(o.created_at) : null
                        const delivery = o.deliveryDate ? new Date(o.deliveryDate) : null
                        if (delivery && created) {
                            const now = new Date()
                            const totalMs = delivery.getTime() - created.getTime()
                            const doneMs = now.getTime() - created.getTime()
                            progress = totalMs > 0 ? Math.round((doneMs / totalMs) * 100) : (now.getTime() >= delivery.getTime() ? 100 : 0)
                            if (progress < 0) progress = 0
                            if (progress > 100) progress = 100
                        }
                    } catch { progress = null }

                    return {
                        id: o.id,
                        orderCode: o.orderCode,
                        orderNumber: o.orderCode || String(o.id),
                        clientName,
                        clientRnc: o.clientRnc || '',
                        phone: o.phone || '',
                        date: o.created_at,
                        deliveryDate: o.deliveryDate || null,
                        progress,
                        status: o.status,
                        total,
                        paymentsSum,
                        pendingBalance,
                        isAbnormalBalance: false,
                        search
                    }
                })

                if (filter === 'overdue') {
                    const now = new Date()
                    mapped = mapped.filter(m => {
                        try {
                            const d = m.deliveryDate ? new Date(m.deliveryDate) : null
                            return d && d.getTime() < now.getTime() && (m.progress === null || Number(m.progress) < 100)
                        } catch { return false }
                    })
                } else if (filter === 'pending') {
                    mapped = mapped.filter(m => m.pendingBalance > 0)
                }

                setTableData(mapped)
                console.log('[OrdersTable] mapped table data length:', mapped.length)
            }

            // Prefer API, fallback to localStorage if fails
            try {
                const response = await authFetch('/api/get_ordenes.php')
                if (response.ok) {
                    const orders = await response.json()
                    console.log('[OrdersTable] loaded from API ✓')
                    mapOrders(orders)
                    return
                }
                console.warn('[OrdersTable] API not OK, status=', response.status)
            } catch (e) {
                console.warn('[OrdersTable] API fetch failed, falling back to localStorage', e)
            }

            try {
                const local = JSON.parse(localStorage.getItem('ordenes') || '[]')
                console.log('[OrdersTable] loaded from localStorage (fallback)')
                mapOrders(local)
            } catch {
                setTableData([])
            }
        }

        // initial load
        loadAndMap()

        // refresh on custom event or when window regains focus
        const onCustom = () => loadAndMap()
        const onFocus = () => loadAndMap()
        window.addEventListener('ordenes:updated', onCustom)
        window.addEventListener('focus', onFocus)
        return () => {
            window.removeEventListener('ordenes:updated', onCustom)
            window.removeEventListener('focus', onFocus)
        }
    }, [])

    // removed extra focus handler (handled above) to avoid double loads

    const removeOrderNow = async (orderId) => {
        try {
            const response = await authFetch('/api/delete_orden.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ id: orderId }),
            });

            const result = await response.json();

            if (response.ok && result.success) {
                // Reload the table data from API
                const loadResponse = await authFetch('/api/get_ordenes.php');
                if (loadResponse.ok) {
                    const orders = await loadResponse.json();
                    console.log('--- OrdersTable Debug ---')
                    console.log('[OrdersTable] loaded orders from API (length):', Array.isArray(orders) ? orders.length : 'invalid')
                    console.debug('[OrdersTable] raw ordenes:', orders)

                    let mapped = orders.map(o => {
                        const rawClientName = o.clientName || o.cliente_name || ''
                        // If clientName looks like an ID (number or starts with #), use the joined name or default
                        const clientName = (rawClientName && !/^\d+$/.test(rawClientName) && !rawClientName.startsWith('#')) 
                            ? rawClientName 
                            : (o.cliente_name || 'Cliente Desconocido')
                        const search = `${o.orderCode || ''} ${clientName}`.toLowerCase()

                        // Calcular total y saldo pendiente para cada orden
                        const total = Number(o.total || 0);
                        const payments = Array.isArray(o.payments) ? o.payments : [];
                        const paymentsSum = payments.reduce((sum, p) => sum + Number(p.amount || 0), 0);
                        const pendingBalance = Math.max(0, total - paymentsSum);

                        // compute progress from creation date -> deliveryDate (if available)
                        let progress = null
                        try {
                            const created = o.created_at ? new Date(o.created_at) : null
                            const delivery = o.deliveryDate ? new Date(o.deliveryDate) : null
                            if (delivery && created) {
                                const now = new Date()
                                const totalMs = delivery.getTime() - created.getTime()
                                const doneMs = now.getTime() - created.getTime()
                                if (totalMs > 0) {
                                    progress = Math.round((doneMs / totalMs) * 100)
                                } else {
                                    progress = now.getTime() >= delivery.getTime() ? 100 : 0
                                }
                                if (progress < 0) progress = 0
                                if (progress > 100) progress = 100
                            }
                        } catch (e) { progress = null }

                        return {
                            id: o.id,
                            orderCode: o.orderCode,
                            orderNumber: o.orderCode || String(o.id),
                            clientName,
                            date: o.created_at,
                            deliveryDate: o.deliveryDate || null,
                            progress,
                            status: o.status,
                            total,
                            paymentsSum,
                            pendingBalance,
                            isAbnormalBalance: false,
                            search
                        }
                    })

                    setTableData(mapped)
                    console.log('[OrdersTable] mapped table data length:', mapped.length)
                }
                return true;
            } else {
                console.error('Error deleting order:', result.error);
                return false;
            }
        } catch (e) {
            console.error('Error deleting order:', e);
            return false;
        }
    }

    const handleDelete = (order) => {
        if (pendingDelete) {
            clearTimeout(pendingDelete.timeoutId)
        }

        const timeoutId = setTimeout(() => {
            removeOrderNow(order.id)
            setPendingDelete(null)
        }, 5000)

        setPendingDelete({ order, timeoutId })
    }

    const handleUndo = () => {
        if (pendingDelete) {
            clearTimeout(pendingDelete.timeoutId)
            setPendingDelete(null)
        }
    }

    const columns = [
        // hidden search column to allow globalFilter to match orderCode/clientName/clientRnc
        {
            accessorKey: 'search',
            header: () => null,
            cell: () => null,
            meta: { className: 'd-none', headerClassName: 'd-none' }
        },
        {
            accessorKey: 'id',
            header: () => '',
            cell: ({ row }) => <input type='checkbox' className='custom-table-checkbox' />,
            meta: { headerClassName: 'width-30' }
        },
        {
            accessorKey: 'orderCode',
            header: () => 'Código',
            cell: info => <a href='#' className='text-truncate-1-line'>{info.getValue()}</a>
        },
        {
            accessorKey: 'clientName',
            header: () => 'Cliente',
            cell: info => <span>{info.getValue()}</span>
        },
        {
            accessorKey: 'clientRnc',
            header: () => 'RNC',
            cell: info => <span>{info.getValue()}</span>,
            meta: { className: 'd-none', headerClassName: 'd-none' }
        },
        {
            accessorKey: 'phone',
            header: () => 'Teléfono',
            cell: info => <span>{info.getValue()}</span>,
            meta: { className: 'd-none', headerClassName: 'd-none' }
        },
        {
            accessorKey: 'date',
            header: () => 'Fecha',
            cell: info => {
                const dateValue = info.getValue();
                if (!dateValue) return <span className="text-muted">—</span>;

                try {
                    const date = new Date(dateValue);
                    return <span>{date.toLocaleDateString('es-ES', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric'
                    })}</span>;
                } catch (e) {
                    return <span className="text-muted">—</span>;
                }
            }
        },
        {
            accessorKey: 'progress',
            header: () => 'Progreso',
            cell: info => {
                const val = info.getValue()
                if (val === null || val === undefined) return <small className='text-muted'>—</small>
                const pct = Math.max(0, Math.min(100, Number(val)))
                return (
                    <div style={{ minWidth: 120 }}>
                        <div className='progress' style={{ height: 10, backgroundColor: '#e9ecef' }}>
                            <div className='progress-bar' role='progressbar' style={{ width: `${pct}%`, backgroundColor: pct >= 100 ? '#28a745' : '#0d6efd' }} aria-valuenow={pct} aria-valuemin='0' aria-valuemax='100'></div>
                        </div>
                        <small className='text-muted'>{pct}%</small>
                    </div>
                )
            }
        },
        {
            accessorKey: 'status',
            header: () => 'Estado'
        },
        {
            accessorKey: 'total',
            header: () => 'Total',
            cell: info => {
                const val = info.getValue();
                return <span className="fw-bold">${Number(val).toLocaleString('es-DO', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
            }
        },
        {
            accessorKey: 'pendingBalance',
            header: () => 'Pendiente',
            cell: info => {
                const val = info.getValue();
                const isAbnormal = info.row.original.isAbnormalBalance;
                return (
                    <span className={`fw-bold ${isAbnormal ? 'text-danger' : val > 0 ? 'text-warning' : 'text-success'}`}>
                        ${Number(val).toLocaleString('es-DO', {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                        {isAbnormal && <i className="fas fa-exclamation-triangle ms-1 text-danger" title="Pendiente anormalmente alto"></i>}
                    </span>
                )
            }
        },
        {
            accessorKey: 'actions',
            header: () => 'Acciones',
            cell: info => {
                const oc = info.row.original.orderCode
                const on = info.row.original.orderNumber || oc
                return (
                    <div className='d-flex gap-2'>
                        {
                            // prefer passing orderCode when available so the invoice create page can resolve the order reliably
                        }
                        <a className='btn btn-sm btn-primary' href={`/invoices/create?${oc ? `orderCode=${encodeURIComponent(oc)}` : `orderNumber=${encodeURIComponent(on)}`}`}>Crear Factura</a>
                        <a className='btn btn-sm btn-light' href={`/orders/view?orderCode=${encodeURIComponent(oc)}`}>Ver</a>
                        <button className='btn btn-sm btn-danger' onClick={() => handleDelete(info.row.original)}>Eliminar</button>
                    </div>
                )
            }
        }
    ]

    return (
        <div>
            <Table data={tableData} columns={columns} />
        </div>
    )
}

export default OrdersTable
