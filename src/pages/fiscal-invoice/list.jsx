import React from 'react';
import FiscalInvoiceListHeader from '../../components/fiscal-invoice/FiscalInvoiceListHeader';
import FiscalInvoiceListContent from '../../components/fiscal-invoice/FiscalInvoiceListContent';

const FiscalInvoiceList = () => {
    return (
        <div className="container-fluid">
            <div className="row">
                <FiscalInvoiceListHeader />
                <FiscalInvoiceListContent />
            </div>
        </div>
    );
};

export default FiscalInvoiceList;
