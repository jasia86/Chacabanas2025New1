import React from 'react'
import ReactApexChart from 'react-apexcharts'
import { format, differenceInCalendarDays, isSameMonth } from 'date-fns'
import useCardTitleActions from '@/hooks/useCardTitleActions'
import CardHeader from '@/components/shared/CardHeader'
import CardLoader from '@/components/shared/CardLoader'
import authFetch from '@/utils/authFetch'

const PaymentRecordChart = () => {
  const [includeOutstanding, setIncludeOutstanding] = React.useState(() => { try { return JSON.parse(localStorage.getItem('paymentsIncludeOutstanding') || 'false') } catch { return false } })
  const [showDebug, setShowDebug] = React.useState(false)
  const [dailyChartData, setDailyChartData] = React.useState(null)
  const [ordersSummary, setOrdersSummary] = React.useState([])
  const [paymentsSumFiltered, setPaymentsSumFiltered] = React.useState(0)
  const [dateRange, setDateRange] = React.useState(null)

  const fmt = (v) => new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(Number(v || 0))
  const parseDate = (dateStr) => {
    if (!dateStr) return null
    const patterns = [ () => new Date(dateStr), () => { const p = dateStr.split('/'); if (p.length===3) return new Date(p[2], p[1]-1, p[0]); return null }, () => { const p = dateStr.split('/'); if (p.length===3) return new Date(p[2], p[0]-1, p[1]); return null } ]
    for (const f of patterns) { try { const d = f(); if (d && !isNaN(d.getTime())) return d } catch {} }
    return null
  }

  const loadData = React.useCallback(async (forcedRange) => {
    try {
      const resp = await authFetch('/api/get_ordenes.php')
      let orders = resp.ok ? await resp.json() : []
      orders = orders.map(o => ({ ...o, createdAt: o.createdAt || o.created_at, date: o.date || o.created_at }))
      const active = forcedRange || dateRange
      if (active) {
        const { start, end } = active
        const min = new Date(start.getFullYear(), start.getMonth(), start.getDate())
        const max = new Date(end.getFullYear(), end.getMonth(), end.getDate(), 23,59,59,999)
        orders = orders.filter(o => { const d = parseDate(o.createdAt || o.date); return d && d >= min && d <= max })
      }
      const payments = []
      orders.forEach(o => {
        const arr = Array.isArray(o.payments) ? o.payments : []
        if (!arr.length && o.initialPayment) arr.push({ id:'initial', paymentDate:o.createdAt || o.date, amount:o.initialPayment })
        arr.forEach(p => {
          const raw = p.date || p.createdAt || p.fecha || p.paymentDate
          const amount = Number(p.amount || p.amountPaid || p.paidAmount || p.monto || 0)
          if (amount <= 0) return
          const d = parseDate(raw)
          if (!d) return
          if (active) {
            const { start, end } = active
            const min = new Date(start.getFullYear(), start.getMonth(), start.getDate())
            const max = new Date(end.getFullYear(), end.getMonth(), end.getDate(), 23,59,59,999)
            if (d < min || d > max) return
          }
          payments.push({ paymentDate: raw, amount })
        })
      })
      let labels = []
      let data = []
      if (active) {
        const { start, end } = active
        const totalDays = differenceInCalendarDays(end, start) + 1
        const size = Math.min(totalDays, 120)
        data = new Array(size).fill(0)
        for (let i=0;i<size;i++){ const d = new Date(start.getFullYear(), start.getMonth(), start.getDate()+i); labels.push(isSameMonth(start,end)? String(d.getDate()) : format(d,'MM-dd')) }
        payments.forEach(p => { const d = parseDate(p.paymentDate); if (!d) return; const idx = differenceInCalendarDays(d, start); if (idx>=0 && idx < data.length) data[idx]+=p.amount })
      } else {
        labels = Array.from({ length:31 }, (_,i)=>String(i+1))
        data = new Array(31).fill(0)
        payments.forEach(p => { const d = parseDate(p.paymentDate); if (!d) return; const day = d.getDate()-1; if (day>=0 && day<31) data[day]+=p.amount })
      }
      setDailyChartData({ labels, series:[{ name:'Pagos', type:'bar', data:data.map(v=>Math.round(v*100)/100)}], totals:{ total: Math.round(data.reduce((a,b)=>a+b,0)*100)/100 } })
      setOrdersSummary(orders.map(o => { const arr = Array.isArray(o.payments)?o.payments:[]; const s = arr.reduce((sum, p)=> sum + Number(p.amount || p.amountPaid || p.paidAmount || p.monto || 0),0); const ot = Number(o.total || o.totalAmount || o.amount || 0); return { id:o.id, orderCode:o.orderCode || o.orderNumber, ordTotal:ot, paymentsSum:s, outstanding: Math.max(0, ot - s), createdAt:o.createdAt || o.date, payments:arr } }))
      setPaymentsSumFiltered(payments.reduce((sum,p)=> sum + p.amount,0))
    } catch (e) {
      const emptyData = { labels:Array.from({ length:31 },(_,i)=>String(i+1)), series:[{ name:'Pagos', type:'bar', data:new Array(31).fill(0)}], totals:{ total:0 } }
      setDailyChartData(emptyData); setOrdersSummary([]); setPaymentsSumFiltered(0)
    }
  }, [dateRange])

  React.useEffect(() => {
    loadData()
    const upd = () => loadData()
    const dr = (e) => { const { start,end } = e.detail||{}; if(!start||!end) return; const s=new Date(start); const ed=new Date(end); setDateRange({start:s,end:ed}); loadData({start:s,end:ed}) }
    window.addEventListener('ordenes:updated', upd)
    window.addEventListener('global:dateRangeChanged', dr)
    return () => { window.removeEventListener('ordenes:updated', upd); window.removeEventListener('global:dateRangeChanged', dr) }
  }, [loadData])

  const { refreshKey, isRemoved, isExpanded, handleExpand, handleDelete } = useCardTitleActions()
  const handleManualRefresh = () => loadData()

  if (isRemoved) return null

  const dailyChartOptions = {
    chart: { type:'bar', height:300, toolbar:{ show:false } },
    plotOptions: { bar: { borderRadius:4, columnWidth:'60%' } },
    colors:['#0d6efd'],
    dataLabels:{ enabled:false },
    xaxis:{ categories: dailyChartData?.labels || Array.from({ length:31 }, (_,i)=>String(i+1)), title:{ text:'Día' } },
    yaxis:{ labels:{ formatter:(v)=>`$${fmt(v)}` }, title:{ text:'Monto Pagado' } },
    tooltip:{ y:{ formatter:(v)=>`$${fmt(v)}` } },
    title:{ text:'Pagos', align:'center' }
  }

  const totalOutstanding = ordersSummary.reduce((s,o)=> s + Number(o.outstanding||0),0)
  const totalPaid = ordersSummary.reduce((s,o)=> s + Number(o.paymentsSum||0),0)
  const totalOrders = ordersSummary.reduce((s,o)=> s + Number(o.ordTotal||0),0)
  const ordersWithOutstanding = ordersSummary.filter(o=> Number(o.outstanding||0) > 0).length

  return (
    <div className="col-xxl-8">
      <div className={`card stretch stretch-full ${isExpanded ? 'card-expand' : ''} ${refreshKey ? 'card-loading' : ''}`}>
        <CardHeader title={`Estado de Pagos y Pendientes`} refresh={handleManualRefresh} remove={handleDelete} expanded={handleExpand} />
        <div className="card-body">
          {/* Gráfico de pagos por día */}
          <div className="mb-4">
            <div className="card border">
              <div className="card-body p-3">
                {dailyChartData && dailyChartData.series && dailyChartData.series.length > 0 ? (
                  <div>
                    <ReactApexChart
                      options={{
                        ...dailyChartOptions,
                        xaxis: {
                          ...dailyChartOptions.xaxis,
                          categories: dailyChartData.labels || Array.from({ length: 31 }, (_, i) => String(i + 1))
                        }
                      }}
                      series={dailyChartData.series}
                      type="bar"
                      height={300}
                    />
                    <div className="mt-2 text-muted small">
                      <strong>Debug Info:</strong><br/>
                      Total pagos: {dailyChartData.series[0]?.data?.reduce((a, b) => a + b, 0)?.toFixed(2) || 0}<br/>
                      Días con datos: {dailyChartData.series[0]?.data?.filter(v => v > 0)?.length || 0}<br/>
                      Primeros 5 días: {dailyChartData.series[0]?.data?.slice(0, 5)?.join(', ') || 'N/A'}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <div className="text-muted mb-2">
                      <i className="feather-bar-chart-2 fs-2"></i>
                    </div>
                    <p className="text-muted">Cargando gráfico de pagos diarios...</p>
                    <small className="text-muted">Estado: {dailyChartData ? 'Datos disponibles' : 'Sin datos'}</small>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Estadísticas principales */}
          <div className="row g-4 mb-4">
            <div className="col-lg-3">
              <div className="p-3 border border-dashed rounded text-center">
                <div className="fs-12 text-muted mb-1">Total Órdenes</div>
                <h4 className="fw-bold text-primary">${fmt(totalOrders)}</h4>
                <small className="text-muted">{ordersSummary.length} órdenes</small>
              </div>
            </div>
            <div className="col-lg-3">
              <div className="p-3 border border-dashed rounded text-center">
                <div className="fs-12 text-muted mb-1">Total Pagado</div>
                <h4 className="fw-bold text-success">${fmt(totalPaid)}</h4>
                <small className="text-muted">{Math.round((totalPaid / totalOrders) * 100) || 0}% del total</small>
              </div>
            </div>
            <div className="col-lg-3">
              <div className="p-3 border border-dashed rounded text-center">
                <div className="fs-12 text-muted mb-1">Pendiente</div>
                <h4 className="fw-bold text-warning">${fmt(totalOutstanding)}</h4>
                <small className="text-muted">{Math.round((totalOutstanding / totalOrders) * 100) || 0}% del total</small>
              </div>
            </div>
            <div className="col-lg-3">
              <div className="p-3 border border-dashed rounded text-center">
                <div className="fs-12 text-muted mb-1">Órdenes con Deuda</div>
                <h4 className="fw-bold text-danger">{ordersWithOutstanding}</h4>
                <small className="text-muted">de {ordersSummary.length} total</small>
              </div>
            </div>
          </div>

          {/* Tabla de órdenes pendientes */}
          <div className="mb-3">
            <h6 className="mb-3">Órdenes con Pagos Pendientes</h6>
            {ordersSummary.filter(o => Number(o.outstanding || 0) > 0).length > 0 ? (
              <div className="table-responsive">
                <table className="table table-hover">
                  <thead className="table-light">
                    <tr>
                      <th>Código de Orden</th>
                      <th>Cliente</th>
                      <th>Total Orden</th>
                      <th>Pagado</th>
                      <th>Pendiente</th>
                      <th>Estado</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ordersSummary
                      .filter(o => Number(o.outstanding || 0) > 0)
                      .sort((a, b) => Number(b.outstanding) - Number(a.outstanding))
                      .map(o => (
                        <tr key={o.id} className={o.outstanding > 10000 ? 'table-warning' : ''}>
                          <td>
                            <strong>{o.orderCode}</strong>
                          </td>
                          <td>
                            {/* Aquí podríamos agregar el nombre del cliente si está disponible */}
                            <span className="text-muted">Cliente #{o.id}</span>
                          </td>
                          <td className="fw-bold">${Number(o.ordTotal).toLocaleString()}</td>
                          <td className="text-success">${Number(o.paymentsSum).toLocaleString()}</td>
                          <td className="text-warning fw-bold">${Number(o.outstanding).toLocaleString()}</td>
                          <td>
                            <span className={`badge ${o.outstanding > 5000 ? 'bg-danger' : 'bg-warning'}`}>
                              {o.outstanding > 10000 ? 'Alta Prioridad' : 'Pendiente'}
                            </span>
                          </td>
                          <td>
                            <div className="btn-group btn-group-sm">
                              <button
                                className="btn btn-outline-primary"
                                onClick={() => window.open(`/orders/view?id=${o.id}`, '_blank')}
                                title="Ver orden"
                              >
                                <i className="feather-eye"></i>
                              </button>
                              <button
                                className="btn btn-outline-success"
                                onClick={() => window.open(`/payment/create?orderId=${o.id}`, '_blank')}
                                title="Registrar pago"
                              >
                                <i className="feather-dollar-sign"></i>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-4">
                <div className="text-success mb-2">
                  <i className="feather-check-circle fs-1"></i>
                </div>
                <h6 className="text-muted">¡Excelente! No hay pagos pendientes</h6>
                <p className="text-muted small">Todas las órdenes están al día con sus pagos</p>
              </div>
            )}
          </div>

          {/* Controles adicionales */}
          <div className="mt-4 pt-3 border-top">
            <div className="d-flex align-items-center justify-content-between">
              <div className="d-flex align-items-center gap-3">
                <input
                  id="paymentsIncludeOutstanding"
                  type="checkbox"
                  checked={includeOutstanding}
                  onChange={(e) => {
                    setIncludeOutstanding(e.target.checked);
                    try { localStorage.setItem('paymentsIncludeOutstanding', JSON.stringify(e.target.checked)) } catch (err) { }
                  }}
                />
                <label htmlFor="paymentsIncludeOutstanding" className="fs-12 text-muted mb-0">
                  Incluir pendientes (órdenes/facturas)
                </label>
              </div>

              <button
                type="button"
                className="btn btn-sm btn-outline-secondary"
                onClick={() => setShowDebug(s => !s)}
              >
                {showDebug ? 'Ocultar detalles' : 'Mostrar detalles técnicos'}
              </button>
            </div>
          </div>

          {/* Panel de debug (opcional) */}
          {showDebug && (
            <div className="mt-3 p-3 border rounded bg-light">
              <div className="fs-12 mb-2">
                <strong>Información técnica:</strong>
              </div>
              <div className="row g-3">
                <div className="col-md-3">
                  <small className="text-muted">Total pagos procesados:</small>
                  <div className="fw-bold">${fmt(paymentsSumFiltered)}</div>
                </div>
                <div className="col-md-3">
                  <small className="text-muted">Órdenes analizadas:</small>
                  <div className="fw-bold">{ordersSummary.length}</div>
                </div>
                <div className="col-md-3">
                  <small className="text-muted">Promedio por orden:</small>
                  <div className="fw-bold">${fmt(totalOrders / Math.max(ordersSummary.length, 1))}</div>
                </div>
                <div className="col-md-3">
                  <small className="text-muted">Mayor pendiente:</small>
                  <div className="fw-bold">${fmt(Math.max(...ordersSummary.map(o => o.outstanding || 0)))}</div>
                </div>
              </div>
            </div>
          )}
        </div>

        <CardLoader refreshKey={refreshKey} />
      </div>
    </div>
  )
}

export default PaymentRecordChart