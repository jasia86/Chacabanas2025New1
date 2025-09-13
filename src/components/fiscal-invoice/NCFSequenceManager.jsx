import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ResetNCFButton from './ResetNCFButton';
import NCFDiagnostic from './NCFDiagnostic';
import { validateNCFRange } from './utils/ncfHelpers';

const NCFSequenceManager = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [ncfRanges, setNcfRanges] = useState([]);
    const [formData, setFormData] = useState({
        type: 'B01',
        prefix: 'B01',
        from: '',
        to: '',
        validFrom: '',
        validTo: '',
        branch: 'Principal',
        subtitle: 'Con valor fiscal'
    });

    useEffect(() => {
        // Cargar los rangos de NCF guardados
        try {
            const savedRanges = JSON.parse(localStorage.getItem('ncfRanges')) || [];
            setNcfRanges(savedRanges);
            
            // Establecer fechas por defecto
            const today = new Date();
            const nextYear = new Date();
            nextYear.setFullYear(today.getFullYear() + 1);
            
            setFormData(prev => ({
                ...prev,
                validFrom: today.toISOString().split('T')[0],
                validTo: nextYear.toISOString().split('T')[0],
                from: '00000001' // Valor predeterminado para el campo "desde"
            }));
        } catch (e) {
            console.error('Error loading NCF ranges:', e);
        }
    }, []);
    
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value
        });
        
        // Si el tipo cambia, actualizar también el prefijo
        if (name === 'type') {
            setFormData(prev => ({
                ...prev,
                prefix: value
            }));
        }
    };

    const handleSave = () => {
        if (!formData.from || !formData.to) {
            setError('Por favor complete los campos de rango (desde/hasta)');
            return;
        }
        
        if (!formData.validFrom || !formData.validTo) {
            setError('Por favor ingrese las fechas de vigencia');
            return;
        }
        
        // Validar el rango utilizando la función de utilidad
        const rangeValidation = validateNCFRange({
            from: formData.from,
            to: formData.to
        });
        
        if (!rangeValidation.valid) {
            setError(rangeValidation.message);
            return;
        }
        
        // Mostrar información para depuración
        console.log('Validando rango:', { 
            from: formData.from, 
            to: formData.to,
            fromNum: Number(formData.from),
            toNum: Number(formData.to)
        });

        setLoading(true);
        try {
            // Crear nuevo rango de NCF
            const newRange = {
                id: Date.now(),
                type: formData.type,
                prefix: formData.prefix,
                from: formData.from,
                to: formData.to,
                current: formData.from, // Comenzar desde el primer número
                validFrom: formData.validFrom,
                validTo: formData.validTo,
                branch: formData.branch,
                subtitle: formData.subtitle,
                isActive: true,
                createdAt: new Date().toISOString()
            };
            
            // Guardar el nuevo rango
            const updatedRanges = [...ncfRanges, newRange];
            localStorage.setItem('ncfRanges', JSON.stringify(updatedRanges));
            setNcfRanges(updatedRanges);
            
            // Establecer la secuencia actual para usar en la generación de facturas
            localStorage.setItem('activeNcfRange', JSON.stringify(newRange));
            
            setSuccess('Secuencia de NCF creada correctamente');
            setError('');
            
            // Limpiar formulario
            setFormData({
                type: 'B01',
                prefix: 'B01',
                from: '00000001',
                to: '',
                validFrom: formData.validFrom,
                validTo: formData.validTo,
                branch: 'Principal',
                subtitle: 'Con valor fiscal'
            });
            
            // Quitar mensaje de éxito después de 3 segundos
            setTimeout(() => {
                setSuccess('');
            }, 3000);
        } catch (e) {
            setError('Error al guardar la secuencia de NCF');
        } finally {
            setLoading(false);
        }
    };
    
    const handleActivateRange = (rangeId) => {
        const rangeToActivate = ncfRanges.find(range => range.id === rangeId);
        if (rangeToActivate) {
            // Actualizar rangos - desactivar todos y activar solo el seleccionado
            const updatedRanges = ncfRanges.map(range => ({
                ...range,
                isActive: range.id === rangeId
            }));
            
            localStorage.setItem('ncfRanges', JSON.stringify(updatedRanges));
            localStorage.setItem('activeNcfRange', JSON.stringify(rangeToActivate));
            setNcfRanges(updatedRanges);
            setSuccess('Rango de NCF activado correctamente');
            
            setTimeout(() => {
                setSuccess('');
            }, 3000);
        }
    };
    
    const handleDeleteRange = (rangeId) => {
        if (window.confirm('¿Está seguro de eliminar este rango de NCF? Esta acción no se puede deshacer.')) {
            const updatedRanges = ncfRanges.filter(range => range.id !== rangeId);
            localStorage.setItem('ncfRanges', JSON.stringify(updatedRanges));
            setNcfRanges(updatedRanges);
            
            // Si se elimina el rango activo, activar el primero de la lista o limpiar
            const activeRange = JSON.parse(localStorage.getItem('activeNcfRange') || 'null');
            if (activeRange && activeRange.id === rangeId) {
                if (updatedRanges.length > 0) {
                    localStorage.setItem('activeNcfRange', JSON.stringify(updatedRanges[0]));
                } else {
                    localStorage.removeItem('activeNcfRange');
                }
            }
            
            setSuccess('Rango de NCF eliminado correctamente');
            setTimeout(() => {
                setSuccess('');
            }, 3000);
        }
    };

    return (
        <>
            <div className="col-12 mb-4">
                <div className="card">
                    <div className="card-header">
                        <h4 className="mb-0">Agregar Nuevo NCF</h4>
                    </div>
                    <div className="card-body">
                        {error && (
                            <div className="alert alert-danger" role="alert">
                                {error}
                            </div>
                        )}
                        
                        {success && (
                            <div className="alert alert-success" role="alert">
                                {success}
                            </div>
                        )}
                    
                        <div className="row">
                            <div className="col-md-6 mb-3">
                                <label className="form-label">Tipo de Comprobante: <span className="text-danger">*</span></label>
                                <select 
                                    className="form-select" 
                                    name="type" 
                                    value={formData.type} 
                                    onChange={handleInputChange}
                                    required
                                >
                                    <option value="B01">Crédito Fiscal</option>
                                    <option value="B02">Consumidor Final</option>
                                    <option value="B14">Regímenes Especiales</option>
                                    <option value="B15">Gubernamentales</option>
                                </select>
                            </div>
                            
                            <div className="col-md-6 mb-3">
                                <label className="form-label">Numeración:</label>
                                <input 
                                    type="text" 
                                    className="form-control" 
                                    name="prefix" 
                                    value={formData.prefix} 
                                    readOnly
                                />
                            </div>
                            
                            <div className="col-md-6 mb-3">
                                <label className="form-label">Desde: <span className="text-danger">*</span></label>
                                <input 
                                    type="text" 
                                    className="form-control" 
                                    name="from" 
                                    value={formData.from} 
                                    onChange={handleInputChange}
                                    placeholder="00000001"
                                    pattern="[0-9]+"
                                    title="Ingrese solo números"
                                    required
                                />
                                <small className="text-muted">Solo números, sin letras ni prefijos</small>
                            </div>
                            
                            <div className="col-md-6 mb-3">
                                <label className="form-label">Número final: <span className="text-danger">*</span></label>
                                <input 
                                    type="text" 
                                    className="form-control" 
                                    name="to" 
                                    value={formData.to} 
                                    onChange={handleInputChange}
                                    placeholder="99999999"
                                    pattern="[0-9]+"
                                    title="Ingrese solo números"
                                    required
                                />
                                <small className="text-muted">Solo números, sin letras ni prefijos</small>
                            </div>
                            
                            <div className="col-md-6 mb-3">
                                <label className="form-label">Vigencia desde: <span className="text-danger">*</span></label>
                                <input 
                                    type="date" 
                                    className="form-control" 
                                    name="validFrom" 
                                    value={formData.validFrom} 
                                    onChange={handleInputChange}
                                    required
                                />
                            </div>
                            
                            <div className="col-md-6 mb-3">
                                <label className="form-label">Vigencia hasta: <span className="text-danger">*</span></label>
                                <input 
                                    type="date" 
                                    className="form-control" 
                                    name="validTo" 
                                    value={formData.validTo} 
                                    onChange={handleInputChange}
                                    required
                                />
                            </div>
                            
                            <div className="col-md-6 mb-3">
                                <label className="form-label">Subtítulo de factura:</label>
                                <input 
                                    type="text" 
                                    className="form-control" 
                                    name="subtitle" 
                                    value={formData.subtitle} 
                                    onChange={handleInputChange}
                                    placeholder="Con valor fiscal"
                                />
                            </div>
                            
                            <div className="col-md-6 mb-3">
                                <label className="form-label">Sucursal: <span className="text-danger">*</span></label>
                                <input 
                                    type="text" 
                                    className="form-control" 
                                    name="branch" 
                                    value={formData.branch} 
                                    onChange={handleInputChange}
                                    placeholder="Principal"
                                    required
                                />
                            </div>
                            
                            <div className="col-12 mt-3">
                                <button 
                                    className="btn btn-primary" 
                                    onClick={handleSave} 
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                            Guardando...
                                        </>
                                    ) : 'Generar'}
                                </button>
                                
                                <button 
                                    className="btn btn-light ms-2" 
                                    onClick={() => navigate('/fiscal-invoice/list')}
                                >
                                    Cancelar
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            <div className="col-12">
                <div className="card">
                    <div className="card-header d-flex justify-content-between align-items-center">
                        <h4 className="mb-0">Secuencias NCF Registradas</h4>
                        <div className="d-flex gap-2">
                            <NCFDiagnostic />
                            <ResetNCFButton />
                        </div>
                    </div>
                    <div className="card-body">
                        {ncfRanges.length === 0 ? (
                            <div className="text-center py-4">
                                <p className="text-muted">No hay secuencias NCF registradas.</p>
                            </div>
                        ) : (
                            <div className="table-responsive">
                                <table className="table table-bordered table-hover">
                                    <thead className="table-light">
                                        <tr>
                                            <th>Tipo</th>
                                            <th>Rango</th>
                                            <th>Último Utilizado</th>
                                            <th>Vigencia</th>
                                            <th>Sucursal</th>
                                            <th>Estado</th>
                                            <th>Acciones</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {ncfRanges.map((range) => (
                                            <tr key={range.id} className={range.isActive ? 'table-primary' : ''}>
                                                <td>{range.type}</td>
                                                <td>
                                                    {range.prefix}{range.from} - {range.prefix}{range.to}
                                                    <br/>
                                                    <small className="text-muted">
                                                        Núm: {range.from} - {range.to}
                                                    </small>
                                                </td>
                                                <td>
                                                    {range.prefix}{range.current}
                                                    <br/>
                                                    <small className="text-muted">
                                                        Próximo: {parseInt(range.current) + 1}
                                                    </small>
                                                </td>
                                                <td>
                                                    {new Date(range.validFrom).toLocaleDateString()} - {new Date(range.validTo).toLocaleDateString()}
                                                </td>
                                                <td>{range.branch}</td>
                                                <td>
                                                    {range.isActive ? (
                                                        <span className="badge bg-success">Activo</span>
                                                    ) : (
                                                        <span className="badge bg-secondary">Inactivo</span>
                                                    )}
                                                </td>
                                                <td>
                                                    {!range.isActive && (
                                                        <button 
                                                            className="btn btn-sm btn-outline-primary me-1" 
                                                            onClick={() => handleActivateRange(range.id)}
                                                        >
                                                            <i className="feather-check"></i> Activar
                                                        </button>
                                                    )}
                                                    <button 
                                                        className="btn btn-sm btn-outline-danger"
                                                        onClick={() => handleDeleteRange(range.id)}
                                                    >
                                                        <i className="feather-trash-2"></i>
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                        
                        <div className="mt-4">
                            <h5>Información sobre NCF</h5>
                            <p className="text-muted">
                                Los Números de Comprobante Fiscal (NCF) son una secuencia alfanumérica que identifica
                                los comprobantes fiscales autorizados por la Dirección General de Impuestos Internos (DGII).
                            </p>
                            <div className="row">
                                <div className="col-md-6">
                                    <ul className="mb-0">
                                        <li><strong>B01:</strong> Facturas que Generan Crédito Fiscal</li>
                                        <li><strong>B02:</strong> Facturas a Consumidores Finales</li>
                                    </ul>
                                </div>
                                <div className="col-md-6">
                                    <ul className="mb-0">
                                        <li><strong>B14:</strong> Comprobantes para Regímenes Especiales</li>
                                        <li><strong>B15:</strong> Comprobantes Gubernamentales</li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default NCFSequenceManager;
