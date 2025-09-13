import React from 'react'
import ReactApexChart from 'react-apexcharts'

const SimplePaymentChart = () => {
  const [chartData, setChartData] = React.useState(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState(null)

  React.useEffect(() => {
    loadChartData()
  }, [])

  const loadChartData = async () => {
    try {
      setLoading(true)
      setError(null)

      // Primero probar con datos de ejemplo para verificar que el gráfico funciona
      const sampleData = {
        labels: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15'],
        series: [{
          name: 'Pagos de Prueba',
          type: 'bar',
          data: [100, 200, 150, 300, 250, 400, 350, 500, 450, 600, 550, 700, 650, 800, 750]
        }],
        totals: { total: 7500 }
      }

      setChartData(sampleData)
      console.log('[SimplePaymentChart] Sample data loaded:', sampleData)

      // Después de verificar que funciona, intentar cargar datos reales
      await loadRealData()

    } catch (err) {
      console.error('[SimplePaymentChart] Error loading sample data:', err)
      setError('Error cargando datos de ejemplo')
    } finally {
      setLoading(false)
    }
  }

  const loadRealData = async () => {
    try {
      console.log('[SimplePaymentChart] Attempting to load real data from API...')

  const response = await fetch('/api/get_ordenes.php')

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const orders = await response.json()
      console.log('[SimplePaymentChart] Real orders received:', orders?.length || 0)

      if (!orders || orders.length === 0) {
        console.log('[SimplePaymentChart] No orders found, keeping sample data')
        return
      }

      // Procesar pagos reales
      const paymentsByDay = new Array(31).fill(0)
      let totalPayments = 0

      orders.forEach(order => {
        const payments = Array.isArray(order.payments) ? order.payments : []

        // Si no hay pagos pero hay initialPayment, agregarlo
        if (payments.length === 0 && order.initialPayment) {
          payments.push({
            date: order.createdAt || order.date || new Date().toISOString(),
            amount: order.initialPayment,
            status: 'paid'
          })
        }

        payments.forEach(payment => {
          const amount = Number(payment.amount || payment.amountPaid || payment.paidAmount || payment.monto || 0)
          const dateStr = payment.date || payment.createdAt || payment.fecha || ''

          if (amount > 0 && dateStr) {
            try {
              const date = new Date(dateStr)
              if (!isNaN(date.getTime())) {
                const dayOfMonth = date.getDate() - 1 // 0-based
                if (dayOfMonth >= 0 && dayOfMonth < 31) {
                  paymentsByDay[dayOfMonth] += amount
                  totalPayments += amount
                  console.log(`[SimplePaymentChart] Added $${amount} to day ${date.getDate()}`)
                }
              } else {
                console.log(`[SimplePaymentChart] Invalid date: ${dateStr}`)
              }
            } catch (e) {
              console.log(`[SimplePaymentChart] Error parsing date ${dateStr}:`, e.message)
            }
          }
        })
      })

      const realData = {
        labels: Array.from({ length: 31 }, (_, i) => String(i + 1)),
        series: [{
          name: 'Pagos Reales',
          type: 'bar',
          data: paymentsByDay.map(v => Math.round(v * 100) / 100)
        }],
        totals: { total: Math.round(totalPayments * 100) / 100 }
      }

      setChartData(realData)
      console.log('[SimplePaymentChart] Real data loaded:', realData)

    } catch (err) {
      console.error('[SimplePaymentChart] Error loading real data:', err)
      setError(`Error cargando datos reales: ${err.message}`)
    }
  }

  const chartOptions = {
    chart: {
      type: 'bar',
      height: 300,
      toolbar: { show: false }
    },
    plotOptions: {
      bar: {
        borderRadius: 4,
        columnWidth: '60%'
      }
    },
    colors: ['#0d6efd'],
    dataLabels: { enabled: false },
    xaxis: {
      categories: chartData?.labels || [],
      title: { text: 'Día del Mes' }
    },
    yaxis: {
      labels: {
        formatter: (value) => `$${value.toLocaleString()}`
      },
      title: { text: 'Monto Pagado' }
    },
    tooltip: {
      y: {
        formatter: (value) => `$${value.toLocaleString()}`
      }
    },
    title: {
      text: 'Gráfico Simple de Pagos',
      align: 'center'
    }
  }

  if (loading) {
    return (
      <div className="col-xxl-8">
        <div className="card">
          <div className="card-header">
            <h5>Gráfico Simple de Pagos</h5>
          </div>
          <div className="card-body text-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Cargando...</span>
            </div>
            <p className="mt-2">Cargando datos del gráfico...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="col-xxl-8">
        <div className="card">
          <div className="card-header">
            <h5>Gráfico Simple de Pagos</h5>
          </div>
          <div className="card-body text-center py-5">
            <div className="text-danger mb-2">
              <i className="feather-alert-circle fs-2"></i>
            </div>
            <p className="text-danger">{error}</p>
            <button className="btn btn-primary" onClick={loadChartData}>
              Reintentar
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="col-xxl-8">
      <div className="card">
        <div className="card-header d-flex justify-content-between align-items-center">
          <h5>Gráfico Simple de Pagos</h5>
          <div>
            <button className="btn btn-sm btn-outline-primary me-2" onClick={loadRealData}>
              Cargar Datos Reales
            </button>
            <button className="btn btn-sm btn-outline-secondary" onClick={loadChartData}>
              Reiniciar
            </button>
          </div>
        </div>
        <div className="card-body">
          {chartData && chartData.series && chartData.series.length > 0 ? (
            <div>
              <ReactApexChart
                options={chartOptions}
                series={chartData.series}
                type="bar"
                height={300}
              />

              <div className="mt-3 p-3 bg-light rounded">
                <h6>Información del Gráfico:</h6>
                <div className="row">
                  <div className="col-md-4">
                    <strong>Total Pagos:</strong> ${chartData.totals?.total?.toLocaleString() || 0}
                  </div>
                  <div className="col-md-4">
                    <strong>Días con Datos:</strong> {chartData.series[0]?.data?.filter(v => v > 0)?.length || 0}
                  </div>
                  <div className="col-md-4">
                    <strong>Primeros 5 Días:</strong> {chartData.series[0]?.data?.slice(0, 5)?.join(', ') || 'N/A'}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-5">
              <div className="text-muted mb-2">
                <i className="feather-bar-chart-2 fs-2"></i>
              </div>
              <p className="text-muted">No hay datos para mostrar</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default SimplePaymentChart
