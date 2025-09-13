import React, { useState, useEffect } from 'react'
import { notificationsService } from '@/utils/fiscalServices'

const NCFNotifications = () => {
  const [notifications, setNotifications] = useState([])
  const [alertsEnabled, setAlertsEnabled] = useState(true)
  const [alertThreshold, setAlertThreshold] = useState(25) // Porcentaje para alerta

  useEffect(() => {
    // Verificar estado de NCF al cargar
    checkNCFStatus()

    // Verificar cada 30 segundos
    const interval = setInterval(checkNCFStatus, 30000)

    return () => clearInterval(interval)
  }, [alertThreshold])

  const checkNCFStatus = () => {
    const alert = notificationsService.checkNCFRange()
    if (alert) {
      const newNotification = {
        id: Date.now(),
        ...alert,
        timestamp: new Date().toISOString(),
        read: false
      }

      setNotifications(prev => {
        // Evitar duplicados recientes (últimos 5 minutos)
        const recent = prev.filter(n =>
          new Date() - new Date(n.timestamp) < 5 * 60 * 1000 &&
          n.message === alert.message
        )

        if (recent.length === 0) {
          // Mostrar notificación en pantalla
          if (alertsEnabled) {
            notificationsService.showNotification(alert)
          }
          return [newNotification, ...prev].slice(0, 10) // Mantener últimas 10
        }
        return prev
      })
    }
  }

  const markAsRead = (id) => {
    setNotifications(prev =>
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    )
  }

  const clearAllNotifications = () => {
    setNotifications([])
  }

  const unreadCount = notifications.filter(n => !n.read).length

  return (
    <div className="row">
      <div className="col-12">
        <div className="card">
          <div className="card-header d-flex justify-content-between align-items-center">
            <div>
              <h4 className="card-title">
                📱 Notificaciones NCF
                {unreadCount > 0 && (
                  <span className="badge bg-danger ms-2">{unreadCount}</span>
                )}
              </h4>
              <p className="card-subtitle">Alertas y notificaciones del sistema de comprobantes fiscales</p>
            </div>
            <div className="d-flex gap-2">
              <button
                className="btn btn-outline-secondary btn-sm"
                onClick={checkNCFStatus}
              >
                🔄 Verificar Ahora
              </button>
              <button
                className="btn btn-outline-danger btn-sm"
                onClick={clearAllNotifications}
              >
                🗑️ Limpiar
              </button>
            </div>
          </div>
          <div className="card-body">
            {/* Configuración de alertas */}
            <div className="row mb-4">
              <div className="col-md-6">
                <div className="form-check form-switch">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id="alertsEnabled"
                    checked={alertsEnabled}
                    onChange={(e) => setAlertsEnabled(e.target.checked)}
                  />
                  <label className="form-check-label" htmlFor="alertsEnabled">
                    Habilitar notificaciones automáticas
                  </label>
                </div>
              </div>
              <div className="col-md-6">
                <label className="form-label">Umbral de alerta (%)</label>
                <input
                  type="number"
                  className="form-control"
                  value={alertThreshold}
                  onChange={(e) => setAlertThreshold(Math.max(1, Math.min(100, parseInt(e.target.value) || 25)))}
                  min="1"
                  max="100"
                />
                <small className="text-muted">
                  Alertar cuando queden menos del {alertThreshold}% de NCF disponibles
                </small>
              </div>
            </div>

            {/* Lista de notificaciones */}
            <div className="notifications-list">
              {notifications.length === 0 ? (
                <div className="text-center py-5 text-muted">
                  <div className="mb-3">
                    <i className="fas fa-bell-slash fa-3x"></i>
                  </div>
                  <h5>No hay notificaciones</h5>
                  <p>El sistema de NCF está funcionando correctamente</p>
                </div>
              ) : (
                <div className="list-group">
                  {notifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={`list-group-item ${!notification.read ? 'list-group-item-warning' : ''}`}
                    >
                      <div className="d-flex w-100 justify-content-between align-items-start">
                        <div className="flex-grow-1">
                          <div className="d-flex align-items-center mb-2">
                            <span className={`badge me-2 ${
                              notification.type === 'critical' ? 'bg-danger' :
                              notification.type === 'warning' ? 'bg-warning' : 'bg-info'
                            }`}>
                              {notification.type === 'critical' ? '🚨 CRÍTICO' :
                               notification.type === 'warning' ? '⚠️ ADVERTENCIA' : 'ℹ️ INFO'}
                            </span>
                            {!notification.read && (
                              <small className="text-primary fw-bold">NUEVO</small>
                            )}
                          </div>
                          <p className="mb-2">{notification.message}</p>
                          <p className="mb-1 text-muted small">
                            <strong>Acción recomendada:</strong> {notification.action}
                          </p>
                          <small className="text-muted">
                            {new Date(notification.timestamp).toLocaleString('es')}
                          </small>
                        </div>
                        <div className="ms-3">
                          {!notification.read && (
                            <button
                              className="btn btn-sm btn-outline-primary"
                              onClick={() => markAsRead(notification.id)}
                            >
                              ✓ Marcar como leído
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Información del sistema */}
            <div className="mt-4 p-3 bg-light rounded">
              <h6 className="mb-2">📊 Estado del Sistema NCF</h6>
              <div className="row text-center">
                <div className="col-md-3">
                  <div className="border rounded p-2">
                    <div className="h5 text-primary mb-0" id="total-ncf">-</div>
                    <small className="text-muted">Total NCF</small>
                  </div>
                </div>
                <div className="col-md-3">
                  <div className="border rounded p-2">
                    <div className="h5 text-success mb-0" id="used-ncf">-</div>
                    <small className="text-muted">Usados</small>
                  </div>
                </div>
                <div className="col-md-3">
                  <div className="border rounded p-2">
                    <div className="h5 text-warning mb-0" id="available-ncf">-</div>
                    <small className="text-muted">Disponibles</small>
                  </div>
                </div>
                <div className="col-md-3">
                  <div className="border rounded p-2">
                    <div className="h5 text-info mb-0" id="usage-percentage">-</div>
                    <small className="text-muted">% Usado</small>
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

export default NCFNotifications
