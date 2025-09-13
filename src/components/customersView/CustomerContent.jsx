import React, { useMemo, useState, useEffect } from 'react'
import TabOverviewContent from './TabOverviewContent'
import TabBillingContent from './TabBillingContent'
import Profile from '../widgetsList/Profile'
import { useLocation } from 'react-router-dom'
import { authFetch } from '@/utils/authFetch' // agregado

const CustomerContent = () => {
    const { search } = useLocation();
    const params = useMemo(() => new URLSearchParams(search), [search]);
    const id = params.get('id');
    const [client, setClient] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchClient = async () => {
            if (!id) { setLoading(false); setError('ID no provisto'); return; }
            try {
                const response = await authFetch(`/api/get_client.php?id=${id}`);
                if (response.ok) {
                    const clientData = await response.json();
                    setClient(clientData);
                } else if (response.status === 401) {
                    setError('No autorizado. Inicie sesión nuevamente.');
                } else if (response.status === 404) {
                    setError('Cliente no encontrado');
                } else {
                    setError('Error cargando cliente (HTTP ' + response.status + ')');
                }
            } catch (e) {
                setError('Error de conexión: ' + e.message);
            } finally {
                setLoading(false);
            }
        };
        fetchClient();
    }, [id]);

    if (loading) {
        return (
            <div className="col-12">
                <div className="card">
                    <div className="card-body text-center">
                        <div className="spinner-border" role="status">
                            <span className="visually-hidden">Cargando...</span>
                        </div>
                        <p className="mt-2">Cargando información del cliente...</p>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="col-12">
                <div className="card">
                    <div className="card-body text-center">
                        <h5>Error</h5>
                        <p className="text-muted">{error}</p>
                    </div>
                </div>
            </div>
        );
    }

    if (!client) {
        return (
            <div className="col-12">
                <div className="card">
                    <div className="card-body text-center">
                        <h5>Cliente no encontrado</h5>
                        <p className="text-muted">El cliente solicitado no existe o ha sido eliminado.</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <>
            <div className="col-xxl-4 col-xl-6">
                <Profile client={client} />
            </div>
            <div className="col-xxl-8 col-xl-6">
                <div className="card border-top-0">
                    <div className="card-header p-0">
                            <ul className="nav nav-tabs flex-wrap w-100 text-center customers-nav-tabs" id="myTab" role="tablist">
                                <li className="nav-item flex-fill border-top" role="presentation">
                                    <a href="#" className="nav-link active" data-bs-toggle="tab" data-bs-target="#overviewTab" role="tab">Overview</a>
                                </li>
                                <li className="nav-item flex-fill border-top" role="presentation">
                                    <a href="#" className="nav-link" data-bs-toggle="tab" data-bs-target="#billingTab" role="tab">Billing</a>
                                </li>
                            </ul>
                        </div>
                        <div className="tab-content">
                            <TabOverviewContent client={client} />
                            <div className="tab-pane fade" id="billingTab" role="tabpanel">
                                <TabBillingContent billingHistoryshow={true} client={client} />
                            </div>
                        </div>
                </div>
            </div>
        </>
    )
}

export default CustomerContent