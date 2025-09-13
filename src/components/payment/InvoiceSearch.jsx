import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function InvoiceSearch({ initialLimit = 20 }) {
  const [q, setQ] = useState('')
  const [results, setResults] = useState([])
  const navigate = useNavigate()

  useEffect(() => {
    try {
      const all = JSON.parse(localStorage.getItem('facturas') || '[]')
      if (!q) return setResults(all.slice(0, initialLimit))
      const term = q.toLowerCase()
      const filtered = all.filter(f => (
        String(f.invoiceNumber || '').toLowerCase().includes(term) ||
        String(f.clientName || '').toLowerCase().includes(term) ||
        String(f.clientRnc || '').toLowerCase().includes(term) ||
        String(f.orderNumber || '').toLowerCase().includes(term) ||
        String(f.orderCode || '').toLowerCase().includes(term) ||
        (f.issueDate && String(f.issueDate).toLowerCase().includes(term))
      ))
      setResults(filtered)
    } catch (e) { setResults([]) }
  }, [q, initialLimit])

  const openView = (inv) => navigate(`/invoices/view?id=${encodeURIComponent(inv.invoiceNumber || inv.id)}`)
  const openDownload = (inv) => window.open(`/invoices/view?id=${encodeURIComponent(inv.invoiceNumber || inv.id)}`)
  const openReprint = (inv) => window.open(`/invoices/view?id=${encodeURIComponent(inv.invoiceNumber || inv.id)}&autoprint=1`)

  return (
    <div className="mb-3">
      <div className="input-group">
        <input className="form-control" placeholder="Buscar por factura, cliente, RNC, orden o fecha" value={q} onChange={e => setQ(e.target.value)} />
        <button className="btn btn-outline-secondary" onClick={() => setQ('')}>Limpiar</button>
      </div>
      <div className="mt-2">
        {results.length === 0 ? (
          <div className="text-muted">No hay resultados</div>
        ) : (
          <table className="table table-sm mt-2">
            <thead>
              <tr><th>Factura</th><th>Cliente</th><th>Fecha</th><th>Acciones</th></tr>
            </thead>
            <tbody>
              {results.map(r => (
                <tr key={r.id || r.invoiceNumber}>
                  <td>{r.invoiceNumber}</td>
                  <td>{r.clientName}</td>
                  <td>{r.issueDate ? new Date(r.issueDate).toLocaleDateString() : ''}</td>
                  <td>
                    <button className="btn btn-sm btn-outline-primary me-1" onClick={() => openView(r)}>Ver</button>
                    <button className="btn btn-sm btn-outline-secondary me-1" onClick={() => openDownload(r)}>Descargar</button>
                    <button className="btn btn-sm btn-primary" onClick={() => openReprint(r)}>Reimprimir</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
