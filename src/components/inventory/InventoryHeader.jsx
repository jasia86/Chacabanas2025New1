import React from 'react'
import { Link } from 'react-router-dom'

const InventoryHeader = () => {
    return (
        <div className='row mb-3'>
            <div className='col-6'>
                <h4 className='mb-0'>Inventario</h4>
                <small className='text-muted'>Gestiona productos y existencias</small>
            </div>
            <div className='col-6 text-end'>
                <Link to='/inventory/list' className='btn btn-primary'>Ver Inventario</Link>
                <Link to='/inventory/create' className='btn btn-light ms-2'>Agregar Producto</Link>
            </div>
        </div>
    )
}

export default InventoryHeader
