import React, { useEffect, useState } from 'react'
import { FiBarChart, FiFilter, FiPaperclip, FiPlus } from 'react-icons/fi'
import Dropdown from '@/components/shared/Dropdown'
import { fileType, filterAction } from '../proposal/ProposalHeadr'
import { Link } from 'react-router-dom'
import PaymentStatistics from '../widgetsStatistics/PaymentStatistics';
import { formatDate } from '@/utils/formatDate'
import { formatCurrency } from '@/utils/format'

const PaymentHeader = () => {
    const [payments, setPayments] = useState([])
    const [filter, setFilter] = useState({ month: '', year: '' })

    useEffect(() => {
        try {
            const orders = JSON.parse(localStorage.getItem('ordenes') || '[]')
            const collected = []
            orders.forEach(ord => {
                ;(ord.payments || []).forEach(p => collected.push({ ...p, order: ord }))
            })
            setPayments(collected)
        } catch (e) { setPayments([]) }

        // initialize filter from localStorage
        try {
            const saved = JSON.parse(localStorage.getItem('paymentsFilter') || '{}')
            if (saved && (saved.month !== undefined || saved.year !== undefined)) setFilter({ month: saved.month ?? '', year: saved.year ?? '' })
        } catch (e) {}
    }, [])

    const handleExportCSV = (e) => {
        e && e.preventDefault && e.preventDefault()
        try {
            const savedFilter = JSON.parse(localStorage.getItem('paymentsFilter') || '{}')
            const filterFunc = (p) => {
                if (!savedFilter || (!savedFilter.month && !savedFilter.year)) return true
                const raw = p.date || p.createdAt || p.fecha || ''
                const d = new Date(raw)
                if (isNaN(d.getTime())) return true
                if (savedFilter.month !== '' && String(d.getMonth()) !== String(savedFilter.month)) return false
                if (savedFilter.year !== '' && String(d.getFullYear()) !== String(savedFilter.year)) return false
                return true
            }
            const filteredPayments = (payments || []).filter(filterFunc)
            if (!filteredPayments || !filteredPayments.length) return alert('No hay pagos para exportar')
            const rows = filteredPayments.map(p => ({
                id: p.id || '',
                orderId: (p.order && (p.order.orderNumber || p.order.orderCode)) || '',
                amount: formatCurrency(Number(p.amount || p.amountPaid || 0), (p.order && p.order.currency) || 'USD'),
                date: p.date ? formatDate(p.date) : '',
                method: p.method || p.paymentMethod || '',
                note: p.note || ''
            }))
            const header = Object.keys(rows[0])
            const csv = [header.join(','), ...rows.map(r => header.map(h => `"${String(r[h] || '').replace(/"/g, '""')}"`).join(','))].join('\n')
            const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
            const url = URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = url
            a.download = `pagos_${new Date().toISOString().slice(0,10)}.csv`
            document.body.appendChild(a)
            a.click()
            a.remove()
            URL.revokeObjectURL(url)
        } catch (err) {
            console.error(err)
            alert('Error exportando CSV')
        }
    }

    return (
        <>
            <div className="d-flex align-items-center gap-2 page-header-right-items-wrapper">
                <a href="#" className="btn btn-icon btn-light-brand" data-bs-toggle="collapse" data-bs-target="#collapseOne">
                    <FiBarChart size={16} />
                </a>
                <Dropdown
                    dropdownItems={filterAction}
                    triggerPosition={"0, 12"}
                    triggerIcon={<FiFilter size={16} strokeWidth={1.6} />}
                    triggerClass='btn btn-icon btn-light-brand'
                    isAvatar={false}
                />
                <Dropdown
                    dropdownItems={fileType}
                    triggerPosition={"0, 12"}
                    triggerIcon={<FiPaperclip size={16} strokeWidth={1.6} />}
                    triggerClass='btn btn-icon btn-light-brand'
                    iconStrokeWidth={0}
                    isAvatar={false}
                />
                <button onClick={handleExportCSV} className="btn btn-outline-secondary me-2">
                    Exportar CSV
                </button>
                <Link to="/payment/create" className="btn btn-primary">
                    <FiPlus size={16} className='me-2' />
                    <span>Crear Pago</span>
                </Link>
            </div>
            <div id="collapseOne" className="accordion-collapse collapse page-header-collapse payment-header-accordion show">
                <div className="accordion-body pb-2">
                    <div className="row mb-2">
                        <div className="col-auto">
                            <select className="form-select form-select-sm" value={filter.month} onChange={(e) => {
                                const m = e.target.value
                                const next = { ...filter, month: m }
                                setFilter(next)
                                try { localStorage.setItem('paymentsFilter', JSON.stringify(next)) } catch (err) { }
                                window.dispatchEvent(new CustomEvent('paymentsFilterChanged', { detail: next }))
                            }}>
                                <option value="">Mes (Todos)</option>
                                <option value="0">Enero</option>
                                <option value="1">Febrero</option>
                                <option value="2">Marzo</option>
                                <option value="3">Abril</option>
                                <option value="4">Mayo</option>
                                <option value="5">Junio</option>
                                <option value="6">Julio</option>
                                <option value="7">Agosto</option>
                                <option value="8">Septiembre</option>
                                <option value="9">Octubre</option>
                                <option value="10">Noviembre</option>
                                <option value="11">Diciembre</option>
                            </select>
                        </div>
                        <div className="col-auto">
                            <select className="form-select form-select-sm" value={filter.year} onChange={(e) => {
                                const y = e.target.value
                                const next = { ...filter, year: y }
                                setFilter(next)
                                try { localStorage.setItem('paymentsFilter', JSON.stringify(next)) } catch (err) { }
                                window.dispatchEvent(new CustomEvent('paymentsFilterChanged', { detail: next }))
                            }}>
                                <option value="">Año (Todos)</option>
                                {(() => {
                                    const now = new Date();
                                    const cy = now.getFullYear();
                                    const years = []
                                    for (let i = 0; i < 6; i++) years.push(cy - i)
                                    return years.map(y => <option key={y} value={String(y)}>{y}</option>)
                                })()}
                            </select>
                        </div>
                    </div>
                    <div className="row">
                        <PaymentStatistics payments={payments} />
                    </div>
                </div>
            </div>
        </>
    )
}

export default PaymentHeader