import React from 'react'
import ReactApexChart from 'react-apexcharts'
import { getMonthlyBuckets, getPaymentsSeriesByDay } from '@/utils/chartsConnectors'
import useCardTitleActions from '@/hooks/useCardTitleActions'
import CardHeader from '@/components/shared/CardHeader'
import CardLoader from '@/components/shared/CardLoader'
import ordersService from '@/utils/ordersService'
import authFetch from '@/utils/authFetch' // agregado

const PaymentRecordChartTwo = () => {
  const [includeOutstanding, setIncludeOutstanding] = React.useState(() => {
    try { return JSON.parse(localStorage.getItem('paymentsIncludeOutstanding') || 'false') } catch (e) { return false }
  })
  const [showDebug, setShowDebug] = React.useState(false)
  const [dailyChartData, setDailyChartData] = React.useState(null)

  const [paymentsData, setPaymentsData] = React.useState({ labels: [], series: [{ name: 'Pagos', type: 'bar', data: [] }], totals: { total: 0 } })
  const [ordersSummary, setOrdersSummary] = React.useState([])
  const [paymentsSumFiltered, setPaymentsSumFiltered] = React.useState(0)

  React.useEffect(() => {
    const loadFreshData = async () => {
      try {
        const response = await authFetch('/api/get_ordenes.php'); // authFetch
        let orders = [];
        if (response.ok) {
          orders = await response.json();
          console.log('[PaymentRecordChartTwo] Fetched fresh orders from API:', orders.length);
        } else {
          if (response.status === 401) console.warn('[PaymentRecordChartTwo] 401 No autorizado');
          else console.error('[PaymentRecordChartTwo] Failed to fetch orders from API status=' + response.status);
          orders = [];
        }
        orders = orders.map(o => ({ ...o, createdAt: o.createdAt || o.created_at, date: o.date || o.created_at }));

        // Load daily chart data with fresh orders
        const dailyData = getPaymentsSeriesByDay({ includeOrderOutstanding: includeOutstanding, orders });
        if (dailyData) {
          setDailyChartData(dailyData);
        }

        const paymentsFromOrders = [];

        orders.forEach(ord => {
          const paymentsArray = Array.isArray(ord.payments) ? ord.payments : [];
          if (!paymentsArray.length && ord.initialPayment) {
            paymentsArray.push({ id: 'initial', date: ord.createdAt || ord.date || new Date().toISOString(), amount: ord.initialPayment, status: 'paid' });
          }
          paymentsArray.forEach(p => {
            const rawDate = p.date || p.createdAt || p.fecha || '';
            const amountNumber = Number(p.amount || p.amountPaid || p.paidAmount || p.monto || 0);
            paymentsFromOrders.push({ date: rawDate, amount: amountNumber, status: p.status || p.state || '', orderId: ord.id, orderCode: ord.orderCode || ord.orderNumber });
          });
        });

        const { months, labels } = getMonthlyBuckets(null, new Date());
        const data = new Array(months.length).fill(0);
        paymentsFromOrders.forEach(p => {
          const d = new Date(p.date);
          if (isNaN(d.getTime())) return;
          for (let i = 0; i < months.length; i++) {
            if (months[i].year === d.getFullYear() && months[i].month === d.getMonth()) {
              data[i] += Number(p.amount || 0);
              break;
            }
          }
        });
        const total = data.reduce((a, b) => a + Number(b || 0), 0);
        setPaymentsData({ labels, series: [{ name: 'Pagos', type: 'bar', data: data.map(v => Math.round(v * 100) / 100) }], totals: { total } });

        const summary = (orders || []).map(ord => {
          const paymentsArray = Array.isArray(ord.payments) ? ord.payments : [];
          const paymentsSum = paymentsArray.reduce((s, it) => s + Number(it.amount || it.amountPaid || it.paidAmount || it.monto || 0), 0);
          const ordTotal = Number(ord.total || ord.totalAmount || ord.amount || 0);
          const outstanding = Math.max(0, ordTotal - paymentsSum);
          return { id: ord.id, orderCode: ord.orderCode || ord.orderNumber, ordTotal, paymentsSum, outstanding, createdAt: ord.createdAt || ord.date || '', payments: paymentsArray };
        });
        setOrdersSummary(summary);
        setPaymentsSumFiltered(paymentsFromOrders.reduce((s, p) => s + Number(p.amount || 0), 0));
      } catch (e) {
        console.warn('[PaymentRecordChartTwo] build failed', e);
      }
    };

    loadFreshData();

    // Listen for orders updates
    const handleOrdersUpdate = () => {
      console.log('[PaymentRecordChartTwo] Orders updated, refreshing chart data');
      loadFreshData();
    };

    window.addEventListener('ordenes:updated', handleOrdersUpdate);

    return () => {
      window.removeEventListener('ordenes:updated', handleOrdersUpdate);
    };
  }, [includeOutstanding]);

  const fmt = (v) => new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(Number(v || 0))
  const { refreshKey, isRemoved, isExpanded, handleRefresh, handleExpand, handleDelete } = useCardTitleActions()

  // Manual refresh function
  const handleManualRefresh = async () => {
    console.log('[PaymentRecordChartTwo] Manual refresh triggered');
    const loadFreshData = async () => {
      try {
        const response = await authFetch('/api/get_ordenes.php'); // authFetch
        let orders = [];
        if (response.ok) {
          orders = await response.json();
          console.log('[PaymentRecordChartTwo] Manual refresh: Fetched fresh orders from API:', orders.length);
        } else {
          if (response.status === 401) console.warn('[PaymentRecordChartTwo] Manual refresh 401 No autorizado');
          else console.error('[PaymentRecordChartTwo] Manual refresh: Failed to fetch orders from API status=' + response.status);
          orders = [];
        }
        orders = orders.map(o => ({ ...o, createdAt: o.createdAt || o.created_at, date: o.date || o.created_at }));

        // Load daily chart data with fresh orders
        const dailyData = getPaymentsSeriesByDay({ includeOrderOutstanding: includeOutstanding, orders });
        if (dailyData) {
          setDailyChartData(dailyData);
        }

        const paymentsFromOrders = [];

        orders.forEach(ord => {
          const paymentsArray = Array.isArray(ord.payments) ? ord.payments : [];
          if (!paymentsArray.length && ord.initialPayment) {
            paymentsArray.push({ id: 'initial', date: ord.createdAt || ord.date || new Date().toISOString(), amount: ord.initialPayment, status: 'paid' });
          }
          paymentsArray.forEach(p => {
            const rawDate = p.date || p.createdAt || p.fecha || '';
            const amountNumber = Number(p.amount || p.amountPaid || p.paidAmount || p.monto || 0);
            paymentsFromOrders.push({ date: rawDate, amount: amountNumber, status: p.status || p.state || '', orderId: ord.id, orderCode: ord.orderCode || ord.orderNumber });
          });
        });

        const { months, labels } = getMonthlyBuckets(null, new Date());
        const data = new Array(months.length).fill(0);
        paymentsFromOrders.forEach(p => {
          const d = new Date(p.date);
          if (isNaN(d.getTime())) return;
          for (let i = 0; i < months.length; i++) {
            if (months[i].year === d.getFullYear() && months[i].month === d.getMonth()) {
              data[i] += Number(p.amount || 0);
              break;
            }
          }
        });
        const total = data.reduce((a, b) => a + Number(b || 0), 0);
        setPaymentsData({ labels, series: [{ name: 'Pagos', type: 'bar', data: data.map(v => Math.round(v * 100) / 100) }], totals: { total } });

        const summary = (orders || []).map(ord => {
          const paymentsArray = Array.isArray(ord.payments) ? ord.payments : [];
          const paymentsSum = paymentsArray.reduce((s, it) => s + Number(it.amount || it.amountPaid || it.paidAmount || it.monto || 0), 0);
          const ordTotal = Number(ord.total || ord.totalAmount || ord.amount || 0);
          const outstanding = Math.max(0, ordTotal - paymentsSum);
          return { id: ord.id, orderCode: ord.orderCode || ord.orderNumber, ordTotal, paymentsSum, outstanding, createdAt: ord.createdAt || ord.date || '', payments: paymentsArray };
        });
        setOrdersSummary(summary);
        setPaymentsSumFiltered(paymentsFromOrders.reduce((s, p) => s + Number(p.amount || 0), 0));
      } catch (e) {
        console.warn('[PaymentRecordChartTwo] Manual refresh failed', e);
      }
    };

    await loadFreshData();
  };

  if (isRemoved) return null

  // Chart options for daily payments
  const dailyChartOptions = {
    chart: {
      type: 'bar',
      height: 300,
      toolbar: {
        show: false
      },
      background: 'transparent'
    },
    plotOptions: {
      bar: {
        borderRadius: 4,
        columnWidth: '60%',
        distributed: false
      }
    },
    colors: ['#0d6efd', '#198754', '#ffc107', '#dc3545'],
    dataLabels: {
      enabled: false
    },
    xaxis: {
      categories: dailyChartData?.labels || [],
      labels: {
        style: {
          fontSize: '12px'
        }
      },
      title: {
        text: 'Día del Mes',
        style: {
          fontSize: '14px',
          fontWeight: 'bold'
        }
      }
    },
    yaxis: {
      labels: {
        formatter: (value) => `$${fmt(value)}`
      },
      title: {
        text: 'Monto Pagado',
        style: {
          fontSize: '14px',
          fontWeight: 'bold'
        }
      }
    },
    tooltip: {
      y: {
        formatter: (value) => `$${fmt(value)}`
      }
    },
    grid: {
      borderColor: '#f1f1f1'
    },
    title: {
      text: 'Pagos por Día del Mes',
      align: 'center',
      style: {
        fontSize: '16px',
        fontWeight: 'bold'
      }
    }
  }

  // Calcular estadísticas de pendientes
  const totalOutstanding = ordersSummary.reduce((sum, order) => sum + Number(order.outstanding || 0), 0)
  const totalPaid = ordersSummary.reduce((sum, order) => sum + Number(order.paymentsSum || 0), 0)
  const totalOrders = ordersSummary.reduce((sum, order) => sum + Number(order.ordTotal || 0), 0)
  const ordersWithOutstanding = ordersSummary.filter(order => Number(order.outstanding || 0) > 0).length

  return (
    <div className="col-xxl-8">
      <div className={`card stretch stretch-full ${isExpanded ? 'card-expand' : ''} ${refreshKey ? 'card-loading' : ''}`}>
        <CardHeader title={`Estado de Pagos y Pendientes`} refresh={handleManualRefresh} remove={handleDelete} expanded={handleExpand} />
        <div className="card-body">
          {/* Gráfico de pagos por día */}
          <div className="mb-4">
            <div className="card border">
              <div className="card-body p-3">
                {dailyChartData && dailyChartData.series && dailyChartData.series[0] ? (
                  <ReactApexChart
                    options={dailyChartOptions}
                    series={dailyChartData.series}
                    type="bar"
                    height={300}
                  />
                ) : (
                  <div className="text-center py-4">
                    <div className="text-muted mb-2">
                      <i className="feather-bar-chart-2 fs-2"></i>
                    </div>
                    <p className="text-muted">Cargando gráfico de pagos diarios...</p>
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
                  id="paymentsIncludeOutstandingTwo"
                  type="checkbox"
                  checked={includeOutstanding}
                  onChange={(e) => {
                    setIncludeOutstanding(e.target.checked);
                    try { localStorage.setItem('paymentsIncludeOutstanding', JSON.stringify(e.target.checked)) } catch (err) { }
                  }}
                />
                <label htmlFor="paymentsIncludeOutstandingTwo" className="fs-12 text-muted mb-0">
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

export default PaymentRecordChartTwo
