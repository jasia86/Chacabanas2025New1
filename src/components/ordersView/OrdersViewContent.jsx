import React, { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import Input from '@/components/shared/Input'
import MeasurementsForm from '@/components/ordersCreate/MeasurementsForm'
import topTost from '@/utils/topTost'
import { findOrderIndex, findOrder } from '@/utils/orders'
import ordersService from '@/utils/ordersService'

const OrdersViewContent = () => {
    const location = useLocation()
    const navigate = useNavigate()
    const query = new URLSearchParams(location.search)
    const orderCodeQuery = query.get('orderCode') || query.get('id') || ''

    const [order, setOrder] = useState(null)
    const [form, setForm] = useState({ clientName: '', email: '', clientRnc: '', phone: '', notes: '' })
    const [measurements, setMeasurements] = useState({})
    const [products, setProducts] = useState([])
    const [calculatedTotal, setCalculatedTotal] = useState(0)
    const [newPaymentAmount, setNewPaymentAmount] = useState(0)
    const [newPaymentMethod, setNewPaymentMethod] = useState('efectivo')
    const [newPaymentNote, setNewPaymentNote] = useState('')

    const formatDateOnly = (d) => {
        try {
            const date = d ? new Date(d) : null
            if (!date || isNaN(date.getTime())) return ''
            const dd = String(date.getDate()).padStart(2, '0')
            const mm = String(date.getMonth() + 1).padStart(2, '0')
            const yyyy = date.getFullYear()
            return `${dd}/${mm}/${yyyy}`
        } catch (e) { return '' }
    }

    const handlePrintReceipt = (payment) => {
        // Calcular totales para el recibo
        const payments = Array.isArray(order.payments) ? order.payments : [];
        const paymentsSum = payments.reduce((sum, p) => sum + Number(p.amount || 0), 0);
        const currentTotal = Number(order.total || 0);
        const pendingBalance = currentTotal - paymentsSum;

        // Crear contenido del recibo para impresión
        const receiptContent = `
            <html>
            <head>
                <title>Recibo de Pago - Orden ${order.orderCode || order.id}</title>
                <style>
                    body { font-family: Arial, sans-serif; margin: 20px; }
                    .header { text-align: center; border-bottom: 2px solid #000; padding-bottom: 10px; margin-bottom: 20px; }
                    .receipt-info { margin-bottom: 20px; }
                    .payment-details { border: 1px solid #ccc; padding: 15px; margin: 20px 0; }
                    .order-summary { border: 1px solid #ccc; padding: 15px; margin: 20px 0; background-color: #f9f9f9; }
                    .signature-section { border-top: 1px solid #000; margin-top: 40px; padding-top: 20px; }
                    .signature-line { border-bottom: 1px solid #000; width: 300px; margin: 20px 0; }
                    .footer { text-align: center; font-size: 12px; color: #666; margin-top: 30px; }
                    @media print {
                        body { margin: 0; }
                        .no-print { display: none; }
                    }
                </style>
            </head>
            <body>
                <div class="header">
                    <h1>ChacabanasRD</h1>
                    <h3>RECIBO DE PAGO</h3>
                </div>

                <div class="receipt-info">
                    <div><strong>Fecha:</strong> ${new Date().toLocaleDateString('es-ES')}</div>
                    <div><strong>Orden:</strong> ${order.orderCode || order.id}</div>
                    <div><strong>Cliente:</strong> ${form.clientName || 'Cliente Desconocido'}</div>
                    ${form.clientRnc ? `<div><strong>RNC:</strong> ${form.clientRnc}</div>` : ''}
                    ${form.phone ? `<div><strong>Teléfono:</strong> ${form.phone}</div>` : ''}
                </div>

                <div class="order-summary">
                    <h4>Resumen de la Orden</h4>
                    <div><strong>Total de la Orden:</strong> RD$${currentTotal.toLocaleString('es-DO', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</div>
                    <div><strong>Total Pagado:</strong> RD$${paymentsSum.toLocaleString('es-DO', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</div>
                    <div><strong>Saldo Pendiente:</strong> RD$${pendingBalance.toLocaleString('es-DO', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</div>
                </div>

                <div class="payment-details">
                    <h4>Detalles del Pago Actual</h4>
                    <div><strong>ID del Pago:</strong> ${payment.id}</div>
                    <div><strong>Fecha del Pago:</strong> ${formatDateOnly(payment.date)}</div>
                    <div><strong>Monto Pagado:</strong> RD$${Number(payment.amount).toLocaleString('es-DO', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</div>
                    <div><strong>Método de Pago:</strong> ${payment.method || 'No especificado'}</div>
                    ${payment.note ? `<div><strong>Nota:</strong> ${payment.note}</div>` : ''}
                </div>

                <div class="signature-section">
                    <div style="display: flex; justify-content: space-between; align-items: flex-end;">
                        <div>
                            <p><strong>Recibido por:</strong></p>
                            <div class="signature-line"></div>
                            <p style="font-size: 12px; margin-top: 5px;">ChacabanasRD</p>
                        </div>
                        <div>
                            <p><strong>Firma del Cliente:</strong></p>
                            <div class="signature-line"></div>
                            <p style="font-size: 12px; margin-top: 5px;">${form.clientName || 'Cliente'}</p>
                        </div>
                    </div>
                </div>

                <div class="footer">
                    <p>Chacabanas | Camisas | Uniformes</p>
                    <p>Tel. 809-726-3081 | 809-726-3082 | L-V 8am - 5pm S-9am - 2pm</p>
                    <p>Dirección 📍Av. México</p>
                    <p>Recibo generado el ${new Date().toLocaleString('es-ES')}</p>
                </div>

                <div class="no-print" style="text-align: center; margin-top: 20px;">
                    <button onclick="window.print()" style="padding: 10px 20px; background: #007bff; color: white; border: none; border-radius: 5px; cursor: pointer;">
                        Imprimir Recibo
                    </button>
                </div>
            </body>
            </html>
        `;

        // Abrir nueva ventana con el contenido del recibo
        const printWindow = window.open('', '_blank', 'width=900,height=700');
        printWindow.document.write(receiptContent);
        printWindow.document.close();
    }

    // Efecto para calcular el total cuando cambien los productos
    useEffect(() => {
        if (products.length) {
            const newTotal = products.reduce((acc, p) => acc + (Number(p.unitPrice || 0) * Number(p.qty || 0)), 0);
            setCalculatedTotal(newTotal);
        }
    }, [products]);

    useEffect(() => {
        if (!orderCodeQuery) return
        
        const loadOrder = async () => {
            try {
                // Primero intentar cargar por orderCode
                let response = await fetch(`/api/get_orden.php?orderCode=${encodeURIComponent(orderCodeQuery)}`);
                if (!response.ok) {
                    // Si no funciona por orderCode, intentar por ID
                    response = await fetch(`/api/get_orden.php?id=${encodeURIComponent(orderCodeQuery)}`);
                }
                
                if (response.ok) {
                    const ord = await response.json();
                    if (ord) {
                        setOrder(ord);
                        setForm({
                            clientName: (() => {
                                const raw = ord.clientName || ''
                                return (raw && !/^\d+$/.test(raw) && !raw.startsWith('#')) ? raw : (ord.cliente_name || 'Cliente Desconocido')
                            })(),
                            email: ord.email || '',
                            clientRnc: ord.clientRnc || '',
                            phone: ord.phone || '',
                            deliveryDate: ord.deliveryDate ? (new Date(ord.deliveryDate).toISOString().slice(0,10)) : '',
                            notes: ord.notes || ''
                        });
                        setMeasurements(ord.measurements || {});
                        setProducts(ord.products || []);
                    } else {
                        setOrder(null);
                    }
                } else {
                    console.error('Error fetching order');
                    setOrder(null);
                }
            } catch (e) {
                console.error('Error loading order:', e);
                setOrder(null);
            }
        };
        
        loadOrder();
    }, [orderCodeQuery])

    useEffect(() => {
        if (!order) return;
        const payments = Array.isArray(order.payments) ? order.payments : [];
        const paymentsSum = payments.reduce((sum, p) => sum + Number(p.amount || 0), 0);
        const pending = Number(order.total || 0) - paymentsSum;
        setNewPaymentAmount(pending > 0 ? pending : 0);
        setNewPaymentNote(`Pago de orden ${order.orderCode || order.id}`);
    }, [order])

    const handleSave = async (e) => {
        if (e && e.preventDefault) e.preventDefault()
        
        if (!order) {
            topTost({ title: 'Orden no encontrada', icon: 'error' })
            return
        }
        
        // Calcular total de productos
        let computedTotal = 0
        try {
            if (Array.isArray(products) && products.length) {
                computedTotal = products.reduce((acc, p) => acc + (Number(p.unitPrice || 0) * Number(p.qty || 0)), 0)
            }
        } catch (e) { }

        // Validar si el total es desproporcionado comparado con los pagos
        const payments = Array.isArray(order.payments) ? order.payments : [];
        const paymentsSum = payments.reduce((sum, p) => sum + Number(p.amount || 0), 0);
        
        // Si hay pagos y el total es más de 5 veces la suma de pagos, mostrar advertencia
        if (payments.length > 0 && computedTotal > paymentsSum * 5) {
            const confirmHighTotal = window.confirm(
                `ADVERTENCIA: El total (${computedTotal.toLocaleString('es-DO', {minimumFractionDigits: 2})}) es más de 5 veces mayor que la suma de pagos (${paymentsSum.toLocaleString('es-DO', {minimumFractionDigits: 2})}). ` +
                `Esto causará que aparezca un saldo pendiente muy alto en el dashboard. ¿Está seguro que este total es correcto?`
            );
            
            if (!confirmHighTotal) {
                // Si no confirma, ajustar el total a la suma de pagos o al valor sugerido
                const suggestedTotal = prompt(
                    `Ingrese un nuevo total más adecuado (sugerencia: ${paymentsSum.toLocaleString('es-DO', {minimumFractionDigits: 2})})`,
                    paymentsSum
                );
                
                if (suggestedTotal === null) return; // Canceló la operación
                computedTotal = Number(suggestedTotal) || paymentsSum;
            }
        }

        const updateData = {
            id: order.id,
            orderCode: order.orderCode,
            clientId: order.clientId,
            clientName: form.clientName,
            email: form.email,
            clientRnc: form.clientRnc,
            phone: form.phone,
            deliveryDate: form.deliveryDate ? new Date(form.deliveryDate).toISOString().slice(0, 10) : null,
            notes: form.notes,
            total: Number(computedTotal),
            status: order.status || 'Pendiente',
            products: products,
            pagos: payments
        };

        try {
            const response = await fetch('/api/update_orden.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(updateData),
            });

            const result = await response.json();

            if (response.ok && result.success) {
                // Actualizar el estado local
                const updatedOrder = { ...order, ...updateData };
                setOrder(updatedOrder);
                topTost({ title: 'Orden actualizada', icon: 'success' });
                setTimeout(() => navigate('/orders/list'), 700);
            } else {
                topTost({ title: result.error || 'Error al guardar', icon: 'error' });
            }
        } catch (error) {
            console.error('Error updating order:', error);
            topTost({ title: 'Error de conexión', icon: 'error' });
        }
    }

    const handleDelete = async () => {
        if (!order) return
        
        try {
            const response = await fetch('/api/delete_orden.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ id: order.id }),
            });

            const result = await response.json();

            if (response.ok && result.success) {
                topTost({ title: 'Orden eliminada', icon: 'success' });
                setTimeout(() => navigate('/orders/list'), 600);
            } else {
                topTost({ title: result.error || 'Error al eliminar', icon: 'error' });
            }
        } catch (error) {
            console.error('Error deleting order:', error);
            topTost({ title: 'Error de conexión', icon: 'error' });
        }
    }

    const handleAddPayment = async (amount, method = 'efectivo', note = '') => {
        try {
            if (!order) return

            // Confirmar si el pago supera el saldo pendiente
            const currentPayments = Array.isArray(order.payments) ? order.payments : [];
            const paymentsSum = currentPayments.reduce((sum, p) => sum + Number(p.amount || 0), 0);
            const currentBalance = Number(order.total || 0) - paymentsSum;

            if (Number(amount) > currentBalance && currentBalance > 0) {
                if (!confirm(`El pago supera el saldo pendiente ($${currentBalance.toLocaleString('es-DO', {minimumFractionDigits: 2})}). ¿Deseas continuar?`)) return
            }

            const paymentData = {
                orden_id: order.id,
                amount: Number(amount),
                method: method,
                paymentDate: new Date().toISOString().split('T')[0],
                note: note
            };

            const response = await fetch('/api/create_pago.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(paymentData),
            });

            const result = await response.json();

            if (response.ok && result.success) {
                // Recargar la orden para mostrar el pago actualizado
                const loadOrder = async () => {
                    try {
                        const response = await fetch(`/api/get_orden.php?id=${order.id}`);
                        if (response.ok) {
                            const updatedOrder = await response.json();
                            if (updatedOrder) {
                                setOrder(updatedOrder);
                                topTost({ title: 'Pago agregado correctamente', icon: 'success' });
                                // Notificar a la lista de órdenes que se actualizó
                                window.dispatchEvent(new CustomEvent('ordenes:updated', { detail: {} }));
                            }
                        }
                    } catch (e) {
                        console.error('Error recargando orden:', e);
                    }
                };
                await loadOrder();
            } else {
                topTost({ title: result.error || 'Error al agregar pago', icon: 'error' });
            }
        } catch (e) {
            console.error('Error al agregar pago:', e);
            topTost({ title: 'Error de conexión', icon: 'error' });
        }
    }

    const handleEditPayment = async (paymentId) => {
        try {
            if (!order) return
            const p = (order.payments || []).find(x => String(x.id) === String(paymentId))
            if (!p) { topTost({ title: 'Pago no encontrado', icon: 'error' }); return }

            const newAmountStr = prompt('Nuevo monto:', String(p.amount || ''))
            if (newAmountStr === null) return // cancel
            const newAmount = Number(newAmountStr)
            if (isNaN(newAmount) || newAmount < 0) { topTost({ title: 'Monto inválido', icon: 'error' }); return }

            const newMethod = prompt('Método (efectivo, transferencia, tarjeta):', p.method || 'efectivo') || p.method
            const newNote = prompt('Nota (opcional):', p.note || '') || ''

            const response = await fetch('/api/update_pago.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    id: paymentId,
                    amount: newAmount,
                    method: newMethod,
                    note: newNote
                }),
            });

            const result = await response.json();

            if (response.ok && result.success) {
                // Recargar la orden para mostrar los pagos actualizados
                const loadOrder = async () => {
                    try {
                        const response = await fetch(`/api/get_orden.php?id=${order.id}`);
                        if (response.ok) {
                            const updatedOrder = await response.json();
                            if (updatedOrder) {
                                setOrder(updatedOrder);
                                topTost({ title: 'Pago actualizado correctamente', icon: 'success' });
                                // Notificar a la lista de órdenes que se actualizó
                                window.dispatchEvent(new CustomEvent('ordenes:updated', { detail: {} }));
                            }
                        }
                    } catch (e) {
                        console.error('Error recargando orden:', e);
                    }
                };
                await loadOrder();
            } else {
                topTost({ title: result.error || 'Error al actualizar pago', icon: 'error' });
            }
        } catch (e) {
            console.error('Error al editar pago:', e);
            topTost({ title: 'Error de conexión', icon: 'error' });
        }
    }

    const handleDeletePayment = async (paymentId) => {
        try {
            if (!order) return
            if (!confirm('¿Eliminar este pago? Esta acción no se puede deshacer.')) return

            const response = await fetch('/api/delete_pago.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ id: paymentId }),
            });

            const result = await response.json();

            if (response.ok && result.success) {
                // Recargar la orden para mostrar los pagos actualizados
                const loadOrder = async () => {
                    try {
                        const response = await fetch(`/api/get_orden.php?id=${order.id}`);
                        if (response.ok) {
                            const updatedOrder = await response.json();
                            if (updatedOrder) {
                                setOrder(updatedOrder);
                                topTost({ title: 'Pago eliminado correctamente', icon: 'success' });
                                // Notificar a la lista de órdenes que se actualizó
                                window.dispatchEvent(new CustomEvent('ordenes:updated', { detail: {} }));
                            }
                        }
                    } catch (e) {
                        console.error('Error recargando orden:', e);
                    }
                };
                await loadOrder();
            } else {
                topTost({ title: result.error || 'Error al eliminar pago', icon: 'error' });
            }
        } catch (e) {
            console.error('Error al eliminar pago:', e);
            topTost({ title: 'Error de conexión', icon: 'error' });
        }
    }

    if (!order) {
        return (
            <div className='col-lg-12'>
                <div className='card'>
                    <div className='card-body'>
                        <h5>Orden no encontrada</h5>
                        <p className='text-muted'>Asegúrate de abrir la orden desde la lista o con un código válido.</p>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className='col-lg-12'>
            <div className='card'>
                <div className='card-body'>
                    <form onSubmit={handleSave}>
                        <div className='row'>
                            <div className='col-lg-6'>
                                <h5>Detalles del cliente</h5>
                                <Input label={'Cliente'} labelId={'viewClientName'} name={'clientName'} value={form.clientName} onChange={(e) => setForm({ ...form, clientName: e.target.value })} />
                                <Input label={'Email'} labelId={'viewClientEmail'} name={'email'} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                                <Input label={'Teléfono'} labelId={'viewClientPhone'} name={'phone'} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                                <Input label={'RNC'} labelId={'viewClientRnc'} name={'clientRnc'} value={form.clientRnc} onChange={(e) => setForm({ ...form, clientRnc: e.target.value })} />
                                <Input label={'Notas'} labelId={'viewNotes'} name={'notes'} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
                            </div>
                            <div className='col-lg-6'>
                                <h6>Productos</h6>
                                    <div className='mb-2'>
                                        <label className='form-label'>Fecha de Entrega</label>
                                        <input type='date' className='form-control' value={form.deliveryDate || ''} onChange={(e) => setForm({ ...form, deliveryDate: e.target.value })} />
                                    </div>
                                {products.map((p, idx) => (
                                    <div key={p.id} className='card mb-2 p-2'>
                                        <div className='d-flex gap-2 align-items-center mb-2'>
                                            <div style={{width:34, height:34}} className='d-flex align-items-center justify-content-center rounded bg-light'>
                                                {(() => {
                                                    const map = { Chacabana: '🏝️', Pantalon: '👖', Camisa: '👔' }
                                                    return <span style={{fontSize:16}}>{map[p.productType] || String(p.productType || '').charAt(0) || '•'}</span>
                                                })()}
                                            </div>
                                            <strong>{p.productType}</strong>
                                            <div>Cantidad: <input type='number' className='form-control d-inline-block ms-2' style={{width:80}} min={1} max={10} value={p.qty} onChange={(e)=>{ const cp=[...products]; cp[idx].qty = Math.max(1, Math.min(10, parseInt(e.target.value||1))); setProducts(cp)}} /></div>
                                            <div>Precio: <input type='number' className='form-control d-inline-block ms-2' style={{width:120}} min={0} value={p.unitPrice} onChange={(e)=>{ const cp=[...products]; cp[idx].unitPrice = parseFloat(e.target.value||0); setProducts(cp)}} /></div>
                                        </div>
                                            <div className='mb-2'>
                                                <label className='form-label fs-12'>Descripción (color / tela / nota)</label>
                                                <input className='form-control' value={p.description || ''} onChange={(e) => { const cp=[...products]; cp[idx].description = e.target.value; setProducts(cp) }} placeholder='Ej: azul, lino, corte slim' />
                                            </div>
                                            <MeasurementsForm measurements={p.measurements || {}} setMeasurements={(m) => { const cp=[...products]; cp[idx].measurements = m; setProducts(cp); }} prefix={`p${p.id}`} />
                                    </div>
                                ))}
                                <div className='card mt-3 p-3'>
                                    <h6>Resumen de pagos</h6>
                                    {(() => {
                                        const paymentsSum = (order?.payments || []).reduce((a,b)=>a+Number(b.amount||0),0);
                                        const currentTotal = Number(order?.total || 0);
                                        const pendingBalance = currentTotal - paymentsSum;
                                        
                                        // Verificar si el total calculado de productos difiere del total guardado
                                        const hasProductsCalculatedTotal = products.length > 0 && calculatedTotal > 0;
                                        const totalDiffers = hasProductsCalculatedTotal && Math.abs(calculatedTotal - currentTotal) > 0.01;
                                        
                                        return (
                                            <>
                                                <div className="d-flex align-items-center mb-2">
                                                    <div className="flex-grow-1">Total: <strong>{currentTotal.toFixed(2)}</strong></div>
                                                    {totalDiffers && (
                                                        <div className="d-flex align-items-center">
                                                            <span className="text-warning me-2">
                                                                <i className="fas fa-info-circle"></i> Total calculado: {calculatedTotal.toFixed(2)}
                                                            </span>
                                                            <button 
                                                                type="button" 
                                                                className="btn btn-xs btn-warning"
                                                                    onClick={() => {
                                                                    // Modificar el estado local de la orden para actualizar el total
                                                                    const updatedOrder = {...order, total: calculatedTotal};
                                                                    const updatedBalance = calculatedTotal - paymentsSum;
                                                                    updatedOrder.balance = Number(updatedBalance.toFixed(2));
                                                                    setOrder(updatedOrder);
                                                                    
                                                                    // También actualizar el localStorage (usar ordersStorage importado)
                                                                    try {
                                                                        const orders = JSON.parse(localStorage.getItem('ordenes') || '[]');
                                                                        const idx = findOrderIndex(orders, { orderCode: orderCodeQuery, orderId: orderCodeQuery });
                                                                        if (idx !== -1) {
                                                                            orders[idx].total = calculatedTotal;
                                                                            orders[idx].balance = Number(updatedBalance.toFixed(2));
                                                                            try { ordersService.saveOrders(orders) } catch (e) { localStorage.setItem('ordenes', JSON.stringify(orders)) }
                                                                            topTost({ title: 'Total actualizado', icon: 'success' });
                                                                        }
                                                                    } catch (e) {
                                                                        console.error(e);
                                                                    }
                                                                }}
                                                            >
                                                                Aplicar
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                                <div>Pagos registrados: <strong>{paymentsSum.toFixed(2)}</strong></div>
                                                <div>Pendiente: <strong className={pendingBalance < 0 ? 'text-success' : pendingBalance > 0 ? 'text-warning' : ''}>{pendingBalance.toFixed(2)}</strong></div>
                                            </>
                                        );
                                    })()}

                                    <hr />
                                    <h6 className='mt-2'>Historial de pagos</h6>
                                    {Array.isArray(order?.payments) && order.payments.length ? (
                                        <ul className='list-group mb-3'>
                                            {order.payments.map(p => (
                                                    <li key={p.id} className='list-group-item d-flex justify-content-between align-items-center'>
                                                        <div>
                                                            <div><strong>{Number(p.amount).toFixed(2)}</strong> — {p.method}</div>
                                                            <div className='text-muted fs-12'>{formatDateOnly(p.date)} {p.note ? `· ${p.note}` : ''}</div>
                                                        </div>
                                                        <div className='d-flex gap-2 align-items-center'>
                                                            <div className='text-muted fs-12 me-2'>ID: {p.id}</div>
                                                            <button className='btn btn-sm btn-outline-info' onClick={() => handlePrintReceipt(p)} title="Imprimir Recibo">
                                                                <i className="fas fa-print"></i>
                                                            </button>
                                                            <button className='btn btn-sm btn-outline-primary' onClick={() => handleEditPayment(p.id)}>Editar</button>
                                                            <button className='btn btn-sm btn-outline-danger' onClick={() => handleDeletePayment(p.id)}>Eliminar</button>
                                                        </div>
                                                    </li>
                                                ))}
                                        </ul>
                                    ) : (
                                        <div className='text-muted mb-3'>No hay pagos registrados.</div>
                                    )}

                                    <div>
                                        <h6>Agregar pago</h6>
                                        <div className='d-flex gap-2'>
                                            <input type='number' className='form-control' placeholder='Monto' min={0} step='0.01' value={newPaymentAmount} onChange={(e) => setNewPaymentAmount(Number(e.target.value))} />
                                            <select className='form-control' value={newPaymentMethod} onChange={(e) => setNewPaymentMethod(e.target.value)}>
                                                <option value='efectivo'>Efectivo</option>
                                                <option value='transferencia'>Transferencia</option>
                                                <option value='tarjeta'>Tarjeta</option>
                                            </select>
                                        </div>
                                        <div className='mt-2 d-flex gap-2'>
                                            <input className='form-control' placeholder='Nota (opcional)' value={newPaymentNote} onChange={(e) => setNewPaymentNote(e.target.value)} />
                                            <button className='btn btn-primary' onClick={() => {
                                                if (!newPaymentAmount || newPaymentAmount <= 0) { topTost({ title: 'Monto inválido', icon: 'error' }); return }
                                                handleAddPayment(newPaymentAmount, newPaymentMethod, newPaymentNote)
                                            }}>Agregar</button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className='mt-3 d-flex gap-2'>
                            <button type='submit' className='btn btn-primary'>Guardar cambios</button>
                            <button type='button' className='btn btn-danger' onClick={handleDelete}>Eliminar orden</button>
                            <a className='btn btn-light' href='/orders/list'>Cancelar</a>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    )
}

export default OrdersViewContent
