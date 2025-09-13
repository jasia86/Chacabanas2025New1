import React, { useState, useEffect } from 'react'
import { backupService } from '@/utils/fiscalServices'

const NCFBackup = () => {
  const [backups, setBackups] = useState([])
  const [loading, setLoading] = useState(false)
  const [lastBackup, setLastBackup] = useState(null)
  const [autoBackupEnabled, setAutoBackupEnabled] = useState(false)
  const [autoBackupInterval, setAutoBackupInterval] = useState(24) // horas

  useEffect(() => {
    loadBackups()
    loadSettings()
  }, [])

  const loadBackups = () => {
    const backupList = backupService.listBackups()
    setBackups(backupList)
  }

  const loadSettings = () => {
    try {
      const settings = JSON.parse(localStorage.getItem('backupSettings') || '{}')
      setAutoBackupEnabled(settings.enabled || false)
      setAutoBackupInterval(settings.interval || 24)
      setLastBackup(settings.lastBackup || null)
    } catch (error) {
      console.error('Error loading backup settings:', error)
    }
  }

  const saveSettings = () => {
    const settings = {
      enabled: autoBackupEnabled,
      interval: autoBackupInterval,
      lastBackup: lastBackup
    }
    localStorage.setItem('backupSettings', JSON.stringify(settings))
  }

  const createBackup = async () => {
    setLoading(true)
    try {
      const result = backupService.createBackup()
      if (result.success) {
        setLastBackup(new Date().toISOString())
        saveSettings()
        loadBackups()
        alert('✅ Respaldo creado exitosamente')
      } else {
        alert('❌ Error al crear respaldo: ' + result.message)
      }
    } catch (error) {
      alert('❌ Error al crear respaldo: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const restoreBackup = async (backupId) => {
    if (!confirm('¿Está seguro de restaurar este respaldo? Esto sobrescribirá la configuración actual.')) {
      return
    }

    setLoading(true)
    try {
      const result = backupService.restoreBackup(backupId)
      if (result.success) {
        alert('✅ Respaldo restaurado exitosamente')
        // Recargar la página para aplicar cambios
        window.location.reload()
      } else {
        alert('❌ Error al restaurar respaldo: ' + result.message)
      }
    } catch (error) {
      alert('❌ Error al restaurar respaldo: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const exportBackup = (backupId) => {
    const exportData = backupService.exportBackup(backupId)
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

  const deleteBackup = (backupId) => {
    if (!confirm('¿Está seguro de eliminar este respaldo?')) {
      return
    }

    try {
      const currentBackups = JSON.parse(localStorage.getItem('ncfBackups') || '[]')
      const filteredBackups = currentBackups.filter(b => b.timestamp !== backupId)
      localStorage.setItem('ncfBackups', JSON.stringify(filteredBackups))
      loadBackups()
      alert('✅ Respaldo eliminado exitosamente')
    } catch (error) {
      alert('❌ Error al eliminar respaldo: ' + error.message)
    }
  }

  const toggleAutoBackup = () => {
    setAutoBackupEnabled(!autoBackupEnabled)
    setTimeout(saveSettings, 100)
  }

  return (
    <div className="row">
      <div className="col-12">
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">💾 Sistema de Respaldo NCF</h4>
            <p className="card-subtitle">Gestión de respaldos de configuración y datos fiscales</p>
          </div>
          <div className="card-body">
            {/* Configuración de respaldo automático */}
            <div className="row mb-4">
              <div className="col-md-6">
                <div className="card">
                  <div className="card-header">
                    <h5 className="mb-0">⚙️ Configuración de Respaldo</h5>
                  </div>
                  <div className="card-body">
                    <div className="mb-3">
                      <div className="form-check form-switch">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id="autoBackup"
                          checked={autoBackupEnabled}
                          onChange={toggleAutoBackup}
                        />
                        <label className="form-check-label" htmlFor="autoBackup">
                          Habilitar respaldo automático
                        </label>
                      </div>
                    </div>

                    <div className="mb-3">
                      <label className="form-label">Intervalo de respaldo (horas)</label>
                      <input
                        type="number"
                        className="form-control"
                        value={autoBackupInterval}
                        onChange={(e) => setAutoBackupInterval(Math.max(1, parseInt(e.target.value) || 24))}
                        min="1"
                        max="168"
                        disabled={!autoBackupEnabled}
                      />
                      <small className="text-muted">
                        Cada {autoBackupInterval} horas se creará un respaldo automáticamente
                      </small>
                    </div>

                    <button
                      className="btn btn-primary"
                      onClick={createBackup}
                      disabled={loading}
                    >
                      {loading ? '⏳ Creando...' : '💾 Crear Respaldo Manual'}
                    </button>
                  </div>
                </div>
              </div>

              <div className="col-md-6">
                <div className="card">
                  <div className="card-header">
                    <h5 className="mb-0">📊 Estado del Sistema</h5>
                  </div>
                  <div className="card-body">
                    <div className="row text-center">
                      <div className="col-6">
                        <div className="border rounded p-3">
                          <div className="h4 text-primary mb-0">{backups.length}</div>
                          <small className="text-muted">Respaldos Totales</small>
                        </div>
                      </div>
                      <div className="col-6">
                        <div className="border rounded p-3">
                          <div className="h4 text-success mb-0">
                            {lastBackup ? new Date(lastBackup).toLocaleDateString('es') : 'Nunca'}
                          </div>
                          <small className="text-muted">Último Respaldo</small>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <span>Estado del respaldo automático:</span>
                        <span className={`badge ${autoBackupEnabled ? 'bg-success' : 'bg-secondary'}`}>
                          {autoBackupEnabled ? 'Activado' : 'Desactivado'}
                        </span>
                      </div>
                      {autoBackupEnabled && (
                        <small className="text-muted">
                          Próximo respaldo: Cada {autoBackupInterval} horas
                        </small>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Lista de respaldos */}
            <div className="card">
              <div className="card-header">
                <h5 className="mb-0">📁 Respaldos Disponibles</h5>
              </div>
              <div className="card-body">
                {backups.length === 0 ? (
                  <div className="text-center py-5 text-muted">
                    <div className="mb-3">
                      <i className="fas fa-database fa-3x"></i>
                    </div>
                    <h5>No hay respaldos</h5>
                    <p>Cree su primer respaldo para proteger la configuración NCF</p>
                  </div>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-striped">
                      <thead>
                        <tr>
                          <th>Fecha y Hora</th>
                          <th>Estado Configuración</th>
                          <th>Facturas NCF</th>
                          <th>Acciones</th>
                        </tr>
                      </thead>
                      <tbody>
                        {backups.map((backup, index) => (
                          <tr key={index}>
                            <td>
                              <div>
                                <strong>{backup.date}</strong>
                              </div>
                              <small className="text-muted">
                                {new Date(backup.id).toLocaleTimeString('es')}
                              </small>
                            </td>
                            <td>
                              <span className={`badge ${backup.configStatus === 'active' ? 'bg-success' : 'bg-warning'}`}>
                                {backup.configStatus === 'active' ? 'Activo' : 'Inactivo'}
                              </span>
                            </td>
                            <td>
                              <span className="badge bg-info">{backup.ncfInvoices}</span>
                            </td>
                            <td>
                              <div className="btn-group btn-group-sm">
                                <button
                                  className="btn btn-outline-primary"
                                  onClick={() => restoreBackup(backup.id)}
                                  title="Restaurar"
                                >
                                  🔄
                                </button>
                                <button
                                  className="btn btn-outline-secondary"
                                  onClick={() => exportBackup(backup.id)}
                                  title="Exportar"
                                >
                                  📤
                                </button>
                                <button
                                  className="btn btn-outline-danger"
                                  onClick={() => deleteBackup(backup.id)}
                                  title="Eliminar"
                                >
                                  🗑️
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>

            {/* Información de respaldo */}
            <div className="mt-4 p-3 bg-light rounded">
              <h6 className="mb-3">🛡️ Información de Respaldo</h6>
              <div className="row">
                <div className="col-md-6">
                  <h6>Qué se respalda:</h6>
                  <ul className="small mb-0">
                    <li>Configuración NCF (rangos, estado)</li>
                    <li>Lista de NCF usados</li>
                    <li>Facturas con NCF asignado</li>
                    <li>Configuración de sincronización</li>
                  </ul>
                </div>
                <div className="col-md-6">
                  <h6>Recomendaciones:</h6>
                  <ul className="small mb-0">
                    <li>Crear respaldo antes de cambios importantes</li>
                    <li>Exportar respaldos regularmente</li>
                    <li>Mantener al menos 5 respaldos recientes</li>
                    <li>Verificar respaldos periódicamente</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default NCFBackup
