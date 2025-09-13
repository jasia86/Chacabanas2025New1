import React, { useEffect, useState, useRef } from 'react'
import Table from '@/components/shared/table/Table'
import ordersService from '@/utils/ordersService'

const OrdersTable = () => {
    const [tableData, setTableData] = useState([])
    const [pendingDelete, setPendingDelete] = useState(null) // { order, index, timeoutId }
    const undoTimeoutRef = useRef(null)

    useEffect(() => {
        try {
            const params = new URLSearchParams(window.location.search)
            const filter = params.get('filter') || 'all'
            const orders = JSON.parse(localStorage.getItem('ordenes') || '[]')
            let mapped = orders.map(o => {
                const clientName = o.clientName || (o.client && (o.client.name || o.client.fullName)) || ''
                const clientRnc = o.clientRnc || (o.client && o.client.rnc) || ''
                const phone = o.phone || (o.client && o.client.phone) || ''
                const search = `${o.orderCode || ''} ${clientName} ${clientRnc} ${phone}`.toLowerCase()

                // Calcular total y saldo pendiente para cada orden
                const total = Number(o.total || 0);
                const payments = Array.isArray(o.payments) ? o.payments : [];
                const paymentsSum = payments.reduce((sum, p) => sum + Number(p.amount || p.amountPaid || p.paidAmount || p.monto || 0), 0);
                const pendingBalance = Math.max(0, total - paymentsSum);
                
                // Verificar si el pendiente es anormalmente alto (más de 5 veces los pagos)
                const isAbnormalBalance = payments.length > 0 && pendingBalance > 0 && pendingBalance > paymentsSum * 5;

                // compute progress from creation date -> deliveryDate (if available)
                let progress = null
                try {
                    const created = o.date ? new Date(o.date) : (o.createdAt ? new Date(o.createdAt) : null)
                    const delivery = o.deliveryDate ? new Date(o.deliveryDate) : null
                    if (delivery && created) {
                        const now = new Date()
                        const totalMs = delivery.getTime() - created.getTime()
                        const doneMs = now.getTime() - created.getTime()
                        if (totalMs > 0) {
                            progress = Math.round((doneMs / totalMs) * 100)
                        } else {
                            // if delivery <= created, consider it complete when now >= delivery
                            progress = now.getTime() >= delivery.getTime() ? 100 : 0
                        }
                        if (progress < 0) progress = 0
                        if (progress > 100) progress = 100
                    }
                } catch (e) { progress = null }

                return {
                    id: o.id,
                    orderCode: o.orderCode,
                    // expose both orderNumber and orderCode so other components can reference either
                    orderNumber: o.orderNumber || o.orderCode || (o.id ? String(o.id) : ''),
                    clientName,
                    clientRnc,
                    phone,
                    date: o.date,
                    deliveryDate: o.deliveryDate || null,
                    progress,
                    status: o.status,
                    total,
                    paymentsSum,
                    pendingBalance,
                    isAbnormalBalance,
                    search
                }
            })

            // apply filter
            if (filter === 'overdue') {
                const now = new Date()
                mapped = mapped.filter(m => {
                    try {
                        const d = m.deliveryDate ? new Date(m.deliveryDate) : null
                        return d && d.getTime() < now.getTime() && (m.progress === null || Number(m.progress) < 100)
                    } catch (e) { return false }
                })
            }

            setTableData(mapped)
        } catch (e) { }
    }, [])

    const removeOrderNow = (orderId) => {
        try {
            const orders = JSON.parse(localStorage.getItem('ordenes') || '[]')
            const idx = orders.findIndex(o => String(o.id) === String(orderId) || String(o.orderCode) === String(orderId) || String(o.orderNumber) === String(orderId))
            if (idx === -1) return false
            const [removed] = orders.splice(idx, 1)
            try { ordersService.saveOrders(orders) } catch (e) { try { const helper = require('@/utils/ordersStorageHelper').default || require('@/utils/ordersStorageHelper'); helper.safeSaveOrders(orders) } catch(err){ localStorage.setItem('ordenes', JSON.stringify(orders)) } }
            // update UI
            setTableData(orders.map(o => {
                const clientName = o.clientName || (o.client && (o.client.name || o.client.fullName)) || ''
                const clientRnc = o.clientRnc || (o.client && o.client.rnc) || ''
                const phone = o.phone || (o.client && o.client.phone) || ''
                const search = `${o.orderCode || ''} ${clientName} ${clientRnc} ${phone}`.toLowerCase()

                // Calcular total y saldo pendiente
                const total = Number(o.total || 0);
                const payments = Array.isArray(o.payments) ? o.payments : [];
                const paymentsSum = payments.reduce((sum, p) => sum + Number(p.amount || p.amountPaid || p.paidAmount || p.monto || 0), 0);
                const pendingBalance = Math.max(0, total - paymentsSum);
                const isAbnormalBalance = payments.length > 0 && pendingBalance > 0 && pendingBalance > paymentsSum * 5;

                return {
                    id: o.id,
                    orderCode: o.orderCode,
                    orderNumber: o.orderNumber || o.orderCode || (o.id ? String(o.id) : ''),
                    clientName,
                    clientRnc,
                    phone,
                    date: o.date,
                    status: o.status,
                    total,
                    paymentsSum,
                    pendingBalance,
                    isAbnormalBalance,
                    search
                }
            }))
            return removed
        } catch (e) { return false }
    }

    const handleDelete = (row) => {
        // quick confirm
        if (!window.confirm('¿Eliminar esta orden? Puedes deshacer en unos segundos.')) return
        // remove from storage immediately and keep a copy for undo
        const orderIdentifier = row.orderNumber || row.orderCode || row.id
        const removed = removeOrderNow(orderIdentifier)
        if (!removed) return
        // set pending delete state
        const timeoutId = setTimeout(() => {
            setPendingDelete(null)
            undoTimeoutRef.current = null
        }, 8000)
        undoTimeoutRef.current = timeoutId
        setPendingDelete({ order: removed, index: null, timeoutId })
    }

    const undoDelete = () => {
        if (!pendingDelete) return
        try {
            clearTimeout(pendingDelete.timeoutId)
            const orders = JSON.parse(localStorage.getItem('ordenes') || '[]')
            // prepend the restored order
            orders.unshift(pendingDelete.order)
            try { ordersService.saveOrders(orders) } catch (e) { try { const helper = require('@/utils/ordersStorageHelper').default || require('@/utils/ordersStorageHelper'); helper.safeSaveOrders(orders) } catch(err){ localStorage.setItem('ordenes', JSON.stringify(orders)) } }
            // update UI
            setTableData(orders.map(o => {
                const clientName = o.clientName || (o.client && (o.client.name || o.client.fullName)) || ''
                const clientRnc = o.clientRnc || (o.client && o.client.rnc) || ''
                const phone = o.phone || (o.client && o.client.phone) || ''
                const search = `${o.orderCode || ''} ${clientName} ${clientRnc} ${phone}`.toLowerCase()

                // Calcular total y saldo pendiente
                const total = Number(o.total || 0);
                const payments = Array.isArray(o.payments) ? o.payments : [];
                const paymentsSum = payments.reduce((sum, p) => sum + Number(p.amount || p.amountPaid || p.paidAmount || p.monto || 0), 0);
                const pendingBalance = Math.max(0, total - paymentsSum);
                const isAbnormalBalance = payments.length > 0 && pendingBalance > 0 && pendingBalance > paymentsSum * 5;

                return {
                    id: o.id,
                    orderCode: o.orderCode,
                    orderNumber: o.orderNumber || o.orderCode || (o.id ? String(o.id) : ''),
                    clientName,
                    clientRnc,
                    phone,
                    date: o.date,
                    status: o.status,
                    total,
                    paymentsSum,
                    pendingBalance,
                    isAbnormalBalance,
                    search
                }
            }))
        } catch (e) { }
        setPendingDelete(null)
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
            cell: info => <span>{info.getValue()}</span>
        },
        {
            accessorKey: 'phone',
            header: () => 'Teléfono',
            cell: info => <span>{info.getValue()}</span>
        },
        {
            accessorKey: 'date',
            header: () => 'Fecha'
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
            {
                pendingDelete ? (
                    <div className='position-fixed bottom-0 start-50 translate-middle-x mb-4'>
                        <div className='alert alert-warning d-flex align-items-center gap-3'>
                            <div>Orden eliminada.</div>
                            <button className='btn btn-sm btn-link' onClick={undoDelete}>Deshacer</button>
                        </div>
                    </div>
                ) : null
            }
        </div>
    )
}

export default OrdersTable
