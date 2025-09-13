import React, { useState, useEffect } from 'react'

const ProjectsStatistics = () => {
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
    window.handleProjectsStatsResponse = (data) => {
        if (data.error) {
            setError(data.error);
            console.error('Error en la API JSONP:', data.error);
            // Fallback data
            setStats({
                invoices_awaiting: { count: '04', amount: '4 Registrados', percentage: '56' },
                projects_progress: { count: '06', completed: '16', percentage: '78' },
                converted_leads: { count: '02', completed: '52', percentage: '63' },
                conversion_rate: { count: '25', amount: '$2,254', percentage: '46' }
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

            if (data.error) {
                throw new Error(data.error);
            }

            setStats(data);
            setError(null);
        } catch (err) {
            console.warn('Fetch falló, intentando con JSONP:', err.message);

            // Intentar con JSONP como fallback
            try {
                await loadScript('http://localhost/api/get_dashboard_stats_jsonp.php?callback=handleProjectsStatsResponse');
            } catch (jsonpError) {
                console.error('JSONP también falló:', jsonpError.message);
                setError(`Fetch: ${err.message} | JSONP: ${jsonpError.message}`);
                // Fallback to sample data if API fails
                setStats({
                    invoices_awaiting: { count: '04', amount: '4 Registrados', percentage: '56' },
                    projects_progress: { count: '06', completed: '16', percentage: '78' },
                    converted_leads: { count: '02', completed: '52', percentage: '63' },
                    conversion_rate: { count: '25', amount: '$2,254', percentage: '46' }
                });
                setLoading(false);
            }
        }
    };

    // Default sample data (fallback)
    const defaultProjectsData = [
        { status: 'Facturas Pendientes', count: '04', description: 'Cantidad de Clientes', completedCount: '4 Registrados', percentage: '56', progressBarColor: 'bg-primary', progressBarWidth: '56%' },
        { status: 'In Progress', count: '06', description: 'Projects In Progress', completedCount: '16 Completed', percentage: '78', progressBarColor: 'bg-success', progressBarWidth: '78%' },
        { status: 'Cancelled', count: '02', description: 'Converted Leads', completedCount: '52 Completed', percentage: '63', progressBarColor: 'bg-warning', progressBarWidth: '63%' },
        { status: 'Finished', count: '25', description: 'Conversion Rate', completedCount: '$2,254', percentage: '46', progressBarColor: 'bg-danger', progressBarWidth: '46%' }
    ];

    // Use real data if available, otherwise use default
    const projectsData = stats ? [
        {
            status: 'Facturas Pendientes',
            count: stats.invoices_awaiting?.count?.toString() || '0',
            description: 'Cantidad de Clientes',
            completedCount: `${stats.invoices_awaiting?.count || 0} Registrados`,
            percentage: stats.invoices_awaiting?.percentage?.toString() || '0',
            progressBarColor: 'bg-primary',
            progressBarWidth: `${stats.invoices_awaiting?.percentage || 0}%`
        },
        {
            status: 'Proyectos',
            count: stats.projects_progress?.count?.toString() || '0',
            description: 'Projects In Progress',
            completedCount: `${stats.projects_progress?.completed || 0} Completed`,
            percentage: stats.projects_progress?.percentage?.toString() || '0',
            progressBarColor: 'bg-success',
            progressBarWidth: `${stats.projects_progress?.percentage || 0}%`
        },
        {
            status: 'Clientes',
            count: stats.converted_leads?.count?.toString() || '0',
            description: 'Converted Leads',
            completedCount: `${stats.converted_leads?.completed || 0} Active`,
            percentage: stats.converted_leads?.percentage?.toString() || '0',
            progressBarColor: 'bg-warning',
            progressBarWidth: `${stats.converted_leads?.percentage || 0}%`
        },
        {
            status: 'Pagos',
            count: stats.conversion_rate?.count?.toString() || '0',
            description: 'Conversion Rate',
            completedCount: stats.conversion_rate?.amount || '$0',
            percentage: stats.conversion_rate?.percentage?.toString() || '0',
            progressBarColor: 'bg-danger',
            progressBarWidth: `${stats.conversion_rate?.percentage || 0}%`
        }
    ] : defaultProjectsData;

    if (loading) {
        return (
            <>
                {defaultProjectsData.map((_, index) => (
                    <div key={index} className="col-xxl-3 col-md-6">
                        <div className="card stretch stretch-full">
                            <div className="card-body">
                                <div className="text-center py-4">
                                    <div className="spinner-border spinner-border-sm" role="status">
                                        <span className="visually-hidden">Cargando...</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </>
        );
    }

    return (
        <>
            {projectsData.map(({ completedCount, count, description, percentage, progressBarColor, progressBarWidth, status}, index) => (
                <div key={index} className="col-xxl-3 col-md-6">
                    <div className="card stretch stretch-full">
                        <div className="card-body">
                            <a href="#" className="fw-bold d-block">
                                <span className="d-block">{status}</span>
                                <span className="fs-24 fw-bolder d-block">{count}</span>
                            </a>
                            <div className="pt-4">
                                <div className="d-flex align-items-center justify-content-between">
                                    <a href="#" className="fs-12 fw-medium text-muted">
                                        <span>{description}</span>
                                        <i className="feather-link-2 fs-10 ms-1" />
                                    </a>
                                    <div>
                                        <span className="fs-12 text-muted">{completedCount}</span>
                                        <span className="fs-11 text-muted">({percentage}%)</span>
                                    </div>
                                </div>
                                <div className="progress mt-2 ht-3">
                                    <div className={`progress-bar ${progressBarColor}`} role="progressbar" style={{ width: progressBarWidth }} />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            ))}
        </>
    )
}

export default ProjectsStatistics