import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

const SimpleInvoiceCreate = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    
    // Estados del formulario
    const [invoiceData, setInvoiceData] = useState({
        numero_factura: `FAC-${Date.now()}`,
        fecha_emision: new Date().toISOString().split('T')[0],
        fecha_vencimiento: '',
        cliente_nombre: '',
        cliente_email: '',
        cliente_telefono: '',
        cliente_direccion: '',
        orden_id: null,
        orden_code: null,
        metodo_pago: 'Efectivo',
        nota: '',
        terminos: 'Pago a 30 días. Intereses de mora del 2% mensual.',
        ncf: '',
        apply_itbis: true,
        pago_inmediato: false,
        monto_pago: 0,
        metodo_pago_pago: 'Efectivo'
    });

    const [items, setItems] = useState([
        {
            id: 1,
            product: '',
            description: '',
            qty: 1,
            price: 0
        }
    ]);

    const [loading, setLoading] = useState(false);
    const [orderData, setOrderData] = useState(null);

    // Cargar datos de orden si viene de una orden
    useEffect(() => {
        const orderCode = searchParams.get('orderCode');
        const orderId = searchParams.get('orderId');
        
        if (orderCode || orderId) {
            loadOrderData(orderCode, orderId);
        }
    }, [searchParams]);

    const loadOrderData = async (orderCode, orderId) => {
        try {
            setLoading(true);
            const response = await fetch(`/api/get_orden.php?${orderCode ? `code=${orderCode}` : `id=${orderId}`}`);
            const data = await response.json();
            
            if (data.success && data.orden) {
                const order = data.orden;
                setOrderData(order);
                
                // Prellenar datos de la factura con datos de la orden
                setInvoiceData(prev => ({
                    ...prev,
                    orden_id: order.id,
                    orden_code: order.code,
                    cliente_nombre: order.client_name || '',
                    cliente_email: order.client_email || '',
                    cliente_telefono: order.client_phone || '',
                    cliente_direccion: order.client_address || ''
                }));

                // Prellenar items si existen productos en la orden
                if (order.products && order.products.length > 0) {
                    const orderItems = order.products.map((product, index) => ({
                        id: index + 1,
                        product: product.name || '',
                        description: product.description || '',
                        qty: parseInt(product.quantity) || 1,
                        price: parseFloat(product.price) || 0
                    }));
                    setItems(orderItems);
                }
            }
        } catch (error) {
            console.error('Error cargando orden:', error);
            alert('Error al cargar datos de la orden');
        } finally {
            setLoading(false);
        }
    };

    // Calcular totales
    const calculateTotals = () => {
        const subtotal = items.reduce((sum, item) => sum + (item.qty * item.price), 0);
        const itbis = invoiceData.apply_itbis ? subtotal * 0.18 : 0;
        const total = subtotal + itbis;
        
        return { subtotal, itbis, total };
    };

    const { subtotal, itbis, total } = calculateTotals();

    // Manejar cambios en el formulario
    const handleInputChange = (field, value) => {
        setInvoiceData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    // Manejar cambios en items
    const handleItemChange = (id, field, value) => {
        setItems(prev => prev.map(item => 
            item.id === id ? { ...item, [field]: value } : item
        ));
    };

    // Agregar nuevo item
    const addItem = () => {
        const newId = Math.max(...items.map(i => i.id)) + 1;
        setItems(prev => [...prev, {
            id: newId,
            product: '',
            description: '',
            qty: 1,
            price: 0
        }]);
    };

    // Eliminar item
    const removeItem = (id) => {
        if (items.length > 1) {
            setItems(prev => prev.filter(item => item.id !== id));
        }
    };

    // Guardar factura
    const handleSave = async () => {
        try {
            // Validaciones
            if (!invoiceData.cliente_nombre.trim()) {
                alert('El nombre del cliente es requerido');
                return;
            }

            if (items.some(item => !item.product.trim() || item.qty <= 0 || item.price <= 0)) {
                alert('Todos los items deben tener producto, cantidad y precio válidos');
                return;
            }

            setLoading(true);

            // Preparar datos para enviar
            const dataToSend = {
                ...invoiceData,
                items: items.map(item => ({
                    product: item.product,
                    description: item.description,
                    qty: item.qty,
                    price: item.price
                }))
            };

            console.log('Enviando datos:', dataToSend);

            // Enviar a API de debug
            const response = await fetch('/api/debug_simple_invoice.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(dataToSend)
            });

            console.log('Response status:', response.status);
            console.log('Response headers:', response.headers);
            
            const responseText = await response.text();
            console.log('Response text:', responseText);
            
            const result = JSON.parse(responseText);
            console.log('Respuesta:', result);

            if (response.ok && result.success) {
                alert('✅ Factura creada exitosamente!');
                
                // Guardar en localStorage para vista
                const facturaForStorage = {
                    id: result.data.id,
                    numero_factura: result.data.numero_factura,
                    fecha_emision: result.data.fecha_emision,
                    cliente_nombre: invoiceData.cliente_nombre,
                    cliente_email: invoiceData.cliente_email,
                    cliente_telefono: invoiceData.cliente_telefono,
                    cliente_direccion: invoiceData.cliente_direccion,
                    items: items,
                    subtotal: subtotal,
                    itbis: itbis,
                    total: result.data.total,
                    estado: result.data.estado,
                    metodo_pago: invoiceData.metodo_pago,
                    nota: invoiceData.nota,
                    terminos: invoiceData.terminos
                };

                // Guardar en localStorage
                const facturas = JSON.parse(localStorage.getItem('facturas') || '[]');
                facturas.push(facturaForStorage);
                localStorage.setItem('facturas', JSON.stringify(facturas));

                // Navegar a lista de facturas
                navigate('/invoices/list');
            } else {
                throw new Error(result.error || 'Error desconocido');
            }

        } catch (error) {
            console.error('Error completo:', error);
            console.error('Response text que causó el error:', responseText);
            
            let errorMessage = 'Error desconocido';
            if (error.name === 'SyntaxError') {
                errorMessage = `Error de formato de respuesta del servidor. Respuesta recibida: ${responseText.substring(0, 200)}...`;
            } else {
                errorMessage = error.message;
            }
            
            alert(`❌ Error al guardar factura: ${errorMessage}`);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="d-flex justify-content-center align-items-center" style={{ height: '200px' }}>
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Cargando...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="container-fluid">
            <div className="row">
                <div className="col-12">
                    <div className="page-title-box">
                        <h4 className="page-title">📄 Crear Factura - Módulo Simplificado</h4>
                        {orderData && (
                            <div className="alert alert-info">
                                <strong>📋 Datos cargados de la orden:</strong> {orderData.code} - {orderData.client_name}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="row">
                <div className="col-lg-8">
                    <div className="card">
                        <div className="card-header">
                            <h5 className="card-title">Información de la Factura</h5>
                        </div>
                        <div className="card-body">
                            {/* Información básica */}
                            <div className="row mb-3">
                                <div className="col-md-6">
                                    <label className="form-label">Número de Factura</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        value={invoiceData.numero_factura}
                                        onChange={(e) => handleInputChange('numero_factura', e.target.value)}
                                    />
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label">Fecha de Emisión</label>
                                    <input
                                        type="date"
                                        className="form-control"
                                        value={invoiceData.fecha_emision}
                                        onChange={(e) => handleInputChange('fecha_emision', e.target.value)}
                                    />
                                </div>
                            </div>

                            {/* Información del cliente */}
                            <h6 className="mb-3">👤 Información del Cliente</h6>
                            <div className="row mb-3">
                                <div className="col-md-6">
                                    <label className="form-label">Nombre del Cliente *</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        value={invoiceData.cliente_nombre}
                                        onChange={(e) => handleInputChange('cliente_nombre', e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label">Email</label>
                                    <input
                                        type="email"
                                        className="form-control"
                                        value={invoiceData.cliente_email}
                                        onChange={(e) => handleInputChange('cliente_email', e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="row mb-3">
                                <div className="col-md-6">
                                    <label className="form-label">Teléfono</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        value={invoiceData.cliente_telefono}
                                        onChange={(e) => handleInputChange('cliente_telefono', e.target.value)}
                                    />
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label">Dirección</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        value={invoiceData.cliente_direccion}
                                        onChange={(e) => handleInputChange('cliente_direccion', e.target.value)}
                                    />
                                </div>
                            </div>

                            {/* Items de la factura */}
                            <h6 className="mb-3">🛍️ Items de la Factura</h6>
                            <div className="table-responsive">
                                <table className="table table-bordered">
                                    <thead>
                                        <tr>
                                            <th>Producto</th>
                                            <th>Descripción</th>
                                            <th>Cantidad</th>
                                            <th>Precio</th>
                                            <th>Total</th>
                                            <th>Acción</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {items.map((item) => (
                                            <tr key={item.id}>
                                                <td>
                                                    <input
                                                        type="text"
                                                        className="form-control"
                                                        value={item.product}
                                                        onChange={(e) => handleItemChange(item.id, 'product', e.target.value)}
                                                        placeholder="Nombre del producto"
                                                    />
                                                </td>
                                                <td>
                                                    <input
                                                        type="text"
                                                        className="form-control"
                                                        value={item.description}
                                                        onChange={(e) => handleItemChange(item.id, 'description', e.target.value)}
                                                        placeholder="Descripción"
                                                    />
                                                </td>
                                                <td>
                                                    <input
                                                        type="number"
                                                        className="form-control"
                                                        value={item.qty}
                                                        onChange={(e) => handleItemChange(item.id, 'qty', parseInt(e.target.value) || 0)}
                                                        min="1"
                                                    />
                                                </td>
                                                <td>
                                                    <input
                                                        type="number"
                                                        className="form-control"
                                                        value={item.price}
                                                        onChange={(e) => handleItemChange(item.id, 'price', parseFloat(e.target.value) || 0)}
                                                        min="0"
                                                        step="0.01"
                                                    />
                                                </td>
                                                <td>
                                                    <strong>${(item.qty * item.price).toFixed(2)}</strong>
                                                </td>
                                                <td>
                                                    <button
                                                        type="button"
                                                        className="btn btn-danger btn-sm"
                                                        onClick={() => removeItem(item.id)}
                                                        disabled={items.length === 1}
                                                    >
                                                        🗑️
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            <button
                                type="button"
                                className="btn btn-secondary mb-3"
                                onClick={addItem}
                            >
                                ➕ Agregar Item
                            </button>
                        </div>
                    </div>
                </div>

                <div className="col-lg-4">
                    <div className="card">
                        <div className="card-header">
                            <h5 className="card-title">💰 Resumen</h5>
                        </div>
                        <div className="card-body">
                            <div className="d-flex justify-content-between mb-2">
                                <span>Subtotal:</span>
                                <strong>${subtotal.toFixed(2)}</strong>
                            </div>
                            
                            <div className="form-check mb-2">
                                <input
                                    className="form-check-input"
                                    type="checkbox"
                                    checked={invoiceData.apply_itbis}
                                    onChange={(e) => handleInputChange('apply_itbis', e.target.checked)}
                                />
                                <label className="form-check-label">
                                    Aplicar ITBIS (18%)
                                </label>
                            </div>

                            {invoiceData.apply_itbis && (
                                <div className="d-flex justify-content-between mb-2">
                                    <span>ITBIS (18%):</span>
                                    <strong>${itbis.toFixed(2)}</strong>
                                </div>
                            )}

                            <hr />
                            <div className="d-flex justify-content-between mb-3">
                                <span><strong>Total:</strong></span>
                                <strong className="text-primary">${total.toFixed(2)}</strong>
                            </div>

                            {/* Método de pago */}
                            <div className="mb-3">
                                <label className="form-label">Método de Pago</label>
                                <select
                                    className="form-select"
                                    value={invoiceData.metodo_pago}
                                    onChange={(e) => handleInputChange('metodo_pago', e.target.value)}
                                >
                                    <option value="Efectivo">Efectivo</option>
                                    <option value="Transferencia">Transferencia</option>
                                    <option value="Tarjeta">Tarjeta</option>
                                    <option value="Cheque">Cheque</option>
                                </select>
                            </div>

                            {/* Pago inmediato */}
                            <div className="form-check mb-3">
                                <input
                                    className="form-check-input"
                                    type="checkbox"
                                    checked={invoiceData.pago_inmediato}
                                    onChange={(e) => handleInputChange('pago_inmediato', e.target.checked)}
                                />
                                <label className="form-check-label">
                                    Registrar pago inmediato
                                </label>
                            </div>

                            {invoiceData.pago_inmediato && (
                                <div className="mb-3">
                                    <label className="form-label">Monto del Pago</label>
                                    <input
                                        type="number"
                                        className="form-control"
                                        value={invoiceData.monto_pago}
                                        onChange={(e) => handleInputChange('monto_pago', parseFloat(e.target.value) || 0)}
                                        min="0"
                                        max={total}
                                        step="0.01"
                                        placeholder={`Máximo: $${total.toFixed(2)}`}
                                    />
                                </div>
                            )}

                            {/* Botones de acción */}
                            <div className="d-grid gap-2">
                                <button
                                    type="button"
                                    className="btn btn-success"
                                    onClick={handleSave}
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                                            Guardando...
                                        </>
                                    ) : (
                                        '💾 Guardar Factura'
                                    )}
                                </button>
                                
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={() => navigate('/invoices/list')}
                                >
                                    📋 Ver Facturas
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Notas adicionales */}
                    <div className="card mt-3">
                        <div className="card-header">
                            <h6 className="card-title">📝 Notas y Términos</h6>
                        </div>
                        <div className="card-body">
                            <div className="mb-3">
                                <label className="form-label">Nota</label>
                                <textarea
                                    className="form-control"
                                    rows={3}
                                    value={invoiceData.nota}
                                    onChange={(e) => handleInputChange('nota', e.target.value)}
                                    placeholder="Nota adicional para la factura"
                                />
                            </div>

                            <div className="mb-3">
                                <label className="form-label">Términos</label>
                                <textarea
                                    className="form-control"
                                    rows={3}
                                    value={invoiceData.terminos}
                                    onChange={(e) => handleInputChange('terminos', e.target.value)}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SimpleInvoiceCreate;
