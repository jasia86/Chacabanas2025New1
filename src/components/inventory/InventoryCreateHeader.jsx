import React from 'react'
import { Link } from 'react-router-dom'

const InventoryCreateHeader = () => {
    return (
        <div className='row mb-3'>
            <div className='col-6'>
                <h4 className='mb-0'>Agregar Producto</h4>
                <small className='text-muted'>Crea un nuevo producto en el inventario</small>
            </div>
            <div className='col-6 text-end'>
                <Link to='/inventory/list' className='btn btn-light'>Volver</Link>
            </div>
        </div>
    )
}

export default InventoryCreateHeader
