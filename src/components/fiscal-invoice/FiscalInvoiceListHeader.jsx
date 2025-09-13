import React from 'react';
import { Link } from 'react-router-dom';

const FiscalInvoiceListHeader = () => {
    return (
        <div className="col-12 mb-4">
            <div className="d-flex flex-wrap align-items-center justify-content-between">
                <div>
                    <h2 className="page-title">Facturas con Comprobante Fiscal</h2>
                    <p className="text-muted">Administre todas sus facturas fiscales desde aquí</p>
                </div>
                <div className="d-flex gap-2">
                    <Link to="/fiscal-invoice/ncf-sequence" className="btn btn-outline-secondary me-2">
                        <i className="feather-settings me-1"></i> Configurar NCF
                    </Link>
                    <Link to="/fiscal-invoice/create" className="btn btn-primary">
                        <i className="feather-plus me-1"></i> Nueva Factura Fiscal
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default FiscalInvoiceListHeader;
