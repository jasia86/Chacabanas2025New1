import React, { useState, useEffect } from 'react'
import Table from '@/components/shared/table/Table'
import InvoiceSearch from '@/components/payment/InvoiceSearch'

const InvoicesList = () => {
    const [facturas, setFacturas] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchFacturas = async () => {
            try {
                const response = await fetch('/api/get_facturas.php')
                if (response.ok) {
                    const data = await response.json()
                    setFacturas(data)
                } else {
                    console.error('Error fetching facturas')
                }
            } catch (e) {
                console.error('Error loading facturas:', e)
            } finally {
                setLoading(false)
            }
        }
        fetchFacturas()
    }, [])

    const data = facturas.map(f => {
        const paid = Number(f.paid_amount || 0)
        const total = Number(f.total || 0)
        const pending = Number(f.pending_amount !== undefined ? f.pending_amount : Math.max(0, total - paid))
        return {
            id: f.id,
            invoiceNumber: f.numero_factura,
            cliente: f.cliente_name || '',
            rnc: f.rnc || '',
            total: total,
            paidAmount: paid,
            pendingAmount: pending,
            date: f.fecha_emision || '',
            status: f.status || (pending <= 0 ? 'Pagada' : 'Pendiente'),
            search: `${f.numero_factura} ${f.cliente_name || ''} ${f.rnc || ''}`.toLowerCase()
        }
    })

    if (loading) {
        return <div>Cargando facturas...</div>
    }

    const columns = [
        { accessorKey: 'search', header: () => null, cell: () => null, meta: { className: 'd-none', headerClassName: 'd-none' } },
        { accessorKey: 'id', header: () => '', cell: () => <input type='checkbox' className='custom-table-checkbox' /> },
        { accessorKey: 'invoiceNumber', header: () => 'Factura' },
        { accessorKey: 'cliente', header: () => 'Cliente' },
        { accessorKey: 'rnc', header: () => 'RNC' },
    { accessorKey: 'total', header: () => 'Total', cell: ({ row }) => `$${Number(row.original.total).toFixed(2)}` },
    { accessorKey: 'paidAmount', header: () => 'Pagado', cell: ({ row }) => <span className='text-success fw-bold'>$ {Number(row.original.paidAmount).toFixed(2)}</span> },
    { accessorKey: 'pendingAmount', header: () => 'Pendiente', cell: ({ row }) => <span className={Number(row.original.pendingAmount) > 0 ? 'text-warning fw-bold' : 'text-success fw-bold'}>$ {Number(row.original.pendingAmount).toFixed(2)}</span> },
        { accessorKey: 'date', header: () => 'Fecha' },
        { accessorKey: 'status', header: () => 'Estado' }
    ]

    return (
        <div className='row'>
            <div className='col-12 mb-3'>
                <InvoiceSearch />
            </div>
            <Table data={data} columns={columns} />
        </div>
    )
}

export default InvoicesList
