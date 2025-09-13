import React from 'react'
import { FiLayers, FiUserPlus } from 'react-icons/fi'

const CustomersCreateHeader = () => {
    const handleClick = (e) => {
        if (e && e.preventDefault) e.preventDefault();
        // try to click the form submit button directly (more robust than relying on global event)
        try {
            const btn = document.getElementById('tabProfileSubmit');
            if (btn) {
                console.log('CustomersCreateHeader: found submit button, clicking it');
                btn.click();
                return;
            }
        } catch (err) {
            console.warn('CustomersCreateHeader: error clicking submit button', err);
        }
        // fallback: dispatch a global event so the form component can handle the save
        console.log('CustomersCreateHeader: dispatching createCustomer event');
        window.dispatchEvent(new CustomEvent('createCustomer'));
    };
    return (
        <div className="d-flex align-items-center gap-2 page-header-right-items-wrapper">
            <a href="#" className="btn btn-light-brand" onClick={handleClick}>
                <FiLayers size={16} className='me-2' />
                <span>Guardar como borrador</span>
            </a>
            <a href="#" className="btn btn-primary" onClick={handleClick}>
                <FiUserPlus size={16} className='me-2' />
                <span>Crear Cliente</span>
            </a>
        </div>
    )
}

export default CustomersCreateHeader