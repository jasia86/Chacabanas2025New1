import React, { useState, useEffect } from 'react'
import Input from '@/components/shared/Input'
import Select from 'react-select'
import MeasurementsForm from './MeasurementsForm'
import topTost from '@/utils/topTost'
import ordersService from '@/utils/ordersService'
import { useNavigate } from 'react-router-dom'
import { authFetch } from '@/utils/authFetch' // agregado

const OrdersCreateContent = () => {
    const [form, setForm] = useState({
        clientId: '',
        clientName: '',
    email: '',
        clientRnc: '',
        phone: '',
        notes: '',
        deliveryDate: ''
    })
    const [measurements, setMeasurements] = useState({})
    const [products, setProducts] = useState([
        // example: { id: 1, productType: 'Chacabana', qty: 1, unitPrice: 0, measurements: {} }
    ])
    const [inventory, setInventory] = useState([])
    const [clients, setClients] = useState([])
    const [isCreating, setIsCreating] = useState(false)
    const [clientsLoading, setClientsLoading] = useState(false)
    const [clientsError, setClientsError] = useState('')
    const navigate = useNavigate()

    useEffect(() => {
        const fetchData = async () => {
            try {
                setClientsLoading(true); setClientsError('')
                // Cargar clientes con token
                const clientsResponse = await authFetch('/api/get_clients.php');
                if (clientsResponse.ok) {
                    const clientsData = await clientsResponse.json();
                    setClients(clientsData);
                } else if (clientsResponse.status === 401) {
                    setClientsError('Sesión expirada o no autorizada');
                } else {
                    setClientsError('Error cargando clientes (HTTP ' + clientsResponse.status + ')');
                }
                // Cargar inventario con token
                const inventoryResponse = await authFetch('/api/get_inventarios.php');
                if (inventoryResponse.ok) {
                    const inventoryData = await inventoryResponse.json();
                    setInventory(inventoryData);
                }
            } catch (e) {
                console.error('Error loading data:', e);
                setClientsError('Fallo de red');
            } finally {
                setClientsLoading(false)
            }
        };
        fetchData();
    }, [])

    const genOrderCode = async () => {
        try {
            const response = await fetch('/api/get_ordenes.php');
            if (!response.ok) throw new Error('Bad response');
            let orders = [];
            try {
                orders = await response.json();
            } catch (_) {
                // fallback if JSON parsing fails
                orders = [];
            }
            let maxNum = 0;
            if (Array.isArray(orders) && orders.length > 0) {
                for (const order of orders) {
                    const code = order?.orderCode || '';
                    const m = String(code).match(/OR-(\d+)/);
                    if (m) {
                        const num = parseInt(m[1], 10);
                        if (!Number.isNaN(num) && num > maxNum) maxNum = num;
                    }
                }
            }
            const nextNum = maxNum + 1;
            return `OR-${String(nextNum).padStart(5, '0')}`;
        } catch (e) {
            console.warn('Error generating order code, using fallback:', e);
            // robust fallback: timestamp-based unique code
            const ts = Date.now().toString().slice(-7);
            return `OR-${ts}`;
        }
    }

    const handleClientSelect = (e) => {
        const id = e?.value
        const client = clients.find(c => String(c.id) === String(id))
        if (client) {
            setForm({ ...form, clientId: client.id, clientName: client.nombre || client.name || '', email: client.email || client.correo || '', clientRnc: client.rnc || client.NIT || client.nit || '', phone: client.phone || client.telefono || '' })
        }
    }

    const handleCreate = async (e) => {
        if (e && e.preventDefault) e.preventDefault()
        
        if (isCreating) return // Prevenir doble envío
        
        // Validaciones básicas
        if (!form.clientName || !form.clientId) {
            return topTost({ title: 'Por favor selecciona un cliente', icon: 'error' })
        }
        
        if (!products.length) {
            return topTost({ title: 'Debe agregar al menos un producto', icon: 'error' })
        }
        
        // Validar que todos los productos tengan tipo y cantidad
        for (let p of products) {
            if (!p.productType) {
                return topTost({ title: 'Todos los productos deben tener un tipo seleccionado', icon: 'error' })
            }
            if (!p.qty || p.qty < 1) {
                return topTost({ title: 'Todos los productos deben tener cantidad mayor a 0', icon: 'error' })
            }
        }
        
        setIsCreating(true)
        
        // Calcular total de la orden
        const total = products.reduce((sum, p) => sum + ((p.qty || 0) * (p.unitPrice || 0)), 0)
        
        // Generar código de orden
        const orderCode = await genOrderCode();
        
        const orderData = {
            orderCode: orderCode,
            clientId: form.clientId,
            clientName: form.clientName,
            email: form.email,
            clientRnc: form.clientRnc,
            phone: form.phone,
            notes: form.notes,
            deliveryDate: form.deliveryDate,
            total: total,
            status: 'Pendiente',
            products: products.map(p => ({
                productType: p.productType,
                qty: p.qty,
                unitPrice: p.unitPrice,
                description: p.description,
                measurements: p.measurements || {}
            })),
            pagos: [] // Por ahora vacío
        };

        try {
            const response = await fetch('/api/create_orden.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(orderData),
            });

            const result = await response.json();

            if (response.ok && result.success) {
                setIsCreating(false);
                topTost({ title: 'Orden creada con éxito', icon: 'success' });
                if (result.warnings && Array.isArray(result.warnings) && result.warnings.length) {
                    // Mostrar advertencias no bloqueantes
                    topTost({ title: result.warnings.join('\n'), icon: 'warning' });
                }
                // Notificar a otras vistas para refrescar la lista
                try { window.dispatchEvent(new CustomEvent('ordenes:updated', { detail: { action: 'created', id: result.id } })) } catch(e){}
                setTimeout(() => navigate('/orders/list'), 800);
            } else {
                setIsCreating(false);
                topTost({ title: result.error || 'Error al guardar la orden', icon: 'error' });
            }
        } catch (error) {
            console.error('Error:', error);
            setIsCreating(false);
            topTost({ title: 'Error de conexión', icon: 'error' });
        }
    }

    return (
        <div className='col-lg-12'>
            <div className='card'>
                <div className='card-body'>
                    <form onSubmit={handleCreate}>
                        <div className='row'>
                            <div className='col-lg-6'>
                                <label className='fw-semibold'>Cliente</label>
                                <Select
                                    isLoading={clientsLoading}
                                    options={clients.map(c => ({ value: c.id, label: c.nombre || c.name || (c.email || c.correo) }))}
                                    onChange={handleClientSelect}
                                    placeholder={clientsLoading ? 'Cargando...' : (clientsError ? clientsError : 'Seleccione un cliente')}
                                    noOptionsMessage={() => clientsLoading ? 'Cargando...' : (clientsError || 'Sin resultados')}
                                />
                                {clientsError && <small className='text-danger d-block mt-1'>{clientsError}</small>}
                                <Input label={'Teléfono'} labelId={'orderPhone'} name={'phone'} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                                <Input label={'RNC'} labelId={'orderRnc'} name={'clientRnc'} value={form.clientRnc} onChange={(e) => setForm({ ...form, clientRnc: e.target.value })} />
                                <Input label={'Email'} labelId={'orderEmail'} name={'email'} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                                <Input label={'Notas'} labelId={'orderNotes'} name={'notes'} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
                            </div>
                            <div className='col-lg-6'>
                                <h6>Productos</h6>
                                <div className='mb-3'>
                                    <label className='form-label'>Fecha de Entrega</label>
                                    <input type='date' className='form-control' value={form.deliveryDate || ''} onChange={(e) => setForm({ ...form, deliveryDate: e.target.value })} />
                                </div>
                                {products.length === 0 && (
                                    <div className='text-center py-4'>
                                        <p className='text-muted mb-3'>No hay productos agregados</p>
                                        <button type='button' className='btn btn-primary' onClick={() => {
                                            const next = Date.now()
                                            const defaultType = inventory.length ? inventory[0].name : 'Chacabana'
                                            const defaultPrice = inventory.length ? (inventory[0].price || 0) : 0
                                            setProducts([{ id: next, productType: defaultType, qty: 1, unitPrice: defaultPrice, measurements: {} }])
                                        }}>Agregar primer producto</button>
                                    </div>
                                )}
                                {products.map((p, idx) => (
                                    <div key={p.id} className='card mb-2 p-2'>
                                        <div className='d-flex gap-2 align-items-center mb-2'>
                                            {/* simple icon: map product type to an emoji or initial */}
                                            <div style={{width:34, height:34}} className='d-flex align-items-center justify-content-center rounded bg-light'>
                                                {(() => {
                                                    const map = { Chacabana: '🏝️', Pantalon: '👖', Camisa: '👔' }
                                                    return <span style={{fontSize:16}}>{map[p.productType] || String(p.productType || '').charAt(0) || '•'}</span>
                                                })()}
                                            </div>
                                            <select className='form-control' value={p.productType || ''} onChange={(e) => {
                                                const copy = [...products]
                                                const newType = e.target.value
                                                copy[idx].productType = newType
                                                // try to set unitPrice from inventory
                                                const invItem = inventory.find(i => i.name === newType)
                                                if (invItem) {
                                                    copy[idx].unitPrice = invItem.price || 0
                                                } else {
                                                    copy[idx].unitPrice = copy[idx].unitPrice || 0
                                                }
                                                setProducts(copy)
                                            }}>
                                                <option value="">Seleccionar producto...</option>
                                                {inventory.length ? inventory.map(i => (
                                                    <option key={i.id} value={i.name}>{i.name} - ${i.price || 0}</option>
                                                )) : (
                                                    <>
                                                        <option value='Chacabana'>Chacabana</option>
                                                        <option value='Pantalon'>Pantalon</option>
                                                        <option value='Camisa'>Camisa</option>
                                                    </>
                                                )}
                                            </select>
                                            <input type='number' className='form-control' min={1} max={10} value={p.qty} onChange={(e) => {
                                                const copy = [...products]
                                                copy[idx].qty = Math.max(1, Math.min(10, parseInt(e.target.value || 1)))
                                                setProducts(copy)
                                            }} placeholder='Cantidad' />
                                            <input type='number' className='form-control' min={0} value={p.unitPrice} onChange={(e) => {
                                                const copy = [...products]
                                                copy[idx].unitPrice = parseFloat(e.target.value || 0)
                                                setProducts(copy)
                                            }} placeholder='Precio unitario' />
                                            <button type='button' className='btn btn-sm btn-danger' onClick={() => {
                                                setProducts(products.filter(pp => pp.id !== p.id))
                                            }}>Eliminar</button>
                                        </div>
                                        <div className='mb-2'>
                                            <label className='form-label fs-12'>Descripción (color / tela / nota)</label>
                                            <input className='form-control' value={p.description || ''} onChange={(e) => { const copy = [...products]; copy[idx].description = e.target.value; setProducts(copy) }} placeholder='Ej: azul, lino, corte slim' />
                                        </div>
                                        <div className='mb-2'>
                                            <small className='text-muted'>Existencia disponible: {(() => {
                                                const it = inventory.find(i => i.name === p.productType)
                                                return it ? it.stock : '-'
                                            })()}</small>
                                        </div>
                                        <MeasurementsForm measurements={p.measurements || {}} setMeasurements={(m) => {
                                            const copy = [...products]
                                            copy[idx].measurements = m
                                            setProducts(copy)
                                        }} prefix={`p${p.id}`} />
                                    </div>
                                ))}
                                {products.length > 0 && (
                                    <div className='d-flex gap-2'>
                                        <button type='button' className='btn btn-sm btn-primary' onClick={() => {
                                            if (products.length >= 20) return topTost({ title: 'Max productos alcanzado', icon: 'error' })
                                            const next = Date.now()
                                            // default to first inventory item if exists
                                            const defaultType = inventory.length ? inventory[0].name : 'Chacabana'
                                            const defaultPrice = inventory.length ? (inventory[0].price || 0) : 0
                                            setProducts([...products, { id: next, productType: defaultType, qty: 1, unitPrice: defaultPrice, measurements: {} }])
                                        }}>Agregar producto</button>
                                    </div>
                                )}
                                
                                {/* Resumen del total */}
                                {products.length > 0 && (
                                    <div className='mt-3 p-3 bg-light rounded'>
                                        <h6>Resumen de la orden</h6>
                                        <div className='row'>
                                            <div className='col-6'>
                                                <small className='text-muted'>Total de productos:</small>
                                                <div className='fw-bold'>{products.reduce((sum, p) => sum + (p.qty || 0), 0)}</div>
                                            </div>
                                            <div className='col-6'>
                                                <small className='text-muted'>Total de la orden:</small>
                                                <div className='fw-bold text-primary'>${products.reduce((sum, p) => sum + ((p.qty || 0) * (p.unitPrice || 0)), 0).toLocaleString('es-DO', {minimumFractionDigits: 2})}</div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                        <div className='mt-3'>
                            <button 
                                type='submit' 
                                className='btn btn-primary'
                                disabled={isCreating || !form.clientId || products.length === 0}
                            >
                                {isCreating ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                        Creando orden...
                                    </>
                                ) : (
                                    'Crear Orden'
                                )}
                            </button>
                            {(!form.clientId || products.length === 0) && (
                                <small className="d-block text-muted mt-1">
                                    {!form.clientId && 'Selecciona un cliente'} 
                                    {!form.clientId && products.length === 0 && ' y '}
                                    {products.length === 0 && 'agrega al menos un producto'}
                                </small>
                            )}
                        </div>
                    </form>
                </div>
            </div>
        </div>
    )
}

export default OrdersCreateContent
