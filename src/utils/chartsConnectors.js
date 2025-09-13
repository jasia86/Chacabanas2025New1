// Lightweight connectors to provide real data to chart components.
// Currently provides payments series aggregated by month (JAN..DEC) for the dashboard.
export function getMonthlyBuckets(fromDate, toDate) {
    // returns array of month keys like 'JAN/25' covering 12 months ending at toDate
    const end = toDate ? new Date(toDate) : new Date()
    const months = []
    const labels = []
    for (let i = 11; i >= 0; i--) {
        const d = new Date(end.getFullYear(), end.getMonth() - i, 1)
        const key = `${d.toLocaleString('en-US', { month: 'short' }).toUpperCase()}/${String(d.getFullYear()).slice(2)}`
        months.push({ year: d.getFullYear(), month: d.getMonth(), key })
        labels.push(key)
    }
    return { months, labels }
}

function monthIndexFor(date) {
    const d = new Date(date)
    return d.getMonth()
}

export function getPaymentsSeries({ toDate = new Date(), currency = null, includeOrderOutstanding = false } = {}) {
    // Aggregate payments from localStorage 'ordenes' and 'facturas' into three series:
    // Payment Rejected, Payment Completed, Awaiting Payment (unapplied)
    try {
        const { months, labels } = getMonthlyBuckets(null, toDate)
    const rejected = new Array(months.length).fill(0)
    const completed = new Array(months.length).fill(0)
    const awaiting = new Array(months.length).fill(0)
    const revenue = new Array(months.length).fill(0)
    let totalRejected = 0, totalCompleted = 0, totalAwaiting = 0, totalRevenue = 0

        const orders = JSON.parse(localStorage.getItem('ordenes') || '[]')
        const invoices = JSON.parse(localStorage.getItem('facturas') || '[]')

        // Debugging: log counts and a small sample to help find shape mismatches
        try {
            console.log('[getPaymentsSeries] orders.length:', Array.isArray(orders) ? orders.length : 'not-array', 'invoices.length:', Array.isArray(invoices) ? invoices.length : 'not-array')
            if (Array.isArray(orders) && orders.length) console.log('[getPaymentsSeries] sample order[0]:', orders[0])
            if (Array.isArray(invoices) && invoices.length) console.log('[getPaymentsSeries] sample invoice[0]:', invoices[0])
        } catch (e) { /* ignore */ }

        function addToSeries(dateStr, amount, status) {
            if (!dateStr) return
            const d = new Date(dateStr)
            // find bucket index by matching year/month
            for (let i = 0; i < months.length; i++) {
                if (months[i].year === d.getFullYear() && months[i].month === d.getMonth()) {
                    const val = Number(amount || 0)
                    const raw = String(status || '').toLowerCase()
                    // classification mirroring PaymentTable.jsx
                    if (raw.includes('declined') || raw.includes('failed') || raw.includes('rejected')) {
                        rejected[i] += val
                        totalRejected += val
                    } else if (raw.includes('paid') || raw.includes('completed') || Number(val) > 0) {
                        completed[i] += val
                        totalCompleted += val
                    } else if (raw.includes('pending')) {
                        awaiting[i] += val
                        totalAwaiting += val
                    } else if (raw.includes('overdue')) {
                        // treat overdue as awaiting
                        awaiting[i] += val
                        totalAwaiting += val
                    } else if (raw.includes('draft')) {
                        // drafts ignored for totals but include in awaiting
                        awaiting[i] += val
                    } else {
                        // fallback: if amount > 0 consider completed, else awaiting
                        if (Number(val) > 0) {
                            completed[i] += val
                            totalCompleted += val
                        } else {
                            awaiting[i] += val
                            totalAwaiting += val
                        }
                    }
                    revenue[i] += val
                    totalRevenue += val
                }
            }
        }

        // collect payments from orders
        (orders || []).forEach(ord => {
            const paymentsArray = Array.isArray(ord.payments) ? ord.payments : []
            if (!paymentsArray.length && ord.initialPayment) {
                // legacy: some orders used initialPayment numeric field instead of payments array
                paymentsArray.push({ id: 'initial', date: ord.createdAt || ord.date || new Date().toISOString(), amount: ord.initialPayment, status: 'paid' })
            }
            paymentsArray.forEach(p => {
                // support different field names defensively
                const date = p?.date || p?.createdAt || p?.fecha || ord?.createdAt || new Date().toISOString()
                const amount = p?.amount || p?.amountPaid || p?.paidAmount || p?.monto || 0
                const status = p?.status || p?.state || p?.estado || ''
                addToSeries(date, amount, status)
            })
            // optionally, if order has balance, consider awaiting (opt-in)
            if (includeOrderOutstanding) {
                try {
                    const paymentsSum = (ord.payments || []).reduce((a, b) => a + Number(b.amount || 0), 0)
                    const total = Number(ord.total || 0)
                    if (!isNaN(total) && total > paymentsSum) {
                        // treat outstanding as awaiting on order's issue month
                        addToSeries(ord.createdAt || ord.date || new Date().toISOString(), total - paymentsSum, 'awaiting')
                    }
                } catch (e) {}
            }
        })

        // collect payments recorded directly on invoices (if any)
        (invoices || []).forEach(inv => {
            ;(inv.payments || []).forEach(p => {
                addToSeries(p.date || p.createdAt || new Date().toISOString(), p.amount || p.amountPaid || 0, p.status || p.state || '')
            })
        })

        return {
            labels,
            series: [
                { name: 'Payment Rejected', type: 'bar', data: rejected.map(v => Math.round(v)) },
                { name: 'Payment Completed', type: 'line', data: completed.map(v => Math.round(v)) },
                { name: 'Awaiting Payment', type: 'bar', data: awaiting.map(v => Math.round(v)) },
            ],
            revenue: revenue.map(v => Math.round(v)),
            totals: {
                rejected: Math.round(totalRejected),
                completed: Math.round(totalCompleted),
                awaiting: Math.round(totalAwaiting),
                revenue: Math.round(totalRevenue)
            }
        }
    } catch (e) {
        console.error('getPaymentsSeries error', e)
        return null
    }
}

export default { getPaymentsSeries }

export function getPaymentsSeriesByDay({ year = null, month = null, includeOrderOutstanding = false, orders = null } = {}) {
    try {
        const now = new Date()
        const y = year !== null ? Number(year) : now.getFullYear()
        const m = month !== null ? Number(month) : now.getMonth()

        const daysInMonth = new Date(y, m + 1, 0).getDate()
        const labels = Array.from({ length: daysInMonth }, (_, i) => String(i + 1))
        const data = new Array(daysInMonth).fill(0)

        console.log('[getPaymentsSeriesByDay] Input params:', { year, month, includeOrderOutstanding, ordersCount: orders?.length })
        console.log('[getPaymentsSeriesByDay] Processing month:', y, m, 'days:', daysInMonth)

        // Use provided orders or fallback to localStorage
        const ordersData = orders !== null ? orders : JSON.parse(localStorage.getItem('ordenes') || '[]')
        const invoices = JSON.parse(localStorage.getItem('facturas') || '[]')

        console.log('[getPaymentsSeriesByDay] Using orders data:', ordersData?.length || 0, 'orders')

        // helper to add amount to correct day
        function addDay(dateStr, amount) {
            if (!dateStr) return
            const d = new Date(dateStr)
            if (d.getFullYear() === y && d.getMonth() === m) {
                const idx = d.getDate() - 1
                data[idx] += Number(amount || 0)
                console.log('[getPaymentsSeriesByDay] Added payment:', amount, 'to day:', d.getDate())
            }
        }

        ;(ordersData || []).forEach(ord => {
            const paymentsArray = Array.isArray(ord.payments) ? ord.payments : []
            if (!paymentsArray.length && ord.initialPayment) {
                paymentsArray.push({ id: 'initial', date: ord.createdAt || ord.date || new Date().toISOString(), amount: ord.initialPayment })
            }
            paymentsArray.forEach(p => {
                const date = p?.date || p?.createdAt || p?.fecha || ord?.createdAt || ''
                const amount = p?.amount || p?.amountPaid || p?.paidAmount || p?.monto || 0
                addDay(date, amount)
            })
            // optionally include outstanding (order balance) on the order's issue day (opt-in)
            if (includeOrderOutstanding) {
                try {
                    const paymentsSum = (ord.payments || []).reduce((a, b) => a + Number(b.amount || 0), 0)
                    const total = Number(ord.total || 0)
                    if (!isNaN(total) && total > paymentsSum) {
                        addDay(ord.createdAt || ord.date || new Date().toISOString(), total - paymentsSum)
                    }
                } catch (e) {}
            }
        })

        ;(invoices || []).forEach(inv => {
            const paymentsArray = Array.isArray(inv.payments) ? inv.payments : []
            paymentsArray.forEach(p => {
                const date = p?.date || p?.createdAt || p?.fecha || ''
                const amount = p?.amount || p?.amountPaid || p?.paidAmount || p?.monto || 0
                addDay(date, amount)
            })
        })

        const total = data.reduce((a, b) => a + Number(b || 0), 0)

        console.log('[getPaymentsSeriesByDay] Final data array:', data)
        console.log('[getPaymentsSeriesByDay] Total calculated:', total)
        console.log('[getPaymentsSeriesByDay] Returning:', { labels, series: [{ name: 'Pagos', type: 'bar', data: data.map(v => Math.round(v * 100) / 100) }], totals: { total: Math.round(total * 100) / 100 } })

        return {
            labels,
            series: [
                { name: 'Pagos', type: 'bar', data: data.map(v => Math.round(v * 100) / 100) }
            ],
            totals: { total: Math.round(total * 100) / 100 }
        }
    } catch (e) {
        console.error('getPaymentsSeriesByDay error', e)
        return null
    }
}
