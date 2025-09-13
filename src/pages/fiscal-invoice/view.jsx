import React from 'react';
import { useLocation } from 'react-router-dom';
import FiscalInvoiceViewContent from '../../components/fiscal-invoice/FiscalInvoiceViewContent';

const FiscalInvoiceView = () => {
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const invoiceId = queryParams.get('id');
    const shouldPrint = queryParams.get('print') === 'true';
    
    return (
        <div className="container-fluid">
            <div className="row">
                <FiscalInvoiceViewContent invoiceId={invoiceId} shouldPrint={shouldPrint} />
            </div>
        </div>
    );
};

export default FiscalInvoiceView;
