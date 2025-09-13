import React from 'react';
import { Link } from 'react-router-dom';

const FiscalInvoiceCreateHeader = () => {
    return (
        <div className="col-12 mb-4">
            <div className="d-flex flex-wrap align-items-center justify-content-between">
                <div>
                    <h2 className="page-title">Crear Factura con Comprobante Fiscal</h2>
                    <p className="text-muted">Complete el formulario para crear una factura con comprobante fiscal</p>
                </div>
                <div className="d-flex gap-2">
                    <Link to="/fiscal-invoice/list" className="btn btn-outline-primary">
                        <i className="feather-list me-1"></i> Ver Facturas Fiscales
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default FiscalInvoiceCreateHeader;
