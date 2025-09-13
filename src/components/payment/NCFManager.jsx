import React, { useState, useEffect } from 'react'
import ncfService from '@/utils/ncfService'
import topTost from '@/utils/topTost'

const NCFManager = () => {
    const [config, setConfig] = useState({
        tipo: 'B01',
        inicio: '',
        fin: '',
        actual: '',
        activo: false,
        descripcion: ''
    })

    const [stats, setStats] = useState({})
    const [isLoading, setIsLoading] = useState(false)
    const [showAdvanced, setShowAdvanced] = useState(false)

    useEffect(() => {
        loadNCFConfig()
    }, [])

    const loadNCFConfig = () => {
        const currentConfig = ncfService.getNCFConfig()
        setConfig(currentConfig)
        setStats(ncfService.getNCFStats())
    }

    const handleSave = async () => {
        setIsLoading(true)
        try {
            // Validaciones
            if (config.activo) {
                if (!config.inicio || !config.fin) {
                    throw new Error('Debe especificar inicio y fin del rango')
                }

                if (!ncfService.validateNCFFormat(config.inicio) || !ncfService.validateNCFFormat(config.fin)) {
                    throw new Error('Formato de NCF inválido. Debe ser TIPO + 8 dígitos (ej: B0100000001)')
                }
            }

            await ncfService.saveNCFConfig(config)
            topTost({ title: 'Configuración NCF guardada', icon: 'success' })
            loadNCFConfig()
        } catch (error) {
            topTost({ title: error.message, icon: 'error' })
        } finally {
            setIsLoading(false)
        }
    }

    const handleReset = async () => {
        if (!confirm('¿Está seguro de resetear toda la configuración NCF? Esto eliminará todos los datos.')) {
            return
        }

        setIsLoading(true)
        try {
            await ncfService.resetNCFConfig()
            topTost({ title: 'Configuración NCF reseteada', icon: 'success' })
            loadNCFConfig()
        } catch (error) {
            topTost({ title: 'Error al resetear configuración', icon: 'error' })
        } finally {
            setIsLoading(false)
        }
    }

    const generateSampleNCF = (tipo, numero) => {
        return `${tipo}${numero.toString().padStart(8, '0')}`
    }

    return (
        <div className="col-lg-12">
            <div className="card">
                <div className="card-header d-flex justify-content-between align-items-center">
                    <h5 className="mb-0">Gestión de NCF (Comprobante Fiscal)</h5>
                    <button
                        className="btn btn-sm btn-outline-secondary"
                        onClick={() => setShowAdvanced(!showAdvanced)}
                    >
                        {showAdvanced ? 'Ocultar' : 'Mostrar'} Avanzado
                    </button>
                </div>
                <div className="card-body">
                    {/* Estadísticas */}
                    <div className="row g-4 mb-4">
                        <div className="col-lg-3">
                            <div className="p-3 border border-dashed rounded text-center">
                                <div className="fs-12 text-muted mb-1">Estado</div>
                                <h4 className={`fw-bold mb-0 ${config.activo ? 'text-success' : 'text-warning'}`}>
                                    {config.activo ? 'Activo' : 'Inactivo'}
                                </h4>
                            </div>
                        </div>
                        <div className="col-lg-3">
                            <div className="p-3 border border-dashed rounded text-center">
                                <div className="fs-12 text-muted mb-1">Total NCF</div>
                                <h4 className="fw-bold text-primary">{stats.total || 0}</h4>
                            </div>
                        </div>
                        <div className="col-lg-3">
                            <div className="p-3 border border-dashed rounded text-center">
                                <div className="fs-12 text-muted mb-1">Usados</div>
                                <h4 className="fw-bold text-danger">{stats.usados || 0}</h4>
                            </div>
                        </div>
                        <div className="col-lg-3">
                            <div className="p-3 border border-dashed rounded text-center">
                                <div className="fs-12 text-muted mb-1">Disponibles</div>
                                <h4 className="fw-bold text-success">{stats.disponibles || 0}</h4>
                            </div>
                        </div>
                    </div>

                    {/* Barra de progreso */}
                    {config.activo && stats.total > 0 && (
                        <div className="mb-4">
                            <div className="d-flex justify-content-between align-items-center mb-2">
                                <span className="fs-12 text-muted">Progreso del rango</span>
                                <span className="fs-12 fw-bold">{stats.porcentajeUsado}% usado</span>
                            </div>
                            <div className="progress" style={{ height: '8px' }}>
                                <div
                                    className={`progress-bar ${stats.porcentajeUsado > 80 ? 'bg-danger' : stats.porcentajeUsado > 60 ? 'bg-warning' : 'bg-success'}`}
                                    style={{ width: `${stats.porcentajeUsado}%` }}
                                ></div>
                            </div>
                        </div>
                    )}

                    {/* Formulario de configuración */}
                    <div className="row g-3">
                        <div className="col-lg-6">
                            <div className="form-check form-switch mb-3">
                                <input
                                    className="form-check-input"
                                    type="checkbox"
                                    id="ncfActivo"
                                    checked={config.activo}
                                    onChange={(e) => setConfig({ ...config, activo: e.target.checked })}
                                />
                                <label className="form-check-label fw-bold" htmlFor="ncfActivo">
                                    Habilitar NCF en facturas
                                </label>
                            </div>
                        </div>

                        <div className="col-lg-6">
                            <label className="form-label">Tipo de NCF</label>
                            <select
                                className="form-control"
                                value={config.tipo}
                                onChange={(e) => setConfig({ ...config, tipo: e.target.value })}
                            >
                                <option value="B01">B01 - B01 (Factura de Crédito Fiscal)</option>
                                <option value="B02">B02 - B02 (Factura de Consumo)</option>
                                <option value="B03">B03 - B03 (Nota de Débito)</option>
                                <option value="B04">B04 - B04 (Nota de Crédito)</option>
                                <option value="B11">B11 - B11 (Factura de Gubernamental)</option>
                                <option value="B12">B12 - B12 (Factura para Exportaciones)</option>
                                <option value="B13">B13 - B13 (Factura de Importación)</option>
                                <option value="B14">B14 - B14 (Factura de Zona Franca)</option>
                                <option value="B15">B15 - B15 (Factura de ITBIS diferido)</option>
                            </select>
                        </div>

                        <div className="col-lg-6">
                            <label className="form-label">NCF Inicial</label>
                            <input
                                type="text"
                                className="form-control"
                                placeholder={`${config.tipo}00000001`}
                                value={config.inicio}
                                onChange={(e) => setConfig({ ...config, inicio: e.target.value.toUpperCase() })}
                                disabled={!config.activo}
                            />
                            <div className="form-text">
                                Ejemplo: {generateSampleNCF(config.tipo, 1)}
                            </div>
                        </div>

                        <div className="col-lg-6">
                            <label className="form-label">NCF Final</label>
                            <input
                                type="text"
                                className="form-control"
                                placeholder={`${config.tipo}99999999`}
                                value={config.fin}
                                onChange={(e) => setConfig({ ...config, fin: e.target.value.toUpperCase() })}
                                disabled={!config.activo}
                            />
                            <div className="form-text">
                                Ejemplo: {generateSampleNCF(config.tipo, 99999999)}
                            </div>
                        </div>

                        <div className="col-lg-12">
                            <label className="form-label">Descripción (Opcional)</label>
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Descripción del rango de NCF"
                                value={config.descripcion}
                                onChange={(e) => setConfig({ ...config, descripcion: e.target.value })}
                            />
                        </div>
                    </div>

                    {/* Información del NCF actual */}
                    {config.activo && config.actual && (
                        <div className="mt-4 p-3 bg-light rounded">
                            <h6 className="mb-2">Próximo NCF disponible:</h6>
                            <div className="d-flex align-items-center gap-2">
                                <span className="badge bg-primary fs-6 px-3 py-2">{config.actual}</span>
                                <small className="text-muted">
                                    Este será el próximo NCF asignado automáticamente
                                </small>
                            </div>
                        </div>
                    )}

                    {/* Opciones avanzadas */}
                    {showAdvanced && (
                        <div className="mt-4 p-3 border rounded">
                            <h6 className="mb-3 text-warning">⚠️ Opciones Avanzadas</h6>
                            <div className="alert alert-warning">
                                <strong>Advertencia:</strong> Estas opciones pueden afectar el funcionamiento del sistema.
                                Use con precaución.
                            </div>

                            <div className="d-flex gap-2">
                                <button
                                    className="btn btn-outline-danger"
                                    onClick={handleReset}
                                    disabled={isLoading}
                                >
                                    Resetear Configuración
                                </button>
                                <button
                                    className="btn btn-outline-info"
                                    onClick={loadNCFConfig}
                                    disabled={isLoading}
                                >
                                    Recargar Datos
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Botones de acción */}
                    <div className="mt-4 d-flex gap-2">
                        <button
                            className="btn btn-primary"
                            onClick={handleSave}
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <>
                                    <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                                    Guardando...
                                </>
                            ) : (
                                'Guardar Configuración'
                            )}
                        </button>
                    </div>

                    {/* Información adicional */}
                    <div className="mt-4 p-3 bg-info bg-opacity-10 rounded">
                        <h6 className="mb-2">ℹ️ Información sobre NCF</h6>
                        <ul className="mb-0 small">
                            <li>Los NCF son números únicos asignados por la DGII (Dirección General de Impuestos Internos)</li>
                            <li>Deben ser de 8 dígitos precedidos por un tipo (B01, B02, etc.)</li>
                            <li>Una vez usado un NCF, no puede reutilizarse</li>
                            <li>El sistema asigna automáticamente el siguiente NCF disponible</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default NCFManager
