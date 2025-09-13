import React, { useState } from 'react';
import { getNcfDiagnostic } from './utils/ncfHelpers';

const NCFDiagnostic = () => {
    const [diagnostic, setDiagnostic] = useState(null);
    const [isOpen, setIsOpen] = useState(false);
    
    const runDiagnostic = () => {
        const result = getNcfDiagnostic();
        setDiagnostic(result);
        setIsOpen(true);
    };
    
    return (
        <>
            <button 
                type="button" 
                className="btn btn-sm btn-info"
                onClick={runDiagnostic}
                title="Diagnosticar configuración NCF"
            >
                <i className="feather-help-circle me-1"></i> Diagnosticar NCF
            </button>
            
            {isOpen && diagnostic && (
                <div className="modal fade show" style={{display: 'block', backgroundColor: 'rgba(0,0,0,0.5)'}} tabIndex="-1">
                    <div className="modal-dialog modal-dialog-centered modal-lg">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title">Diagnóstico de Configuración NCF</h5>
                                <button type="button" className="btn-close" onClick={() => setIsOpen(false)}></button>
                            </div>
                            <div className="modal-body">
                                {diagnostic.error ? (
                                    <div className="alert alert-danger">
                                        <strong>Error:</strong> {diagnostic.message}
                                    </div>
                                ) : (
                                    <>
                                        <div className="mb-3">
                                            <h6>Estado General</h6>
                                            <ul className="list-unstyled">
                                                <li><strong>Rango Activo:</strong> {diagnostic.hasActiveRange ? 'Sí' : 'No'}</li>
                                                <li><strong>Total Rangos Configurados:</strong> {diagnostic.rangesCount}</li>
                                            </ul>
                                        </div>
                                        
                                        {diagnostic.hasActiveRange && (
                                            <div className="mb-3">
                                                <h6>Detalles del Rango Activo</h6>
                                                <div className="table-responsive">
                                                    <table className="table table-sm table-bordered">
                                                        <tbody>
                                                            <tr>
                                                                <th>Tipo</th>
                                                                <td>{diagnostic.activeRange.type}</td>
                                                            </tr>
                                                            <tr>
                                                                <th>Prefijo</th>
                                                                <td>{diagnostic.activeRange.prefix}</td>
                                                            </tr>
                                                            <tr>
                                                                <th>Valor inicial</th>
                                                                <td>{diagnostic.activeRange.from}</td>
                                                            </tr>
                                                            <tr>
                                                                <th>Valor final</th>
                                                                <td>{diagnostic.activeRange.to}</td>
                                                            </tr>
                                                            <tr>
                                                                <th>Valor actual</th>
                                                                <td>{diagnostic.activeRange.current}</td>
                                                            </tr>
                                                            <tr>
                                                                <th>Como números</th>
                                                                <td>
                                                                    {Number(diagnostic.activeRange.from)} - 
                                                                    {Number(diagnostic.activeRange.current)} - 
                                                                    {Number(diagnostic.activeRange.to)}
                                                                </td>
                                                            </tr>
                                                            <tr>
                                                                <th>Vigencia</th>
                                                                <td>
                                                                    {new Date(diagnostic.activeRange.validFrom).toLocaleDateString()} - 
                                                                    {new Date(diagnostic.activeRange.validTo).toLocaleDateString()}
                                                                </td>
                                                            </tr>
                                                            <tr>
                                                                <th>Sucursal</th>
                                                                <td>{diagnostic.activeRange.branch}</td>
                                                            </tr>
                                                        </tbody>
                                                    </table>
                                                </div>
                                            </div>
                                        )}
                                        
                                        <div className="mb-3">
                                            <h6>Estado del localStorage</h6>
                                            <pre className="border p-2 bg-light" style={{maxHeight: '200px', overflow: 'auto'}}>
                                                {JSON.stringify(diagnostic, null, 2)}
                                            </pre>
                                        </div>
                                    </>
                                )}
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={() => setIsOpen(false)}>Cerrar</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default NCFDiagnostic;
