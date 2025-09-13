import React from 'react';
import SimpleDashboardStats from '../components/widgetsStatistics/SimpleDashboardStats';

const TestSimpleStats = () => {
    return (
        <div className="container-fluid">
            <div className="row">
                <div className="col-12">
                    <div className="page-header">
                        <div className="page-header-content">
                            <h1>Prueba de Estadísticas Simples</h1>
                        </div>
                    </div>
                </div>
            </div>

            <SimpleDashboardStats />
        </div>
    );
};

export default TestSimpleStats;
