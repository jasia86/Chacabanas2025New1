import React, { useState, useEffect } from 'react';

const DashboardStatsProxyTest = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [method, setMethod] = useState('absolute');

    useEffect(() => {
        fetchDashboardStats();
    }, []);

    const fetchDashboardStats = async () => {
        try {
            setLoading(true);
            setError(null);

            let url;
            if (method === 'proxy') {
                url = '/api/get_dashboard_stats_simple.php';
            } else if (method === 'absolute') {
                url = 'http://localhost:80/api/get_dashboard_stats_simple.php';
            } else if (method === 'jsonp') {
                // JSONP se maneja de manera diferente
                await loadJSONP();
                return;
            }

            const response = await fetch(url);

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();

            if (data.error) {
                throw new Error(data.error);
            }

            setStats(data);
        } catch (err) {
            setError(err.message);
            console.error('Error fetching dashboard stats:', err);
            // Fallback data
            setStats({
                invoices_awaiting: { count: 1, amount: '$4000', percentage: 100 },
                converted_leads: { count: 1, completed: 1, percentage: 100 },
                projects_progress: { count: 0, completed: 0, percentage: 0 },
                conversion_rate: { count: 0, amount: '$0', percentage: 0 }
            });
        } finally {
            setLoading(false);
        }
    };

    const loadJSONP = () => {
        return new Promise((resolve, reject) => {
            window.handleProxyTestResponse = (data) => {
                if (data.error) {
                    setError(data.error);
                    setStats({
                        invoices_awaiting: { count: 1, amount: '$4000', percentage: 100 },
                        converted_leads: { count: 1, completed: 1, percentage: 100 },
                        projects_progress: { count: 0, completed: 0, percentage: 0 },
                        conversion_rate: { count: 0, amount: '$0', percentage: 0 }
                    });
                } else {
                    setStats(data);
                    setError(null);
                }
                setLoading(false);
                resolve();
            };

            const script = document.createElement('script');
            script.src = 'http://localhost/api/get_dashboard_stats_jsonp.php?callback=handleProxyTestResponse';
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
        });
    };

    const handleMethodChange = (newMethod) => {
        setMethod(newMethod);
        setTimeout(() => fetchDashboardStats(), 100);
    };

    if (loading) {
        return (
            <div className="card">
                <div className="card-body">
                    <div className="text-center">
                        <div className="spinner-border" role="status">
                            <span className="visually-hidden">Cargando...</span>
                        </div>
                        <p>Cargando estadísticas...</p>
                    </div>
                </div>
            </div>
        );
    }

    if (error && !stats) {
        return (
            <div className="card">
                <div className="card-body">
                    <div className="alert alert-danger">
                        <h5>Error al cargar estadísticas</h5>
                        <p>{error}</p>
                        <button className="btn btn-primary btn-sm" onClick={fetchDashboardStats}>
                            Reintentar
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // Formatear datos para mostrar
    const formattedStats = [
        {
            status: 'Facturas',
            count: stats.invoices_awaiting?.count || 0,
            description: 'Facturas Pendientes',
            completedCount: stats.invoices_awaiting?.amount || '$0',
            percentage: stats.invoices_awaiting?.percentage || 0,
            progressBarColor: 'bg-primary'
        },
        {
            status: 'Clientes',
            count: stats.converted_leads?.count || 0,
            description: 'Clientes Activos',
            completedCount: `${stats.converted_leads?.completed || 0} Activos`,
            percentage: stats.converted_leads?.percentage || 0,
            progressBarColor: 'bg-warning'
        },
        {
            status: 'Órdenes',
            count: stats.projects_progress?.count || 0,
            description: 'Órdenes Totales',
            completedCount: `${stats.projects_progress?.completed || 0} Completadas`,
            percentage: stats.projects_progress?.percentage || 0,
            progressBarColor: 'bg-success'
        },
        {
            status: 'Pagos',
            count: stats.conversion_rate?.count || 0,
            description: 'Pagos Registrados',
            completedCount: stats.conversion_rate?.amount || '$0',
            percentage: stats.conversion_rate?.percentage || 0,
            progressBarColor: 'bg-danger'
        }
    ];

    return (
        <div className="row">
            <div className="col-12">
                <div className="card">
                    <div className="card-header">
                        <h5>🔧 Prueba de Proxy - Estadísticas del Dashboard</h5>
                        <small className="text-muted">
                            Método actual: <strong>{method.toUpperCase()}</strong>
                        </small>
                        <div className="mt-2">
                            <div className="btn-group btn-group-sm" role="group">
                                <button
                                    className={`btn ${method === 'proxy' ? 'btn-primary' : 'btn-outline-primary'}`}
                                    onClick={() => handleMethodChange('proxy')}
                                >
                                    Proxy (/api)
                                </button>
                                <button
                                    className={`btn ${method === 'absolute' ? 'btn-primary' : 'btn-outline-primary'}`}
                                    onClick={() => handleMethodChange('absolute')}
                                >
                                    Absoluto
                                </button>
                                <button
                                    className={`btn ${method === 'jsonp' ? 'btn-primary' : 'btn-outline-primary'}`}
                                    onClick={() => handleMethodChange('jsonp')}
                                >
                                    JSONP
                                </button>
                            </div>
                        </div>
                    </div>
                    <div className="card-body">
                        <div className="row">
                            {formattedStats.map((stat, index) => (
                                <div key={index} className="col-xxl-3 col-md-6 mb-3">
                                    <div className="card">
                                        <div className="card-body">
                                            <div className="fw-bold">
                                                <span className="d-block">{stat.status}</span>
                                                <span className="fs-24 fw-bolder">{stat.count}</span>
                                            </div>
                                            <div className="pt-3">
                                                <div className="d-flex justify-content-between align-items-center">
                                                    <span className="fs-12 text-muted">{stat.description}</span>
                                                    <div>
                                                        <span className="fs-12">{stat.completedCount}</span>
                                                        <span className="fs-11 text-muted">({stat.percentage}%)</span>
                                                    </div>
                                                </div>
                                                <div className="progress mt-2" style={{height: '6px'}}>
                                                    <div
                                                        className={`progress-bar ${stat.progressBarColor}`}
                                                        style={{width: `${stat.percentage}%`}}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="mt-3">
                            <button className="btn btn-success me-2" onClick={fetchDashboardStats}>
                                🔄 Actualizar
                            </button>
                            <button
                                className="btn btn-info"
                                onClick={() => window.open('/api/get_dashboard_stats_simple.php', '_blank')}
                            >
                                📡 Ver API (Proxy)
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DashboardStatsProxyTest;
