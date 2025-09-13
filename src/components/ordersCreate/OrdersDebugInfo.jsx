import React, { useState, useEffect } from 'react';
import ordersService from '@/utils/ordersService'

const OrdersDebugInfo = () => {
    const [orders, setOrders] = useState([]);
    const [isVisible, setIsVisible] = useState(false);

    const loadOrders = () => {
        try {
            const ordersData = JSON.parse(localStorage.getItem('ordenes') || '[]');
            setOrders(ordersData);
        } catch (e) {
            console.error('Error loading orders:', e);
            setOrders([]);
        }
    };

    useEffect(() => {
        loadOrders();
    }, []);

    const clearOrders = () => {
        if (window.confirm('¿Está seguro de eliminar todas las órdenes?')) {
            try {
                // create a backup before clearing
                const raw = localStorage.getItem('ordenes')
                if (raw && raw.length) {
                    const stamp = new Date().toISOString().replace(/[:.]/g,'-')
                    try { localStorage.setItem('ordenes_backup_' + stamp, raw) } catch(e){}
                }
                try { ordersStorage.replaceOrders([]) } catch (e) { localStorage.removeItem('ordenes') }
                setOrders([])
            } catch (e) {
                console.error('Failed to clear orders safely', e)
            }
        }
    };

    return (
        <div className="position-fixed top-0 end-0 p-3" style={{ zIndex: 1050 }}>
            <button 
                className="btn btn-sm btn-outline-info mb-2"
                onClick={() => setIsVisible(!isVisible)}
            >
                Debug Órdenes ({orders.length})
            </button>
            
            {isVisible && (
                <div className="card" style={{ width: '300px', maxHeight: '400px', overflow: 'auto' }}>
                    <div className="card-header d-flex justify-content-between align-items-center">
                        <h6 className="mb-0">Órdenes en localStorage</h6>
                        <button 
                            className="btn btn-sm btn-outline-secondary"
                            onClick={loadOrders}
                        >
                            Actualizar
                        </button>
                    </div>
                    <div className="card-body">
                        <p className="small mb-2">Total: {orders.length} órdenes</p>
                        
                        {orders.length === 0 ? (
                            <p className="text-muted small">No hay órdenes guardadas</p>
                        ) : (
                            orders.slice(-5).map((order, index) => (
                                <div key={order.id || index} className="border-bottom mb-2 pb-2">
                                    <div className="small">
                                        <strong>{order.orderCode || 'Sin código'}</strong>
                                    </div>
                                    <div className="small text-muted">
                                        Cliente: {order.clientName || 'Sin nombre'}
                                    </div>
                                    <div className="small text-muted">
                                        Total: ${order.total || 0}
                                    </div>
                                    <div className="small text-muted">
                                        Productos: {order.products ? order.products.length : 0}
                                    </div>
                                </div>
                            ))
                        )}
                        
                        {orders.length > 5 && (
                            <p className="small text-muted">...mostrando últimas 5 de {orders.length}</p>
                        )}
                        
                        {orders.length > 0 && (
                            <button 
                                className="btn btn-sm btn-outline-danger mt-2"
                                onClick={clearOrders}
                            >
                                Limpiar todas
                            </button>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default OrdersDebugInfo;
