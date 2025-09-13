import React, { useMemo } from 'react'
import PageHeader from '@/components/shared/pageHeader/PageHeader'
import { Link } from 'react-router-dom'
import { formatDate } from '@/utils/formatDate'

const monthName = (m) => ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"][m]

const OrdersMonth = () => {
    const orders = JSON.parse(localStorage.getItem('ordenes') || '[]')

    const grouped = useMemo(() => {
        // group orders by year-month key
        const map = {}
        orders.forEach(o => {
            // infer a date from orderDate, issueDate, or createdAt; fall back to now
            const d = new Date(o.orderDate || o.issueDate || o.createdAt || Date.now())
            const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`
            if (!map[key]) map[key] = { date: d, orders: [] }
            map[key].orders.push(o)
        })
        // convert to sorted array (newest first)
        return Object.keys(map).sort((a,b) => b.localeCompare(a)).map(k => ({ key: k, date: map[k].date, orders: map[k].orders }))
    }, [orders])

    return (
        <>
            <PageHeader>
                <div className="d-flex align-items-center justify-content-between w-100">
                    <div>
                        <h2 className="mb-0">Órdenes por mes</h2>
                        <small className="text-muted">Resumen mensual de órdenes guardadas en localStorage</small>
                    </div>
                    <div>
                        <Link to="/orders/create" className="btn btn-primary">Nueva orden</Link>
                    </div>
                </div>
            </PageHeader>

            <div className="main-content">
                {grouped.length === 0 && (
                    <div className="row">
                        <div className="col-12">
                            <div className="card">
                                <div className="card-body">
                                    No se encontraron órdenes. Crea una nueva orden para comenzar.
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {grouped.map(g => {
                    const total = g.orders.reduce((acc,o) => acc + (Number(o.total || o.amount || 0) ), 0)
                    return (
                        <div className="row mb-4" key={g.key}>
                            <div className="col-12">
                                <div className="card">
                                    <div className="card-header d-flex align-items-center justify-content-between">
                                        <div>
                                            <h3 className="fs-16 mb-0">{monthName(new Date(g.date).getMonth())} {new Date(g.date).getFullYear()}</h3>
                                            <small className="text-muted">{g.orders.length} órdenes • Total: ${total.toFixed(2)}</small>
                                        </div>
                                        <div>
                                            <Link to={`/orders/list?month=${g.key}`} className="btn btn-sm btn-outline-primary">Ver lista</Link>
                                        </div>
                                    </div>
                                    <div className="card-body p-0">
                                        <div className="table-responsive">
                                            <table className="table mb-0">
                                                <thead>
                                                    <tr>
                                                        <th>Orden #</th>
                                                        <th>Cliente</th>
                                                        <th>Fecha</th>
                                                        <th>Items</th>
                                                        <th className="text-end">Total</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {g.orders.slice(0,10).map((o, idx) => (
                                                        <tr key={idx}>
                                                            <td><Link to={`/orders/view?id=${encodeURIComponent(o.id || o.orderNumber || o.orderCode || '')}`}>{o.orderNumber || o.orderCode || (o.id || '—')}</Link></td>
                                                            <td>{o.clientName || o.client || (o.clientId ? `ID:${o.clientId}` : '—')}</td>
                                                            <td>{formatDate(o.orderDate || o.issueDate || o.createdAt || Date.now())}</td>
                                                            <td>{(o.items && o.items.length) || (o.totalItems) || '—'}</td>
                                                            <td className="text-end">${Number(o.total || o.amount || 0).toFixed(2)}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )
                })}
            </div>
        </>
    )
}

export default OrdersMonth
