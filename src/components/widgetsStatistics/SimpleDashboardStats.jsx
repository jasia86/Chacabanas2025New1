import React, { useState, useEffect } from 'react';

const SimpleDashboardStats = () => {
    const [message, setMessage] = useState('Cargando...');

    useEffect(() => {
        // Simular carga
        setTimeout(() => {
            setMessage('✅ Componente funcionando correctamente');
        }, 1000);
    }, []);

    return (
        <div className="row">
            <div className="col-12">
                <div className="card">
                    <div className="card-header">
                        <h5>🧪 Estadísticas Simples</h5>
                    </div>
                    <div className="card-body">
                        <div className="alert alert-info">
                            {message}
                        </div>
                        <div className="row">
                            <div className="col-md-3">
                                <div className="card">
                                    <div className="card-body text-center">
                                        <h3>1</h3>
                                        <p>Facturas</p>
                                    </div>
                                </div>
                            </div>
                            <div className="col-md-3">
                                <div className="card">
                                    <div className="card-body text-center">
                                        <h3>1</h3>
                                        <p>Clientes</p>
                                    </div>
                                </div>
                            </div>
                            <div className="col-md-3">
                                <div className="card">
                                    <div className="card-body text-center">
                                        <h3>0</h3>
                                        <p>Órdenes</p>
                                    </div>
                                </div>
                            </div>
                            <div className="col-md-3">
                                <div className="card">
                                    <div className="card-body text-center">
                                        <h3>0</h3>
                                        <p>Pagos</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SimpleDashboardStats;
