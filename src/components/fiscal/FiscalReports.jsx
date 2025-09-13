import React, { useState, useEffect } from 'react'
import { fiscalReportsService, notificationsService, validationService, backupService, syncService } from '@/utils/fiscalServices'

const FiscalReports = () => {
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear())
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth())
  const [report, setReport] = useState(null)
  const [annualReport, setAnnualReport] = useState(null)
  const [viewMode, setViewMode] = useState('monthly') // 'monthly' or 'annual'

  useEffect(() => {
    if (viewMode === 'monthly') {
      const monthlyReport = fiscalReportsService.generateMonthlyReport(currentYear, selectedMonth)
      setReport(monthlyReport)
    } else {
      const yearlyReport = fiscalReportsService.generateAnnualReport(currentYear)
      setAnnualReport(yearlyReport)
    }
  }, [currentYear, selectedMonth, viewMode])

  const handleExport = (format) => {
    const dataToExport = viewMode === 'monthly' ? report : annualReport
    if (!dataToExport) return

    const exportData = fiscalReportsService.exportReport(dataToExport, format)

    if (exportData) {
      const blob = new Blob([exportData.data], { type: exportData.mimeType })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = exportData.filename
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    }
  }

  const months = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ]

  return (
    <div className="row">
      <div className="col-12">
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">📊 Reportes Fiscales NCF</h4>
            <p className="card-subtitle">Resúmenes mensuales y anuales de comprobantes fiscales</p>
          </div>
          <div className="card-body">
            {/* Controles de filtro */}
            <div className="row mb-4">
              <div className="col-md-3">
                <label className="form-label">Año</label>
                <select
                  className="form-select"
                  value={currentYear}
                  onChange={(e) => setCurrentYear(parseInt(e.target.value))}
                >
                  {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i).map(year => (
                    <option key={year} value={year}>{year}</option>
                  ))}
                </select>
              </div>
              <div className="col-md-3">
                <label className="form-label">Vista</label>
                <select
                  className="form-select"
                  value={viewMode}
                  onChange={(e) => setViewMode(e.target.value)}
                >
                  <option value="monthly">Mensual</option>
                  <option value="annual">Anual</option>
                </select>
              </div>
              {viewMode === 'monthly' && (
                <div className="col-md-3">
                  <label className="form-label">Mes</label>
                  <select
                    className="form-select"
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                  >
                    {months.map((month, index) => (
                      <option key={index} value={index}>{month}</option>
                    ))}
                  </select>
                </div>
              )}
              <div className="col-md-3">
                <label className="form-label">Exportar</label>
                <div className="btn-group">
                  <button
                    className="btn btn-outline-primary btn-sm"
                    onClick={() => handleExport('json')}
                  >
                    JSON
                  </button>
                  <button
                    className="btn btn-outline-primary btn-sm"
                    onClick={() => handleExport('csv')}
                  >
                    CSV
                  </button>
                </div>
              </div>
            </div>

            {/* Reporte Mensual */}
            {viewMode === 'monthly' && report && (
              <div className="row">
                <div className="col-12">
                  <h5>Reporte de {months[selectedMonth]} {currentYear}</h5>
                  <div className="row">
                    <div className="col-md-3">
                      <div className="card bg-light">
                        <div className="card-body text-center">
                          <h3 className="text-primary">{report.totalInvoices}</h3>
                          <p className="mb-0">Facturas con NCF</p>
                        </div>
                      </div>
                    </div>
                    <div className="col-md-3">
                      <div className="card bg-light">
                        <div className="card-body text-center">
                          <h3 className="text-success">${report.totalAmount.toFixed(2)}</h3>
                          <p className="mb-0">Monto Total</p>
                        </div>
                      </div>
                    </div>
                    <div className="col-md-3">
                      <div className="card bg-light">
                        <div className="card-body text-center">
                          <h3 className="text-info">${report.totalTax.toFixed(2)}</h3>
                          <p className="mb-0">ITBS Total</p>
                        </div>
                      </div>
                    </div>
                    <div className="col-md-3">
                      <div className="card bg-light">
                        <div className="card-body text-center">
                          <h3 className="text-warning">{report.ncfUsed}</h3>
                          <p className="mb-0">NCF Usados</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4">
                    <h6>Rango de NCF utilizado: <span className="badge bg-secondary">{report.ncfRange}</span></h6>
                    <h6>NCF disponibles: <span className="badge bg-info">{report.availableNCF}</span></h6>
                  </div>

                  {/* Lista de facturas */}
                  <div className="table-responsive mt-4">
                    <table className="table table-striped">
                      <thead>
                        <tr>
                          <th>NCF</th>
                          <th>Factura</th>
                          <th>Cliente</th>
                          <th>Fecha</th>
                          <th>Monto</th>
                          <th>ITBS</th>
                        </tr>
                      </thead>
                      <tbody>
                        {report.invoices.map((invoice, index) => (
                          <tr key={index}>
                            <td><code>{invoice.ncf}</code></td>
                            <td>{invoice.invoiceNumber}</td>
                            <td>{invoice.clientName}</td>
                            <td>{new Date(invoice.issueDate).toLocaleDateString('es')}</td>
                            <td>${invoice.total?.toFixed(2)}</td>
                            <td>${invoice.tax?.toFixed(2)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* Reporte Anual */}
            {viewMode === 'annual' && annualReport && (
              <div className="row">
                <div className="col-12">
                  <h5>Reporte Anual {currentYear}</h5>

                  {/* Resumen anual */}
                  <div className="row mb-4">
                    <div className="col-md-4">
                      <div className="card bg-primary text-white">
                        <div className="card-body text-center">
                          <h3>{annualReport.summary.totalInvoices}</h3>
                          <p className="mb-0">Total Facturas NCF</p>
                        </div>
                      </div>
                    </div>
                    <div className="col-md-4">
                      <div className="card bg-success text-white">
                        <div className="card-body text-center">
                          <h3>${annualReport.summary.totalAmount.toFixed(2)}</h3>
                          <p className="mb-0">Monto Total Anual</p>
                        </div>
                      </div>
                    </div>
                    <div className="col-md-4">
                      <div className="card bg-info text-white">
                        <div className="card-body text-center">
                          <h3>${annualReport.summary.averageMonthly.toFixed(2)}</h3>
                          <p className="mb-0">Promedio Mensual</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Tabla mensual */}
                  <div className="table-responsive">
                    <table className="table table-striped">
                      <thead>
                        <tr>
                          <th>Mes</th>
                          <th>Facturas</th>
                          <th>Monto Total</th>
                          <th>ITBS Total</th>
                          <th>NCF Usados</th>
                          <th>Rango NCF</th>
                        </tr>
                      </thead>
                      <tbody>
                        {annualReport.monthlyReports.map((month, index) => (
                          <tr key={index}>
                            <td>{month.monthName}</td>
                            <td>{month.totalInvoices}</td>
                            <td>${month.totalAmount.toFixed(2)}</td>
                            <td>${month.totalTax.toFixed(2)}</td>
                            <td>{month.ncfUsed}</td>
                            <td><small>{month.ncfRange}</small></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default FiscalReports
