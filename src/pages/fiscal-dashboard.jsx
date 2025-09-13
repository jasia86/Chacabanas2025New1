import React, { useState } from 'react'
import FiscalReports from '@/components/fiscal/FiscalReports'
import NCFNotifications from '@/components/fiscal/NCFNotifications'
import NCFValidations from '@/components/fiscal/NCFValidations'
import NCFBackup from '@/components/fiscal/NCFBackup'
import NCFSync from '@/components/fiscal/NCFSync'

const FiscalDashboard = () => {
  const [activeTab, setActiveTab] = useState('reports')

  const tabs = [
    { id: 'reports', label: '📊 Reportes', component: FiscalReports },
    { id: 'notifications', label: '📱 Notificaciones', component: NCFNotifications },
    { id: 'validations', label: '📋 Validaciones', component: NCFValidations },
    { id: 'backup', label: '💾 Respaldo', component: NCFBackup },
    { id: 'sync', label: '🔄 Sincronización', component: NCFSync }
  ]

  const ActiveComponent = tabs.find(tab => tab.id === activeTab)?.component || FiscalReports

  return (
    <div className="container-fluid">
      <div className="row">
        <div className="col-12">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">🏛️ Centro Fiscal NCF</h3>
              <p className="card-subtitle">Sistema completo de gestión fiscal y comprobantes</p>
            </div>
            <div className="card-body">
              {/* Navegación por pestañas */}
              <ul className="nav nav-tabs" role="tablist">
                {tabs.map((tab) => (
                  <li key={tab.id} className="nav-item" role="presentation">
                    <button
                      className={`nav-link ${activeTab === tab.id ? 'active' : ''}`}
                      onClick={() => setActiveTab(tab.id)}
                      type="button"
                      role="tab"
                    >
                      {tab.label}
                    </button>
                  </li>
                ))}
              </ul>

              {/* Contenido de la pestaña activa */}
              <div className="tab-content mt-4">
                <div className="tab-pane fade show active" role="tabpanel">
                  <ActiveComponent />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Información del sistema */}
      <div className="row mt-4">
        <div className="col-12">
          <div className="card bg-gradient-primary text-white">
            <div className="card-body">
              <div className="row text-center">
                <div className="col-md-3">
                  <h4 className="mb-0">📊</h4>
                  <h6>Reportes Fiscales</h6>
                  <small>Resúmenes mensuales y anuales</small>
                </div>
                <div className="col-md-3">
                  <h4 className="mb-0">📱</h4>
                  <h6>Notificaciones</h6>
                  <small>Alertas automáticas del sistema</small>
                </div>
                <div className="col-md-3">
                  <h4 className="mb-0">📋</h4>
                  <h6>Validaciones</h6>
                  <small>Verificación RNC y NCF</small>
                </div>
                <div className="col-md-3">
                  <h4 className="mb-0">💾</h4>
                  <h6>Respaldo</h6>
                  <small>Protección de datos fiscales</small>
                </div>
              </div>
              <hr />
              <div className="text-center">
                <h5>🔄 Sincronización con Sistemas Externos</h5>
                <p className="mb-0">Conecte con su software de contabilidad y sistemas DGII</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default FiscalDashboard
