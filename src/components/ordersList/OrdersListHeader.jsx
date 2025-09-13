import React from 'react'
import { Link } from 'react-router-dom'
import { FiPlus } from 'react-icons/fi'

const OrdersListHeader = () => {
    return (
        <div className="d-flex align-items-center gap-2 page-header-right-items-wrapper">
            <Link to="/orders/create" className="btn btn-primary modern-btn-primary">
                <FiPlus size={16} className='me-2' />
                <span>Crear Nueva Orden</span>
            </Link>
        </div>
    )
}

export default OrdersListHeader
