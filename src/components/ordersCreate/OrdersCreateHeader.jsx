import React from 'react'
import { FiPlus } from 'react-icons/fi'
import { Link } from 'react-router-dom'

const OrdersCreateHeader = () => {
    return (
        <div className="d-flex align-items-center gap-2 page-header-right-items-wrapper">
            <Link to="/orders/create" className="btn btn-light-brand">
                <FiPlus size={16} className='me-2' />
                <span>Crear Orden</span>
            </Link>
        </div>
    )
}

export default OrdersCreateHeader
