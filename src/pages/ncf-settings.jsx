import React from 'react'
import NCFManager from '@/components/payment/NCFManager'

const NCFPage = () => {
    return (
        <div className='row'>
            <div className='col-12'>
                <div className='card'>
                    <div className='card-header'>
                        <h4 className='card-title mb-0'>Configuración de NCF</h4>
                    </div>
                    <div className='card-body'>
                        <NCFManager />
                    </div>
                </div>
            </div>
        </div>
    )
}

export default NCFPage
