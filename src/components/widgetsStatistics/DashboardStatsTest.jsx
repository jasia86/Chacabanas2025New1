import React, { useState, useEffect } from 'react';

const DashboardStatsTest = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [usingJSONP, setUsingJSONP] = useState(false);

    useEffect(() => {
        fetchDashboardStats();
    }, []);

    // Función para cargar script dinámicamente (JSONP)
    const loadScript = (url, callback) => {
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = url;
            script.onload = () => {
                resolve();
                if (callback) callback();
            };
            script.onerror = () => reject(new Error('Error al cargar el script JSONP'));
            document.head.appendChild(script);
        });
    };

    // Callback global para JSONP
    window.handleDashboardStatsResponse = (data) => {
        if (data.error) {
            setError(data.error);
            console.error('Error en la API JSONP:', data.error);
            // Fallback data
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
        setUsingJSONP(true);
    };

    const fetchDashboardStats = async () => {
        try {
            setLoading(true);
            setError(null);
            setUsingJSONP(false);

            const response = await fetch('http://localhost/api/get_dashboard_stats_simple.php');

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            setStats(data);
            setError(null);
        } catch (err) {
            console.warn('Fetch falló, intentando con JSONP:', err.message);

            // Intentar con JSONP como fallback
            try {
                await loadScript('http://localhost/api/get_dashboard_stats_jsonp.php?callback=handleDashboardStatsResponse');
            } catch (jsonpError) {
                console.error('JSONP también falló:', jsonpError.message);
                setError(`Fetch: ${err.message} | JSONP: ${jsonpError.message}`);
                // Fallback data
                setStats({
                    invoices_awaiting: { count: 1, amount: '$4000', percentage: 100 },
                    converted_leads: { count: 1, completed: 1, percentage: 100 },
                    projects_progress: { count: 0, completed: 0, percentage: 0 },
                    conversion_rate: { count: 0, amount: '$0', percentage: 0 }
                });
                setLoading(false);
            }
        }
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
                        <div className="mt-2">
                            <button className="btn btn-primary btn-sm me-2" onClick={fetchDashboardStats}>
                                🔄 Reintentar
                            </button>
                            <button
                                className="btn btn-info btn-sm"
                                onClick={() => window.open('http://localhost:80/api/get_dashboard_stats_simple.php', '_blank')}
                            >
                                📡 Ver API (Fetch)
                            </button>
                            <button
                                className="btn btn-warning btn-sm"
                                onClick={() => window.open('http://localhost/api/get_dashboard_stats_jsonp.php', '_blank')}
                            >
                                🌐 Ver API (JSONP)
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (!stats) {
        return (
            <div className="card">
                <div className="card-body">
                    <p>No se pudieron cargar las estadísticas.</p>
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
                        <h5>🧪 Estadísticas del Dashboard</h5>
                        <small className="text-muted">
                            Datos de la base de datos
                            {usingJSONP && <span className="badge bg-warning ms-2">JSONP</span>}
                            {!usingJSONP && !error && <span className="badge bg-success ms-2">Fetch</span>}
                            {error && <span className="badge bg-danger ms-2">Fallback</span>}
                        </small>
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
                                className="btn btn-info me-2"
                                onClick={() => window.open('http://localhost:80/api/get_dashboard_stats_simple.php', '_blank')}
                            >
                                📡 Ver API (Fetch)
                            </button>
                            <button
                                className="btn btn-warning me-2"
                                onClick={() => window.open('http://localhost/api/get_dashboard_stats_jsonp.php', '_blank')}
                            >
                                🌐 Ver API (JSONP)
                            </button>
                            <button
                                className="btn btn-secondary"
                                onClick={() => window.open('http://localhost/test-dashboard-stats-jsonp.html', '_blank')}
                            >
                                🧪 Página de Prueba
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DashboardStatsTest;
