import React from 'react';
import FiscalInvoiceCreateHeader from '../../components/fiscal-invoice/FiscalInvoiceCreateHeader';
import FiscalInvoiceCreateContent from '../../components/fiscal-invoice/FiscalInvoiceCreateContent';

const FiscalInvoiceCreate = () => {
    return (
        <div className="container-fluid">
            <div className="row">
                <FiscalInvoiceCreateHeader />
                <FiscalInvoiceCreateContent />
            </div>
        </div>
    );
};

export default FiscalInvoiceCreate;
