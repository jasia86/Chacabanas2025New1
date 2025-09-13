import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const FiscalInvoiceListContent = () => {
    const [invoices, setInvoices] = useState([]);
    const [filteredInvoices, setFilteredInvoices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [dateFilter, setDateFilter] = useState('all');

    useEffect(() => {
        // Cargar facturas desde localStorage
        try {
            const savedInvoices = JSON.parse(localStorage.getItem('facturasFiscales') || '[]');
            setInvoices(savedInvoices);
            setFilteredInvoices(savedInvoices);
            setLoading(false);
        } catch (e) {
            console.error('Error loading invoices:', e);
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        // Aplicar filtros
        let result = [...invoices];
        
        // Filtro por término de búsqueda
        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            result = result.filter(invoice => 
                invoice.clientName?.toLowerCase().includes(term) || 
                invoice.ncf?.toLowerCase().includes(term) ||
                invoice.invoiceNumber?.toLowerCase().includes(term) ||
                invoice.clientRnc?.toLowerCase().includes(term)
            );
        }
        
        // Filtro por estado
        if (statusFilter !== 'all') {
            result = result.filter(invoice => invoice.paymentStatus === statusFilter);
        }
        
        // Filtro por fecha
        if (dateFilter !== 'all') {
            const today = new Date();
            const oneDay = 24 * 60 * 60 * 1000;
            const oneWeek = 7 * oneDay;
            const oneMonth = 30 * oneDay;
            
            switch (dateFilter) {
                case 'today':
                    result = result.filter(invoice => {
                        const invoiceDate = new Date(invoice.invoiceDate);
                        return invoiceDate.toDateString() === today.toDateString();
                    });
                    break;
                case 'week':
                    result = result.filter(invoice => {
                        const invoiceDate = new Date(invoice.invoiceDate);
                        return (today - invoiceDate) <= oneWeek;
                    });
                    break;
                case 'month':
                    result = result.filter(invoice => {
                        const invoiceDate = new Date(invoice.invoiceDate);
                        return (today - invoiceDate) <= oneMonth;
                    });
                    break;
                default:
                    break;
            }
        }
        
        // Ordenar por fecha (más reciente primero)
        result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        
        setFilteredInvoices(result);
    }, [invoices, searchTerm, statusFilter, dateFilter]);

    const formatDate = (dateString) => {
        try {
            return format(new Date(dateString), 'dd MMM yyyy', { locale: es });
        } catch (e) {
            return dateString;
        }
    };

    const formatCurrency = (value) => {
        return new Intl.NumberFormat('es-DO', {
            style: 'currency',
            currency: 'DOP'
        }).format(value);
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'pagada':
                return <span className="badge bg-success">Pagada</span>;
            case 'pendiente':
                return <span className="badge bg-warning">Pendiente</span>;
            case 'anulada':
                return <span className="badge bg-danger">Anulada</span>;
            default:
                return <span className="badge bg-secondary">{status}</span>;
        }
    };

    const handleDeleteInvoice = (id) => {
        if (window.confirm('¿Está seguro de eliminar esta factura fiscal? Esta acción no se puede deshacer.')) {
            try {
                const updatedInvoices = invoices.filter(invoice => invoice.id !== id);
                localStorage.setItem('facturasFiscales', JSON.stringify(updatedInvoices));
                setInvoices(updatedInvoices);
                alert('Factura fiscal eliminada con éxito');
            } catch (e) {
                console.error('Error deleting invoice:', e);
                alert('Error al eliminar la factura fiscal');
            }
        }
    };

    // Calcular estadísticas
    const totalInvoices = filteredInvoices.length;
    const totalAmount = filteredInvoices.reduce((sum, invoice) => sum + (invoice.total || 0), 0);
    const pendingAmount = filteredInvoices
        .filter(invoice => invoice.paymentStatus === 'pendiente')
        .reduce((sum, invoice) => sum + (invoice.total || 0), 0);
    const paidAmount = filteredInvoices
        .filter(invoice => invoice.paymentStatus === 'pagada')
        .reduce((sum, invoice) => sum + (invoice.total || 0), 0);

    return (
        <div className="col-12">
            {/* Estadísticas */}
            <div className="row mb-4">
                <div className="col-md-3">
                    <div className="card">
                        <div className="card-body">
                            <h6 className="text-muted">Total Facturas</h6>
                            <h3>{totalInvoices}</h3>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card">
                        <div className="card-body">
                            <h6 className="text-muted">Total Facturado</h6>
                            <h3>{formatCurrency(totalAmount)}</h3>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card">
                        <div className="card-body">
                            <h6 className="text-muted">Pendiente de Pago</h6>
                            <h3>{formatCurrency(pendingAmount)}</h3>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card">
                        <div className="card-body">
                            <h6 className="text-muted">Total Pagado</h6>
                            <h3>{formatCurrency(paidAmount)}</h3>
                        </div>
                    </div>
                </div>
            </div>

            {/* Filtros */}
            <div className="card mb-4">
                <div className="card-body">
                    <div className="row">
                        <div className="col-md-4 mb-3 mb-md-0">
                            <div className="input-group">
                                <span className="input-group-text">
                                    <i className="feather-search"></i>
                                </span>
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Buscar por cliente, NCF, etc."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="col-md-4 mb-3 mb-md-0">
                            <select
                                className="form-select"
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                            >
                                <option value="all">Todos los estados</option>
                                <option value="pendiente">Pendiente</option>
                                <option value="pagada">Pagada</option>
                                <option value="anulada">Anulada</option>
                            </select>
                        </div>
                        <div className="col-md-4">
                            <select
                                className="form-select"
                                value={dateFilter}
                                onChange={(e) => setDateFilter(e.target.value)}
                            >
                                <option value="all">Todas las fechas</option>
                                <option value="today">Hoy</option>
                                <option value="week">Última semana</option>
                                <option value="month">Último mes</option>
                            </select>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tabla de facturas */}
            <div className="card">
                <div className="card-body">
                    {loading ? (
                        <div className="text-center py-5">
                            <div className="spinner-border text-primary" role="status">
                                <span className="visually-hidden">Cargando...</span>
                            </div>
                            <p className="mt-2">Cargando facturas...</p>
                        </div>
                    ) : filteredInvoices.length === 0 ? (
                        <div className="text-center py-5">
                            <i className="feather-file-text fs-1 text-muted mb-3"></i>
                            <h5>No se encontraron facturas fiscales</h5>
                            <p className="text-muted">
                                {searchTerm || statusFilter !== 'all' || dateFilter !== 'all'
                                    ? 'Intente cambiar los filtros de búsqueda'
                                    : 'Cree su primera factura fiscal para comenzar'}
                            </p>
                            {!searchTerm && statusFilter === 'all' && dateFilter === 'all' && (
                                <Link to="/fiscal-invoice/create" className="btn btn-primary mt-2">
                                    <i className="feather-plus me-2"></i>
                                    Nueva Factura Fiscal
                                </Link>
                            )}
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <table className="table table-hover">
                                <thead className="table-light">
                                    <tr>
                                        <th>Nº Factura</th>
                                        <th>NCF</th>
                                        <th>Cliente</th>
                                        <th>RNC/Cédula</th>
                                        <th>Fecha</th>
                                        <th>Total</th>
                                        <th>Estado</th>
                                        <th>Acciones</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredInvoices.map((invoice) => (
                                        <tr key={invoice.id}>
                                            <td>
                                                <Link to={`/fiscal-invoice/view?id=${invoice.id}`} className="text-primary fw-medium">
                                                    {invoice.invoiceNumber}
                                                </Link>
                                            </td>
                                            <td>{invoice.ncf}</td>
                                            <td>{invoice.clientName}</td>
                                            <td>{invoice.clientRnc}</td>
                                            <td>{formatDate(invoice.invoiceDate)}</td>
                                            <td>{formatCurrency(invoice.total)}</td>
                                            <td>{getStatusBadge(invoice.paymentStatus)}</td>
                                            <td>
                                                <div className="dropdown">
                                                    <button
                                                        className="btn btn-sm btn-light dropdown-toggle"
                                                        type="button"
                                                        data-bs-toggle="dropdown"
                                                        aria-expanded="false"
                                                    >
                                                        Acciones
                                                    </button>
                                                    <ul className="dropdown-menu">
                                                        <li>
                                                            <Link
                                                                to={`/fiscal-invoice/view?id=${invoice.id}`}
                                                                className="dropdown-item"
                                                            >
                                                                <i className="feather-eye me-2"></i>
                                                                Ver
                                                            </Link>
                                                        </li>
                                                        <li>
                                                            <Link
                                                                to={`/fiscal-invoice/view?id=${invoice.id}&print=true`}
                                                                className="dropdown-item"
                                                            >
                                                                <i className="feather-printer me-2"></i>
                                                                Imprimir
                                                            </Link>
                                                        </li>
                                                        <li>
                                                            <button
                                                                className="dropdown-item text-danger"
                                                                onClick={() => handleDeleteInvoice(invoice.id)}
                                                            >
                                                                <i className="feather-trash-2 me-2"></i>
                                                                Eliminar
                                                            </button>
                                                        </li>
                                                    </ul>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default FiscalInvoiceListContent;
