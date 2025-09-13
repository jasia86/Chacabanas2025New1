import React from 'react';
import NCFSequenceManager from '../../components/fiscal-invoice/NCFSequenceManager';

const NCFSequence = () => {
    return (
        <div className="container-fluid">
            <div className="row">
                <div className="col-12 mb-4">
                    <div className="d-flex flex-wrap align-items-center justify-content-between">
                        <div>
                            <h2 className="page-title">Configuración de NCF</h2>
                            <p className="text-muted">Administre la secuencia de Números de Comprobante Fiscal</p>
                        </div>
                    </div>
                </div>
                <NCFSequenceManager />
            </div>
        </div>
    );
};

export default NCFSequence;
