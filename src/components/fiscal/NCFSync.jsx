import React, { useState, useEffect } from 'react'
import { syncService } from '@/utils/fiscalServices'

const NCFSync = () => {
  const [syncConfig, setSyncConfig] = useState({
    enabled: false,
    endpoint: '',
    apiKey: '',
    syncInterval: 3600000 // 1 hora por defecto
  })
  const [syncStatus, setSyncStatus] = useState(null)
  const [loading, setLoading] = useState(false)
  const [lastSyncResult, setLastSyncResult] = useState(null)

  useEffect(() => {
    // Cargar configuración guardada
    loadSyncConfig()
  }, [])

  const loadSyncConfig = () => {
    try {
      const saved = JSON.parse(localStorage.getItem('syncConfig') || '{}')
      setSyncConfig({
        enabled: saved.enabled || false,
        endpoint: saved.endpoint || '',
        apiKey: saved.apiKey || '',
        syncInterval: saved.syncInterval || 3600000
      })
    } catch (error) {
      console.error('Error loading sync config:', error)
    }
  }

  const saveSyncConfig = () => {
    try {
      localStorage.setItem('syncConfig', JSON.stringify(syncConfig))
      syncService.configure(syncConfig)
      alert('✅ Configuración de sincronización guardada')
    } catch (error) {
      alert('❌ Error al guardar configuración: ' + error.message)
    }
  }

  const testConnection = async () => {
    if (!syncConfig.endpoint) {
      alert('❌ Ingrese un endpoint para probar la conexión')
      return
    }

    setLoading(true)
    try {
      // Simular prueba de conexión
      const testData = {
        test: true,
        timestamp: new Date().toISOString(),
        message: 'Test connection from Chacabanas NCF System'
      }

      // En producción, reemplazar con fetch real
      console.log('Testing connection to:', syncConfig.endpoint, testData)

      // Simular respuesta exitosa
      setTimeout(() => {
        setLastSyncResult({
          success: true,
          message: 'Conexión exitosa',
          responseTime: '150ms',
          status: 200
        })
        setLoading(false)
      }, 1000)

    } catch (error) {
      setLastSyncResult({
        success: false,
        message: 'Error de conexión: ' + error.message,
        status: 'ERROR'
      })
      setLoading(false)
    }
  }

  const manualSync = async () => {
    setLoading(true)
    try {
      const result = await syncService.syncData()
      setLastSyncResult(result)
      setSyncStatus(syncService.getStatus())
    } catch (error) {
      setLastSyncResult({
        success: false,
        message: 'Error en sincronización: ' + error.message
      })
    } finally {
      setLoading(false)
    }
  }

  const toggleSync = () => {
    const newConfig = { ...syncConfig, enabled: !syncConfig.enabled }
    setSyncConfig(newConfig)

    if (newConfig.enabled) {
      syncService.configure(newConfig)
    } else {
      syncService.configure({ ...newConfig, enabled: false })
    }
  }

  const formatInterval = (ms) => {
    const hours = Math.floor(ms / (1000 * 60 * 60))
    const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60))

    if (hours > 0) {
      return `${hours}h ${minutes}m`
    }
    return `${minutes}m`
  }

  return (
    <div className="row">
      <div className="col-12">
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">🔄 Sincronización NCF</h4>
            <p className="card-subtitle">Conexión con sistemas externos de facturación</p>
          </div>
          <div className="card-body">
            <div className="row">
              {/* Configuración de sincronización */}
              <div className="col-md-8">
                <div className="card">
                  <div className="card-header">
                    <h5 className="mb-0">⚙️ Configuración</h5>
                  </div>
                  <div className="card-body">
                    <div className="mb-3">
                      <div className="form-check form-switch">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id="syncEnabled"
                          checked={syncConfig.enabled}
                          onChange={toggleSync}
                        />
                        <label className="form-check-label" htmlFor="syncEnabled">
                          Habilitar sincronización automática
                        </label>
                      </div>
                    </div>

                    <div className="mb-3">
                      <label className="form-label">Endpoint API</label>
                      <input
                        type="url"
                        className="form-control"
                        placeholder="https://api.ejemplo.com/ncf/sync"
                        value={syncConfig.endpoint}
                        onChange={(e) => setSyncConfig({ ...syncConfig, endpoint: e.target.value })}
                      />
                      <small className="text-muted">
                        URL del endpoint que recibirá los datos de sincronización
                      </small>
                    </div>

                    <div className="mb-3">
                      <label className="form-label">API Key</label>
                      <input
                        type="password"
                        className="form-control"
                        placeholder="Tu API Key"
                        value={syncConfig.apiKey}
                        onChange={(e) => setSyncConfig({ ...syncConfig, apiKey: e.target.value })}
                      />
                      <small className="text-muted">
                        Clave de autenticación para el sistema externo
                      </small>
                    </div>

                    <div className="mb-3">
                      <label className="form-label">Intervalo de sincronización</label>
                      <select
                        className="form-select"
                        value={syncConfig.syncInterval}
                        onChange={(e) => setSyncConfig({ ...syncConfig, syncInterval: parseInt(e.target.value) })}
                      >
                        <option value={900000}>15 minutos</option>
                        <option value={1800000}>30 minutos</option>
                        <option value={3600000}>1 hora</option>
                        <option value={7200000}>2 horas</option>
                        <option value={14400000}>4 horas</option>
                        <option value={86400000}>24 horas</option>
                      </select>
                      <small className="text-muted">
                        Frecuencia de sincronización automática
                      </small>
                    </div>

                    <div className="d-flex gap-2">
                      <button
                        className="btn btn-primary"
                        onClick={saveSyncConfig}
                      >
                        💾 Guardar Configuración
                      </button>
                      <button
                        className="btn btn-outline-secondary"
                        onClick={testConnection}
                        disabled={loading || !syncConfig.endpoint}
                      >
                        {loading ? '⏳ Probando...' : '🔗 Probar Conexión'}
                      </button>
                      <button
                        className="btn btn-outline-success"
                        onClick={manualSync}
                        disabled={loading || !syncConfig.endpoint}
                      >
                        {loading ? '⏳ Sincronizando...' : '🔄 Sincronizar Ahora'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Estado de sincronización */}
              <div className="col-md-4">
                <div className="card">
                  <div className="card-header">
                    <h5 className="mb-0">📊 Estado</h5>
                  </div>
                  <div className="card-body">
                    <div className="mb-3">
                      <div className="d-flex justify-content-between align-items-center">
                        <span>Estado:</span>
                        <span className={`badge ${syncConfig.enabled ? 'bg-success' : 'bg-secondary'}`}>
                          {syncConfig.enabled ? 'Activo' : 'Inactivo'}
                        </span>
                      </div>
                    </div>

                    <div className="mb-3">
                      <div className="d-flex justify-content-between align-items-center">
                        <span>Intervalo:</span>
                        <span className="badge bg-info">
                          {formatInterval(syncConfig.syncInterval)}
                        </span>
                      </div>
                    </div>

                    <div className="mb-3">
                      <div className="d-flex justify-content-between align-items-center">
                        <span>Endpoint:</span>
                        <span className={`badge ${syncConfig.endpoint ? 'bg-success' : 'bg-warning'}`}>
                          {syncConfig.endpoint ? 'Configurado' : 'No configurado'}
                        </span>
                      </div>
                    </div>

                    <div className="mb-3">
                      <div className="d-flex justify-content-between align-items-center">
                        <span>API Key:</span>
                        <span className={`badge ${syncConfig.apiKey ? 'bg-success' : 'bg-warning'}`}>
                          {syncConfig.apiKey ? 'Configurada' : 'No configurada'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Resultado de última sincronización */}
                {lastSyncResult && (
                  <div className="card mt-3">
                    <div className="card-header">
                      <h6 className="mb-0">📋 Última Sincronización</h6>
                    </div>
                    <div className="card-body">
                      <div className={`alert ${lastSyncResult.success ? 'alert-success' : 'alert-danger'} mb-0`}>
                        <strong>{lastSyncResult.success ? '✅ Éxito' : '❌ Error'}</strong><br />
                        {lastSyncResult.message}
                        {lastSyncResult.responseTime && (
                          <div className="mt-1 small">
                            Tiempo de respuesta: {lastSyncResult.responseTime}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Información de sincronización */}
            <div className="row mt-4">
              <div className="col-12">
                <div className="card bg-light">
                  <div className="card-body">
                    <h6 className="mb-3">🔄 Información de Sincronización</h6>
                    <div className="row">
                      <div className="col-md-6">
                        <h6>Qué se sincroniza:</h6>
                        <ul className="small mb-0">
                          <li>Configuración NCF (rangos activos)</li>
                          <li>Lista de NCF usados</li>
                          <li>Facturas con NCF asignado</li>
                          <li>Estadísticas de uso</li>
                          <li>Estado del sistema</li>
                        </ul>
                      </div>
                      <div className="col-md-6">
                        <h6>Formatos soportados:</h6>
                        <ul className="small mb-0">
                          <li>REST API (JSON)</li>
                          <li>Webhooks</li>
                          <li>Batch processing</li>
                          <li>Real-time sync</li>
                          <li>Error handling y retry</li>
                        </ul>
                      </div>
                    </div>

                    <hr className="my-3" />

                    <div className="alert alert-info mb-0">
                      <strong>💡 Nota:</strong> La sincronización está actualmente en modo simulado.
                      Para activar la sincronización real, configure el endpoint de su sistema externo
                      y actualice la función <code>syncService.syncData()</code> en el archivo de servicios.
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

export default NCFSync
