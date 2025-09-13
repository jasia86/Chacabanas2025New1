import React from 'react';
import DashboardStatsTest from '../components/widgetsStatistics/DashboardStatsTest';

const TestDashboardStats = () => {
    return (
        <div className="container-fluid">
            <div className="row">
                <div className="col-12">
                    <div className="page-header">
                        <div className="page-header-content">
                            <h1>Prueba de Estadísticas del Dashboard</h1>
                            <nav aria-label="breadcrumb">
                                <ol className="breadcrumb">
                                    <li className="breadcrumb-item">
                                        <a href="/">Dashboard</a>
                                    </li>
                                    <li className="breadcrumb-item active">Prueba Estadísticas</li>
                                </ol>
                            </nav>
                        </div>
                    </div>
                </div>
            </div>

            <DashboardStatsTest />
        </div>
    );
};

export default TestDashboardStats;
