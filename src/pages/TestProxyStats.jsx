import DashboardStatsProxyTest from '../components/widgetsStatistics/DashboardStatsProxyTest';

const TestProxyStats = () => {
    return (
        <div className="container-fluid">
            <div className="row">
                <div className="col-12">
                    <div className="page-title-box">
                        <h4 className="page-title">Prueba de Proxy - Estadísticas</h4>
                        <p className="page-title-desc">
                            Probando diferentes métodos de conexión a la API
                        </p>
                    </div>
                </div>
            </div>

            <DashboardStatsProxyTest />
        </div>
    );
};

export default TestProxyStats;
