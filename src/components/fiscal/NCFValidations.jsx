import React, { useState, useEffect } from 'react'
import { validationService } from '@/utils/fiscalServices'

const NCFValidations = () => {
  const [rncInput, setRncInput] = useState('')
  const [ncfInput, setNcfInput] = useState('')
  const [clientSearch, setClientSearch] = useState('')
  const [validationResults, setValidationResults] = useState({})
  const [clients, setClients] = useState([])
  const [selectedClient, setSelectedClient] = useState(null)

  useEffect(() => {
    // Cargar clientes al iniciar
    loadClients()
  }, [])

  const loadClients = () => {
    try {
      const clientsData = JSON.parse(localStorage.getItem('clientes') || '[]')
      setClients(clientsData)
    } catch (error) {
      console.error('Error loading clients:', error)
      setClients([])
    }
  }

  const validateRNC = () => {
    if (!rncInput.trim()) {
      setValidationResults(prev => ({
        ...prev,
        rnc: { valid: false, message: 'Ingrese un RNC para validar' }
      }))
      return
    }

    const result = validationService.validateRNC(rncInput.trim())
    setValidationResults(prev => ({
      ...prev,
      rnc: result
    }))
  }

  const validateNCF = () => {
    if (!ncfInput.trim()) {
      setValidationResults(prev => ({
        ...prev,
        ncf: { valid: false, message: 'Ingrese un NCF para validar' }
      }))
      return
    }

    const result = validationService.validateNCF(ncfInput.trim())
    setValidationResults(prev => ({
      ...prev,
      ncf: result
    }))
  }

  const validateClientForNCF = (client) => {
    if (!client) return

    const result = validationService.validateClientForNCF(client)
    setValidationResults(prev => ({
      ...prev,
      client: result
    }))
    setSelectedClient(client)
  }

  const searchClients = (query) => {
    if (!query.trim()) return []

    const searchTerm = query.toLowerCase()
    return clients.filter(client =>
      (client.name || client.nombre || '').toLowerCase().includes(searchTerm) ||
      (client.email || client.correo || '').toLowerCase().includes(searchTerm) ||
      (client.rnc || '').includes(query)
    )
  }

  const formatRNC = (rnc) => {
    if (!rnc) return ''
    // Formato: 123-45678-9
    const clean = rnc.replace(/[^\d]/g, '')
    if (clean.length >= 9) {
      return `${clean.slice(0, 3)}-${clean.slice(3, 8)}-${clean.slice(8, 9)}`
    }
    return clean
  }

  const filteredClients = searchClients(clientSearch)

  return (
    <div className="row">
      <div className="col-12">
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">📋 Validaciones NCF</h4>
            <p className="card-subtitle">Verificación de RNC, NCF y validación de clientes</p>
          </div>
          <div className="card-body">
            <div className="row">
              {/* Validación de RNC */}
              <div className="col-md-6 mb-4">
                <div className="card h-100">
                  <div className="card-header">
                    <h5 className="mb-0">🏢 Validar RNC</h5>
                  </div>
                  <div className="card-body">
                    <div className="mb-3">
                      <label className="form-label">Número de RNC</label>
                      <div className="input-group">
                        <input
                          type="text"
                          className="form-control"
                          placeholder="123456789"
                          value={rncInput}
                          onChange={(e) => setRncInput(e.target.value)}
                          maxLength="11"
                        />
                        <button
                          className="btn btn-outline-primary"
                          onClick={validateRNC}
                        >
                          ✅ Validar
                        </button>
                      </div>
                      <small className="text-muted">
                        Ingrese el RNC sin guiones (ej: 123456789)
                      </small>
                    </div>

                    {validationResults.rnc && (
                      <div className={`alert ${validationResults.rnc.valid ? 'alert-success' : 'alert-danger'}`}>
                        <strong>{validationResults.rnc.valid ? '✅ Válido' : '❌ Inválido'}</strong><br />
                        {validationResults.rnc.message}
                        {validationResults.rnc.valid && (
                          <div className="mt-2">
                            <strong>Formato:</strong> {formatRNC(rncInput)}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Validación de NCF */}
              <div className="col-md-6 mb-4">
                <div className="card h-100">
                  <div className="card-header">
                    <h5 className="mb-0">🧾 Validar NCF</h5>
                  </div>
                  <div className="card-body">
                    <div className="mb-3">
                      <label className="form-label">Número de NCF</label>
                      <div className="input-group">
                        <input
                          type="text"
                          className="form-control"
                          placeholder="B0100000001"
                          value={ncfInput}
                          onChange={(e) => setNcfInput(e.target.value.toUpperCase())}
                          maxLength="11"
                        />
                        <button
                          className="btn btn-outline-primary"
                          onClick={validateNCF}
                        >
                          ✅ Validar
                        </button>
                      </div>
                      <small className="text-muted">
                        Formato: B01 + 8 dígitos (ej: B0100000001)
                      </small>
                    </div>

                    {validationResults.ncf && (
                      <div className={`alert ${validationResults.ncf.valid ? 'alert-success' : 'alert-danger'}`}>
                        <strong>{validationResults.ncf.valid ? '✅ Válido' : '❌ Inválido'}</strong><br />
                        {validationResults.ncf.message}
                        {validationResults.ncf.valid && (
                          <div className="mt-2">
                            <strong>Tipo:</strong> {ncfInput.substring(0, 3)}<br />
                            <strong>Número:</strong> {ncfInput.substring(3)}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Validación de Cliente para NCF */}
            <div className="row">
              <div className="col-12">
                <div className="card">
                  <div className="card-header">
                    <h5 className="mb-0">👥 Validar Cliente para NCF</h5>
                  </div>
                  <div className="card-body">
                    <div className="row">
                      <div className="col-md-6">
                        <label className="form-label">Buscar Cliente</label>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="Nombre, email o RNC del cliente"
                          value={clientSearch}
                          onChange={(e) => setClientSearch(e.target.value)}
                        />

                        {clientSearch && filteredClients.length > 0 && (
                          <div className="list-group mt-2" style={{ maxHeight: '200px', overflowY: 'auto' }}>
                            {filteredClients.slice(0, 5).map((client, index) => (
                              <button
                                key={index}
                                type="button"
                                className="list-group-item list-group-item-action"
                                onClick={() => {
                                  validateClientForNCF(client)
                                  setClientSearch(client.name || client.nombre || '')
                                }}
                              >
                                <div className="fw-bold">{client.name || client.nombre}</div>
                                <div className="small text-muted">
                                  {client.email || client.correo} • RNC: {client.rnc || 'No especificado'}
                                </div>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="col-md-6">
                        {validationResults.client && (
                          <div className={`alert ${validationResults.client.canUseNCF ? 'alert-success' : 'alert-danger'}`}>
                            <strong>{validationResults.client.canUseNCF ? '✅ Cliente válido para NCF' : '❌ Cliente no válido para NCF'}</strong><br />
                            {validationResults.client.message}
                            {validationResults.client.canUseNCF && (
                              <div className="mt-2">
                                <strong>RNC:</strong> {formatRNC(validationResults.client.rnc)}
                              </div>
                            )}
                            {!validationResults.client.canUseNCF && validationResults.client.suggestion && (
                              <div className="mt-2">
                                <strong>Sugerencia:</strong> {validationResults.client.suggestion}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Información de Validaciones */}
            <div className="row mt-4">
              <div className="col-12">
                <div className="card bg-light">
                  <div className="card-body">
                    <h6 className="mb-3">📚 Información de Validaciones</h6>
                    <div className="row">
                      <div className="col-md-4">
                        <h6>RNC Dominicano</h6>
                        <ul className="small">
                          <li>9-11 dígitos</li>
                          <li>Algoritmo de validación DGII</li>
                          <li>Formato: XXX-XXXXX-X</li>
                        </ul>
                      </div>
                      <div className="col-md-4">
                        <h6>NCF</h6>
                        <ul className="small">
                          <li>11 caracteres exactos</li>
                          <li>Formato: B01XXXXXXXX</li>
                          <li>Tipo + 8 dígitos secuenciales</li>
                        </ul>
                      </div>
                      <div className="col-md-4">
                        <h6>Requisitos para NCF</h6>
                        <ul className="small">
                          <li>Cliente debe tener RNC válido</li>
                          <li>RNC debe pasar validación DGII</li>
                          <li>NCF debe estar en rango activo</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default NCFValidations
