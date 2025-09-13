import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import topTost from '../../utils/topTost';

const FiscalInvoiceViewContent = ({ invoiceId, shouldPrint }) => {
    const [invoice, setInvoice] = useState(null);
    const [loading, setLoading] = useState(true);
    const [statusLoading, setStatusLoading] = useState(false);
    const printRef = useRef(null);
    const navigate = useNavigate();

    useEffect(() => {
        // Cargar factura desde localStorage
        try {
            const savedInvoices = JSON.parse(localStorage.getItem('facturasFiscales') || '[]');
            const foundInvoice = savedInvoices.find(inv => String(inv.id) === String(invoiceId));
            
            if (foundInvoice) {
                setInvoice(foundInvoice);
            }
            setLoading(false);
            
            // Imprimir automáticamente si se solicita
            if (shouldPrint && foundInvoice) {
                setTimeout(() => {
                    handlePrint();
                }, 1000);
            }
        } catch (e) {
            console.error('Error loading invoice:', e);
            setLoading(false);
        }
    }, [invoiceId, shouldPrint]);

    const handlePrint = () => {
        const content = printRef.current;
        const originalContents = document.body.innerHTML;
        
        if (content) {
            const printContent = content.innerHTML;
            document.body.innerHTML = `
                <div style="padding: 20px;">
                    <style>
                        body { font-family: Arial, sans-serif; }
                        .print-header { text-align: center; margin-bottom: 20px; }
                        table { width: 100%; border-collapse: collapse; }
                        th, td { padding: 8px; text-align: left; border-bottom: 1px solid #ddd; }
                        th { background-color: #f2f2f2; }
                        .text-end { text-align: right; }
                        .fw-bold { font-weight: bold; }
                        .print-footer { margin-top: 30px; text-align: center; font-size: 12px; }
                        @media print {
                            button { display: none; }
                        }
                    </style>
                    ${printContent}
                    <div class="print-footer">
                        <p>Este documento es una representación impresa de una factura electrónica con valor fiscal.</p>
                    </div>
                </div>
            `;
            
            window.print();
            document.body.innerHTML = originalContents;
            // Recargar la página para restaurar todos los listeners y estados
            window.location.href = `/fiscal-invoice/view?id=${invoiceId}`;
        }
    };

    const handleStatusChange = (newStatus) => {
        if (!invoice) return;
        
        setStatusLoading(true);
        
        try {
            const savedInvoices = JSON.parse(localStorage.getItem('facturasFiscales') || '[]');
            const updatedInvoices = savedInvoices.map(inv => {
                if (String(inv.id) === String(invoiceId)) {
                    return { ...inv, paymentStatus: newStatus };
                }
                return inv;
            });
            
            localStorage.setItem('facturasFiscales', JSON.stringify(updatedInvoices));
            setInvoice({ ...invoice, paymentStatus: newStatus });
            
            setTimeout(() => {
                setStatusLoading(false);
                topTost({ title: `Estado actualizado: ${newStatus}`, icon: 'success' });
            }, 500);
        } catch (e) {
            console.error('Error updating status:', e);
            setStatusLoading(false);
            topTost({ title: 'Error al actualizar el estado', icon: 'error' });
        }
    };

    const formatDate = (dateString) => {
        try {
            return format(new Date(dateString), 'dd MMMM yyyy', { locale: es });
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

    if (loading) {
        return (
            <div className="col-12">
                <div className="card">
                    <div className="card-body text-center py-5">
                        <div className="spinner-border text-primary" role="status">
                            <span className="visually-hidden">Cargando...</span>
                        </div>
                        <p className="mt-2">Cargando factura fiscal...</p>
                    </div>
                </div>
            </div>
        );
    }

    if (!invoice) {
        return (
            <div className="col-12">
                <div className="card">
                    <div className="card-body text-center py-5">
                        <i className="feather-file-minus fs-1 text-muted mb-3"></i>
                        <h4>Factura no encontrada</h4>
                        <p className="text-muted">La factura fiscal que está buscando no existe o ha sido eliminada.</p>
                        <Link to="/fiscal-invoice/list" className="btn btn-primary mt-2">
                            <i className="feather-list me-2"></i>
                            Ver todas las facturas
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="col-12">
            <div className="card">
                <div className="card-header">
                    <div className="d-flex flex-wrap justify-content-between align-items-center">
                        <h4 className="mb-0 me-3">Factura Fiscal #{invoice.invoiceNumber}</h4>
                        {getStatusBadge(invoice.paymentStatus)}
                    </div>
                </div>
                <div className="card-body">
                    <div className="row mb-4">
                        <div className="col-md-6 mb-3 mb-md-0">
                            <Link to="/fiscal-invoice/list" className="btn btn-outline-secondary me-2">
                                <i className="feather-arrow-left me-1"></i> Volver
                            </Link>
                            <button className="btn btn-primary me-2" onClick={handlePrint}>
                                <i className="feather-printer me-1"></i> Imprimir
                            </button>
                            <button className="btn btn-outline-primary me-2">
                                <i className="feather-download me-1"></i> PDF
                            </button>
                            <button className="btn btn-outline-primary">
                                <i className="feather-mail me-1"></i> Enviar
                            </button>
                        </div>
                        <div className="col-md-6 d-flex justify-content-md-end">
                            <div className="dropdown">
                                <button
                                    className={`btn ${invoice.paymentStatus === 'pendiente' ? 'btn-warning' : 'btn-success'} dropdown-toggle`}
                                    type="button"
                                    data-bs-toggle="dropdown"
                                    aria-expanded="false"
                                    disabled={statusLoading}
                                >
                                    {statusLoading ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                            Actualizando...
                                        </>
                                    ) : (
                                        <>
                                            <i className="feather-check-circle me-1"></i>
                                            {invoice.paymentStatus === 'pendiente' ? 'Pendiente' : 'Pagada'}
                                        </>
                                    )}
                                </button>
                                <ul className="dropdown-menu">
                                    <li>
                                        <button
                                            className="dropdown-item"
                                            onClick={() => handleStatusChange('pendiente')}
                                            disabled={invoice.paymentStatus === 'pendiente'}
                                        >
                                            <i className="feather-clock me-2 text-warning"></i>
                                            Marcar como Pendiente
                                        </button>
                                    </li>
                                    <li>
                                        <button
                                            className="dropdown-item"
                                            onClick={() => handleStatusChange('pagada')}
                                            disabled={invoice.paymentStatus === 'pagada'}
                                        >
                                            <i className="feather-check-circle me-2 text-success"></i>
                                            Marcar como Pagada
                                        </button>
                                    </li>
                                    <li><hr className="dropdown-divider" /></li>
                                    <li>
                                        <button
                                            className="dropdown-item text-danger"
                                            onClick={() => handleStatusChange('anulada')}
                                            disabled={invoice.paymentStatus === 'anulada'}
                                        >
                                            <i className="feather-x-circle me-2"></i>
                                            Anular Factura
                                        </button>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>
                    
                    <div ref={printRef}>
                        <div className="row mb-4 print-header">
                            <div className="col-12 text-center">
                                <h3 className="mb-1">FACTURA CON COMPROBANTE FISCAL</h3>
                                <p className="text-muted mb-0">NCF: {invoice.ncf}</p>
                            </div>
                        </div>
                        
                        <div className="row mb-4">
                            <div className="col-md-6 mb-3 mb-md-0">
                                <h5 className="mb-2">Facturado a:</h5>
                                <p className="mb-1"><strong>{invoice.clientName}</strong></p>
                                <p className="mb-1">RNC/Cédula: {invoice.clientRnc}</p>
                                {invoice.email && <p className="mb-1">Email: {invoice.email}</p>}
                                {invoice.phone && <p className="mb-1">Teléfono: {invoice.phone}</p>}
                            </div>
                            <div className="col-md-6 text-md-end">
                                <h5 className="mb-2">Detalles de la Factura:</h5>
                                <p className="mb-1"><strong>Factura #:</strong> {invoice.invoiceNumber}</p>
                                <p className="mb-1"><strong>Fecha de Emisión:</strong> {formatDate(invoice.invoiceDate)}</p>
                                {invoice.dueDate && <p className="mb-1"><strong>Fecha de Vencimiento:</strong> {formatDate(invoice.dueDate)}</p>}
                                <p className="mb-1"><strong>Estado:</strong> {invoice.paymentStatus}</p>
                            </div>
                        </div>
                        
                        <div className="table-responsive mb-4">
                            <table className="table table-bordered">
                                <thead className="table-light">
                                    <tr>
                                        <th style={{width: '50%'}}>Descripción</th>
                                        <th style={{width: '15%'}} className="text-center">Cantidad</th>
                                        <th style={{width: '15%'}} className="text-end">Precio</th>
                                        <th style={{width: '10%'}} className="text-center">ITBIS</th>
                                        <th style={{width: '20%'}} className="text-end">Total</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {invoice.items && invoice.items.map((item, index) => (
                                        <tr key={index}>
                                            <td>{item.description}</td>
                                            <td className="text-center">{item.quantity}</td>
                                            <td className="text-end">{formatCurrency(item.price)}</td>
                                            <td className="text-center">{item.taxable ? 'Sí' : 'No'}</td>
                                            <td className="text-end">{formatCurrency(item.total)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        
                        <div className="row">
                            <div className="col-md-6 mb-4 mb-md-0">
                                {invoice.notes && (
                                    <div className="border rounded p-3">
                                        <h6 className="mb-2">Notas:</h6>
                                        <p className="mb-0">{invoice.notes}</p>
                                    </div>
                                )}
                            </div>
                            <div className="col-md-6">
                                <div className="border rounded p-3">
                                    <div className="d-flex justify-content-between mb-2">
                                        <span>Subtotal:</span>
                                        <strong>{formatCurrency(invoice.subtotal)}</strong>
                                    </div>
                                    <div className="d-flex justify-content-between mb-2">
                                        <span>ITBIS (18%):</span>
                                        <strong>{formatCurrency(invoice.tax)}</strong>
                                    </div>
                                    <hr />
                                    <div className="d-flex justify-content-between">
                                        <span>Total:</span>
                                        <strong className="fs-5 text-primary">{formatCurrency(invoice.total)}</strong>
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

export default FiscalInvoiceViewContent;
