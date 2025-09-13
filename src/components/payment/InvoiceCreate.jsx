import React, { useEffect, useState } from 'react'
import { findOrder, findOrderIndex } from '@/utils/orders'
import SelectDropdown from '@/components/shared/SelectDropdown'
import { FiCamera, FiInfo } from 'react-icons/fi'
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'
import useDatePicker from '@/hooks/useDatePicker'
import Dropdown from '@/components/shared/Dropdown'
import { useNavigate } from 'react-router-dom'
import topTost from '@/utils/topTost'
import ordersService from '@/utils/ordersService'
import ncfService from '@/utils/ncfService'

const invoiceTempletOptions = [
    { icon: '', label: "Default" },
    { icon: '', label: "Classic" },
]

const DEFAULT_TERMS = ''

const InvoiceCreate = ({ initialData = {} }) => {
    const navigate = useNavigate()
    const { startDate, endDate, setStartDate, setEndDate, renderFooter } = useDatePicker()

    // Detectar si viene de una orden
    const isFromOrder = Boolean(initialData.orderId || initialData.orderCode || initialData.orderNumber)

    // items and simple item helpers
    const [items, setItems] = useState(initialData.items || [{ id: 1, product: '', qty: 1, price: 0, description: '' }])
    const addItem = () => setItems(prev => [...prev, { id: prev.length + 1, product: '', qty: 1, price: 0, description: '' }])
    const removeItem = () => setItems(prev => prev.slice(0, Math.max(1, prev.length - 1)))
    const handleInputChange = (id, field, value) => setItems(prev => prev.map(it => it.id === id ? { ...it, [field]: value } : it))

    // uploaded logo
    const [uploadedImage, setUploadedImage] = useState(initialData.logo || '')
    const handleImageUpload = (e) => {
        const f = e.target.files && e.target.files[0]
        if (!f) return
        const reader = new FileReader()
        reader.onload = (ev) => setUploadedImage(ev.target.result)
        reader.readAsDataURL(f)
    }

    // currency, discount, tax, totals
    const [applyItbs, setApplyItbs] = useState(Boolean(initialData.applyItbs))

    const subTotal = items.reduce((acc, cur) => acc + ((Number(cur.price || 0) * Number(cur.qty || 0)) || 0), 0)
    const taxableBase = Number(subTotal.toFixed(2))
    const vat = applyItbs ? Number((taxableBase * 0.18).toFixed(2)) : 0
    const total = Number((taxableBase + vat).toFixed(2))

    // payment method & client fields
    const [paymentMethod, setPaymentMethod] = useState(initialData.paymentMethod || (initialData.clientPaymentMethod || 'efectivo'))
    const [invoiceNumber, setInvoiceNumber] = useState(initialData.invoiceNumber || `INV-${Date.now()}`)
    const [paymentAmount, setPaymentAmount] = useState(0)

    // NCF (Número de Comprobante Fiscal)
    const [ncfNumber, setNcfNumber] = useState('')
    const [ncfConfig, setNcfConfig] = useState(null)
    const [useNCF, setUseNCF] = useState(false)

    // controlled client fields so we can react to initialData changes
    const [clientNameState, setClientNameState] = useState(initialData.clientName || '')
    const [clientEmailState, setClientEmailState] = useState(initialData.clientEmail || '')
    const [clientPhoneState, setClientPhoneState] = useState(initialData.clientPhone || '')
    const [clientAddressState, setClientAddressState] = useState(initialData.clientAddress || '')
    const [clientId, setClientId] = useState(initialData.clientId || null)
    const [clientSearch, setClientSearch] = useState('')
    const [clientSuggestions, setClientSuggestions] = useState([])
    const [allClients, setAllClients] = useState([])
    // Estado para almacenar los datos de la orden desde la API
    const [orderData, setOrderData] = useState(null)
    const [loadingOrder, setLoadingOrder] = useState(false)

    // Función para cargar datos de la orden desde la API
    const loadOrderData = async (orderId, orderCode) => {
        if (!orderId && !orderCode) return

        setLoadingOrder(true)
        try {
            const orderIdentifier = orderId || orderCode
            console.log('Cargando datos de orden:', orderIdentifier)

            const response = await fetch(`/api/get_orden.php?id=${encodeURIComponent(orderIdentifier)}`)

            if (response.ok) {
                const order = await response.json()
                console.log('Datos de orden obtenidos:', order)
                setOrderData(order)

                // Actualizar campos del cliente con datos de la orden
                if (order.clientName) setClientNameState(order.clientName)
                if (order.email) setClientEmailState(order.email)
                if (order.phone) setClientPhoneState(order.phone)
                if (order.clientId) setClientId(order.clientId)

                // Actualizar items con productos de la orden
                if (order.products && Array.isArray(order.products)) {
                    const orderItems = order.products.map((product, index) => ({
                        id: index + 1,
                        product: product.productType || product.description || 'Producto',
                        description: product.description || '',
                        qty: Number(product.qty) || 1,
                        price: Number(product.unitPrice) || 0
                    }))
                    setItems(orderItems)
                }

                // Calcular monto pendiente
                if (order.total && order.payments) {
                    const paymentsSum = order.payments.reduce((sum, payment) => sum + Number(payment.amount || 0), 0)
                    const outstanding = Number(order.total) - paymentsSum
                    const computedPayment = outstanding > 0 ? outstanding : Number(order.total)
                    setPaymentAmount(computedPayment)
                }

            } else {
                console.error('Error al cargar datos de orden:', response.status)
                topTost({ title: 'Error al cargar datos de la orden', icon: 'error' })
            }
        } catch (error) {
            console.error('Error cargando orden:', error)
            topTost({ title: 'Error de conexión al cargar orden', icon: 'error' })
        } finally {
            setLoadingOrder(false)
        }
    }

    useEffect(() => {
        try {
            const orderId = initialData.orderId || initialData.orderCode
            if (orderId) {
                loadOrderData(initialData.orderId, initialData.orderCode)
            }
        } catch (e) {
            console.error('Error en useEffect de carga de orden:', e)
        }
    }, [initialData.orderId, initialData.orderCode])

    // Cargar clientes desde la API
    useEffect(() => {
        const fetchClients = async () => {
            try {
                const response = await fetch('/api/get_clients.php')
                if (response.ok) {
                    const clients = await response.json()
                    setAllClients(clients)
                }
            } catch (e) {
                console.error('Error loading clients:', e)
            }
        }
        fetchClients()
    }, [])

    // Load NCF configuration and generate next NCF
    useEffect(() => {
        try {
            const config = ncfService.getNCFConfig()
            setNcfConfig(config)

            if (config.activo) {
                const nextNCF = ncfService.generateNextNCF()
                if (nextNCF) {
                    setNcfNumber(nextNCF)
                    setUseNCF(true)
                    // Activar automáticamente ITBS cuando se usa NCF
                    setApplyItbs(true)
                }
            }
        } catch (e) {
            console.warn('Error loading NCF config:', e)
        }
    }, [])

    useEffect(() => {
        // when initialData changes (e.g., parent resolves order), update controlled state
        try {
            if (Array.isArray(initialData.items) && initialData.items.length) {
                setItems(initialData.items.map((it, idx) => ({ id: idx + 1, product: it.product || it.name || '', description: it.description || '', qty: it.qty || it.quantity || 1, price: it.price || it.unitPrice || 0 })))
            }
            if (initialData.logo) setUploadedImage(initialData.logo)
            if (initialData.invoiceNumber) setInvoiceNumber(initialData.invoiceNumber)
            if (initialData.applyItbs !== undefined) setApplyItbs(Boolean(initialData.applyItbs))
            if (initialData.paymentMethod) setPaymentMethod(initialData.paymentMethod)

            // client fields controlled
            if (initialData.clientName !== undefined) setClientNameState(initialData.clientName || '')
            if (initialData.clientEmail !== undefined) setClientEmailState(initialData.clientEmail || '')
            if (initialData.clientPhone !== undefined) setClientPhoneState(initialData.clientPhone || '')
            if (initialData.clientAddress !== undefined) setClientAddressState(initialData.clientAddress || '')
            if (initialData.clientId !== undefined) setClientId(initialData.clientId || null)
        } catch (e) { /* ignore */ }
    }, [initialData])

    // client search helpers
    const handleClientSearchChange = (value) => {
        setClientSearch(value)
        try {
            if (!value || String(value).trim().length === 0) return setClientSuggestions([])
            const q = String(value || '').toLowerCase()
            const found = allClients.filter(c => (c.name || '').toLowerCase().includes(q) || (c.email || '').toLowerCase().includes(q) || (String(c.id || '')).toLowerCase() === q)
            setClientSuggestions(found.slice(0, 8))
        } catch (e) { setClientSuggestions([]) }
    }

    const selectClient = (c) => {
        if (!c) return
        setClientId(c.id || null)
        setClientNameState(c.name || c.nombre || '')
        setClientEmailState(c.email || c.correo || '')
        setClientPhoneState(c.phone || c.telefono || c.phoneNumber || '')
        setClientAddressState(c.address || c.direccion || '')
        setClientSearch(c.name || c.nombre || '')
        setClientSuggestions([])
    }

    const handleSaveFactura = async () => {
        try {
            const clientName = clientNameState || initialData.clientName || ''
            const clientEmail = clientEmailState || initialData.clientEmail || ''
            const clientPhone = clientPhoneState || initialData.clientPhone || ''
            const clientAddress = clientAddressState || initialData.clientAddress || ''

            if (!clientName) { topTost({ title: 'Cliente requerido', icon: 'error' }); return }
            if (!items || !items.some(it => Number(it.price) > 0)) { topTost({ title: 'Agrega al menos un item con precio mayor a 0', icon: 'error' }); return }

            // Preparar datos para la API
            const invoiceData = {
                fecha_emision: startDate ? startDate.toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
                fecha_vencimiento: endDate ? endDate.toISOString().split('T')[0] : null,
                numero_factura: invoiceNumber,
                ncf: useNCF && ncfNumber ? ncfNumber : null,
                cliente_id: clientId || initialData.clientId || null,
                orden_id: initialData.orderId || null,
                orden_code: initialData.orderCode || null,
                nota: (document.getElementById('InvoiceNote') || {}).value || '',
                terminos: (document.getElementById('InvoiceTerms') || {}).value || DEFAULT_TERMS,
                metodo_pago: paymentMethod || 'Efectivo',
                lineas: items.map(item => ({
                    product: item.product || '',
                    description: item.description || '',
                    qty: Number(item.qty) || 0,
                    precio_unitario: Number(item.price) || 0,
                    subtotal: (Number(item.qty) || 0) * (Number(item.price) || 0)
                }))
            };

            // Enviar a la API directamente
            const response = await fetch('/api/create_factura.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(invoiceData),
            });

            const result = await response.json();

            if (response.ok && result.success) {
                topTost({ title: 'Factura creada con éxito', icon: 'success' });

                // Usar los datos de la respuesta de la API para mayor precisión
                const clientData = result.client || {};
                const productsData = result.products || [];

                // Preparar items usando datos de la API o datos locales como fallback
                const invoiceItems = productsData.length > 0 ? productsData.map((product, index) => ({
                    id: index + 1,
                    product: product.product || product.name || '',
                    name: product.product || product.name || '',
                    description: product.description || '',
                    qty: Number(product.qty || product.quantity || 1),
                    quantity: Number(product.qty || product.quantity || 1),
                    price: Number(product.price || product.unitPrice || 0),
                    unitPrice: Number(product.price || product.unitPrice || 0),
                    measurements: product.measurements || null
                })) : items.map(item => ({
                    id: item.id,
                    product: item.product || '',
                    name: item.product || '',
                    description: item.description || '',
                    qty: Number(item.qty) || 0,
                    quantity: Number(item.qty) || 0,
                    price: Number(item.price) || 0,
                    unitPrice: Number(item.price) || 0
                }));

                const facturaData = {
                    id: result.id || Date.now(),
                    invoiceNumber: invoiceNumber,
                    notes: (document.getElementById('InvoiceNote') || {}).value || '',
                    total: total,
                    tax: vat,
                    items: invoiceItems,
                    // Usar datos del cliente de la API si están disponibles
                    clientName: clientData.name || clientNameState || initialData.clientName || '',
                    clientEmail: clientData.email || clientEmailState || initialData.clientEmail || '',
                    clientPhone: clientData.phone || clientPhoneState || initialData.clientPhone || '',
                    clientAddress: clientData.address || clientAddressState || initialData.clientAddress || '',
                    clientId: clientData.id || clientId || initialData.clientId,
                    clientRnc: clientData.rnc || '',
                    paymentMethod: paymentMethod,
                    applyItbs: applyItbs,
                    ncf: useNCF && ncfNumber ? ncfNumber : null,
                    issueDate: startDate ? startDate.toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
                    dueDate: endDate ? endDate.toISOString().split('T')[0] : null,
                    fecha_emision: startDate ? startDate.toISOString().split('T')[0] : null,
                    fecha_vencimiento: endDate ? endDate.toISOString().split('T')[0] : null,
                    orderId: initialData.orderId,
                    orderCode: initialData.orderCode,
                    orderNumber: initialData.orderNumber,
                    status: 'Pendiente',
                    createdAt: new Date().toISOString(),
                    // Incluir pagos de la orden vinculada si existe
                    payments: orderData && orderData.payments ? orderData.payments.slice() : [],
                    // Incluir datos adicionales de la API
                    paid_amount: result.paid_amount,
                    orden_total: result.orden_total,
                    order_info: result.order_info,
                    order_products: result.order_products
                };

                // Guardar en localStorage para acceso rápido
                try {
                    const facturas = JSON.parse(localStorage.getItem('facturas') || '[]');
                    facturas.push(facturaData);
                    localStorage.setItem('facturas', JSON.stringify(facturas));
                    console.log('Factura guardada en localStorage:', facturaData);
                    console.log('Factura payments:', facturaData.payments);
                    console.log('Total facturas en localStorage:', facturas.length);

                    // Navegar después de guardar exitosamente
                    setTimeout(() => {
                        navigate(`/invoices/view?id=${encodeURIComponent(invoiceNumber)}`);
                    }, 100);
                } catch (e) {
                    console.error('Error guardando en localStorage:', e);
                    topTost({ title: 'Error guardando factura localmente', icon: 'error' });
                }
            } else {
                topTost({ title: result.error || 'Error al guardar la factura', icon: 'error' });
            }

            // Mark NCF as used if it was assigned
            if (useNCF && ncfNumber) {
                try {
                    ncfService.markNCFAsUsed(ncfNumber)
                } catch (ncfError) {
                    console.warn('Error marking NCF as used:', ncfError)
                    // Don't fail the invoice creation if NCF marking fails
                }
            }

            // persist uploaded logo separately for easy reuse and to avoid CORS issues
            try {
                if (uploadedImage) {
                    const logos = JSON.parse(localStorage.getItem('logos') || '{}')
                    const key = invoiceNumber || String(Date.now())
                    logos[key] = uploadedImage
                    localStorage.setItem('logos', JSON.stringify(logos))
                }
            } catch (e) { /* ignore */ }

            // update client preferred payment method
            try {
                if (initialData.clientId && paymentMethod) {
                    const clientes = JSON.parse(localStorage.getItem('clientes') || '[]')
                    const idx = clientes.findIndex(c => String(c.id) === String(initialData.clientId))
                    if (idx > -1) {
                        clientes[idx].paymentMethod = paymentMethod
                        localStorage.setItem('clientes', JSON.stringify(clientes))
                    }
                }
            } catch (e) { }

        } catch (e) {
            console.error(e)
            topTost({ title: 'Error al guardar factura', icon: 'error' })
        }
    }

    return (
        <div className='row'>
            <div className="col-xl-8">
                <div className="card invoice-container">
                    <div className="card-header">
                        <h5>Crear Factura</h5>
                    </div>
                    <div className="card-body p-0">
                        <div className="px-4 pt-4">
                            <div className="d-md-flex align-items-center justify-content-between">
                                <div className="mb-4 mb-md-0 your-brand">
                                    <label htmlFor='img' className="wd-100 ht-100 mb-0 position-relative overflow-hidden border border-gray-2 rounded">
                                        <img src={uploadedImage || "/images/logo-abbr.png"} className="upload-pic img-fluid rounded h-100 w-100" alt="Uploaded" />
                                        <div className="position-absolute start-50 top-50 end-0 bottom-0 translate-middle h-100 w-100 hstack align-items-center justify-content-center c-pointer upload-button">
                                            <i aria-hidden="true" className='camera-icon'><FiCamera size={16} /></i>
                                        </div>
                                        <input className="file-upload" type="file" accept="image/*" id='img' hidden onChange={handleImageUpload} />
                                    </label>
                                    <div className="fs-12 text-muted">* Upload your brand</div>
                                </div>
                                <div className="d-md-flex align-items-center justify-content-end gap-4">
                                    <div className="form-group mb-3 mb-md-0">
                                        <label className="form-label">Fecha de emisión:</label>
                                        <div className='input-group date '>
                                            <DatePicker
                                                placeholderText='Fecha de emisión...'
                                                selected={startDate}
                                                showPopperArrow={false}
                                                onChange={(date) => setStartDate(date)}
                                                className='form-control'
                                                popperPlacement="bottom-start"
                                                calendarContainer={({ children }) => (
                                                    <div className='bg-white react-datepicker'>
                                                        {children}
                                                        {renderFooter("start")}
                                                    </div>
                                                )}
                                            />
                                        </div>
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Fecha de vencimiento:</label>
                                        <div className='input-group date '>
                                            <DatePicker
                                                placeholderText='Fecha de vencimiento...'
                                                selected={endDate}
                                                showPopperArrow={false}
                                                onChange={(date) => setEndDate(date)}
                                                className='form-control'
                                                popperPlacement="bottom-start"
                                                calendarContainer={({ children }) => (
                                                    <div className='bg-white react-datepicker'>
                                                        {children}
                                                        {renderFooter("end")}
                                                    </div>
                                                )}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <hr className="border-dashed" />
                        <div className="px-4 row justify-content-between">
                            <div className="col-xl-3">
                                {/* Campo "Etiqueta de factura" eliminado por solicitud del usuario */}
                            </div>
                            <div className="col-xl-3">
                                <div className="form-group mb-3">
                                    <label htmlFor="InvoiceNumber" className="form-label">Número de factura</label>
                                    <input type="text" className="form-control" id="InvoiceNumber" placeholder="#NXL2023" value={invoiceNumber} onChange={(e) => setInvoiceNumber(e.target.value)} />
                                </div>
                            </div>
                            <div className="col-xl-3">
                                <div className="form-group mb-3">
                                    <label htmlFor="NCFNumber" className="form-label">
                                        NCF
                                        {ncfConfig && ncfConfig.activo && (
                                            <span className="badge bg-success ms-2">Activo</span>
                                        )}
                                    </label>
                                    <div className="input-group">
                                        <input
                                            type="text"
                                            className="form-control"
                                            id="NCFNumber"
                                            placeholder="B0100000001"
                                            value={ncfNumber}
                                            onChange={(e) => setNcfNumber(e.target.value.toUpperCase())}
                                            disabled={!useNCF}
                                        />
                                        <div className="input-group-text">
                                            <div className="form-check form-switch mb-0">
                                                <input
                                                    className="form-check-input"
                                                    type="checkbox"
                                                    id="useNCF"
                                                    checked={useNCF}
                                                    onChange={(e) => {
                                                        setUseNCF(e.target.checked)
                                                        if (e.target.checked && ncfConfig && ncfConfig.activo) {
                                                            try {
                                                                const nextNCF = ncfService.generateNextNCF()
                                                                if (nextNCF) {
                                                                    setNcfNumber(nextNCF)
                                                                    // Activar automáticamente ITBS cuando se usa NCF
                                                                    setApplyItbs(true)
                                                                }
                                                            } catch (error) {
                                                                topTost({ title: 'Error generando NCF: ' + error.message, icon: 'error' })
                                                                setUseNCF(false)
                                                            }
                                                        } else if (!e.target.checked) {
                                                            setNcfNumber('')
                                                        }
                                                    }}
                                                    disabled={!ncfConfig || !ncfConfig.activo}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                    {ncfConfig && ncfConfig.activo && (
                                        <div className="form-text">
                                            Tipo: {ncfConfig.tipo} | Próximo: {ncfConfig.actual || 'N/A'}
                                        </div>
                                    )}
                                    {(!ncfConfig || !ncfConfig.activo) && (
                                        <div className="form-text text-warning">
                                            NCF no configurado. <a href="/ncf-settings" target="_blank">Configurar</a>
                                        </div>
                                    )}
                                </div>
                            </div>
                            {/* Campo "Producto" eliminado por solicitud del usuario */}
                        </div>
                        <hr className="border-dashed" />

                        <div className="row px-4 justify-content-between">
                            <div className="col-xl-5">
                                <div className="mb-4">
                                    <h6 className="fw-bold">Factura para:</h6>
                                    <span className="fs-12 text-muted">Enviar una factura y recibir el pago</span>
                                </div>

                                {isFromOrder ? (
                                    // Vista simplificada cuando viene de una orden
                                    <div className="form-group row mb-3">
                                        <label className="col-sm-3 col-form-label">Cliente</label>
                                        <div className="col-sm-9">
                                            <div className="form-control-plaintext fw-bold">
                                                {loadingOrder ? (
                                                    <span>Cargando datos de la orden...</span>
                                                ) : (
                                                    clientNameState || initialData.clientName || 'Cliente no especificado'
                                                )}
                                            </div>
                                            <small className="text-muted">
                                                {loadingOrder ? 'Obteniendo información...' : 'Datos cargados desde la orden'}
                                            </small>
                                        </div>
                                    </div>
                                ) : (
                                    // Vista completa para facturas nuevas
                                    <>
                                        {/* Cliente quick search */}
                                        <div className="form-group row mb-3 position-relative">
                                            <label htmlFor="ClientSearch" className="col-sm-3 col-form-label">Buscar</label>
                                    <div className="col-sm-9">
                                        <input type="text" className="form-control" id="ClientSearch" placeholder="Buscar cliente por nombre o correo" value={clientSearch} onChange={(e) => handleClientSearchChange(e.target.value)} />
                                        {clientSuggestions && clientSuggestions.length > 0 && (
                                            <div className="list-group position-absolute" style={{ zIndex: 1000, width: 'calc(100% - 1rem)', maxHeight: 240, overflow: 'auto' }}>
                                                {clientSuggestions.map((c, i) => (
                                                    <button type="button" key={i} className="list-group-item list-group-item-action" onClick={() => selectClient(c)}>
                                                        <div className="fw-600">{c.name || c.nombre || '(sin nombre)'}</div>
                                                        <div className="fs-12 text-muted">{c.email || c.correo || ''} {c.phone ? `· ${c.phone}` : ''}</div>
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div className="form-group row mb-3">
                                    <label htmlFor="ClientName" className="col-sm-3 col-form-label">Nombre</label>
                                    <div className="col-sm-9">
                                        <input type="text" className="form-control" id="ClientName" placeholder="Nombre o empresa" value={clientNameState} onChange={(e) => setClientNameState(e.target.value)} />
                                    </div>
                                </div>
                                <div className="form-group row mb-3">
                                    <label htmlFor="ClientEmail" className="col-sm-3 col-form-label">Correo</label>
                                    <div className="col-sm-9">
                                        <input type="text" className="form-control" id="ClientEmail" placeholder="Dirección de correo" value={clientEmailState} onChange={(e) => setClientEmailState(e.target.value)} />
                                    </div>
                                </div>
                                <div className="form-group row mb-3">
                                    <label htmlFor="ClientPhone" className="col-sm-3 col-form-label">Teléfono</label>
                                    <div className="col-sm-9">
                                        <input type="text" className="form-control" id="ClientPhone" placeholder="Ingrese teléfono" value={clientPhoneState} onChange={(e) => setClientPhoneState(e.target.value)} />
                                    </div>
                                </div>
                                <div className="form-group row">
                                    <label htmlFor="ClientAddress" className="col-sm-3 col-form-label">Dirección</label>
                                    <div className="col-sm-9">
                                        <textarea rows={5} className="form-control" id="ClientAddress" placeholder="Ingrese dirección" value={clientAddressState} onChange={(e) => setClientAddressState(e.target.value)} />
                                    </div>
                                </div>
                                    </>
                                )}
                            </div>
                            <div className="col-xl-5 mb-4 mb-sm-0">
                                {/* Sección "Factura de:" eliminada por solicitud del usuario */}
                            </div>
                        </div>

                        <hr className="border-dashed" />

                        <div className="px-4 clearfix proposal-table" >
                            <div className="mb-4 d-flex align-items-center justify-content-between">
                                <div>
                                    <h6 className="fw-bold">Agregar artículos:</h6>
                                    <span className="fs-12 text-muted">
                                        {loadingOrder ? 'Cargando productos de la orden...' : 'Agregar artículos a la factura'}
                                    </span>
                                </div>
                                <div className="avatar-text avatar-sm" data-bs-toggle="tooltip" data-bs-trigger="hover" title="Informations">
                                    <FiInfo />
                                </div>
                            </div>
                            <div className="table-responsive ">
                                <table className="table table-bordered overflow-hidden" id="tab_logic">
                                    <thead>
                                                    <tr className="single-item">
                                                        <th className="text-center">#</th>
                                                        <th className="text-center wd-300">Product</th>
                                                        <th className="text-center wd-300">Description</th>
                                                        <th className="text-center wd-100">Qty</th>
                                                        <th className="text-center wd-150">Price</th>
                                                        <th className="text-center wd-150">Total</th>
                                                    </tr>
                                    </thead>
                                    <tbody>
                                        {
                                            items.map(({ id, price, product, qty, total, description }, index) => {
                                                return (
                                                    <tr key={index}>
                                                        <td>{index + 1}</td>{/* numeración secuencial siempre empieza en 1 */}
                                                        <td>
                                                            <input type="text" name="product" placeholder="Nombre del producto" className="form-control" value={product} onChange={(e) => handleInputChange(id, 'product', e.target.value)} />
                                                        </td>
                                                        <td>
                                                            <input type="text" name="description" placeholder="Descripción (color, tela)" className="form-control" value={description || ''} onChange={(e) => handleInputChange(id, 'description', e.target.value)} />
                                                        </td>
                                                        <td>
                                                            <input type="number" name="qty" placeholder="Cantidad" className="form-control qty" step="1" min="1" value={qty} onChange={(e) => handleInputChange(id, 'qty', parseInt(e.target.value || 0))} />
                                                        </td>
                                                        <td>
                                                            <input type="number" name="price" placeholder="Precio unitario" className="form-control price" step="1.00" min="0" value={price} onChange={(e) => handleInputChange(id, 'price', parseFloat(e.target.value || 0))} />
                                                        </td>
                                                        <td>
                                                            <input type="number" name="total" placeholder="0.00" className="form-control total" readOnly value={(Number(qty) || 0) * (Number(price) || 0)} />
                                                        </td>
                                                    </tr>
                                                )
                                            })
                                        }
                                    </tbody>
                                </table>
                            </div>
                            <div className="d-flex justify-content-end gap-2 mt-3">
                                <button className="btn btn-sm bg-soft-danger text-danger" onClick={removeItem}>Eliminar</button>
                                <button className="btn btn-sm btn-primary" onClick={addItem}>Agregar</button>
                            </div>
                        </div>

                        <hr className="border-dashed" />
                        <div className="px-4 pb-4">
                            <div className="form-group">
                                <label htmlFor="InvoiceNote" className="form-label">Nota de la factura:</label>
                                <textarea rows={6} className="form-control" id="InvoiceNote" placeholder="Fue un placer trabajar con usted y su equipo. Gracias." defaultValue={""} />
                            </div>
                            <div className="form-group mt-3">
                                <label htmlFor="InvoiceTerms" className="form-label">Términos</label>
                                <textarea rows={6} className="form-control" id="InvoiceTerms" placeholder="Agrega aquí los términos de la factura. Los términos se imprimirán en la vista de la factura." defaultValue={initialData.terms || DEFAULT_TERMS} />
                            </div>
                        </div>
                        <div className="px-4 pb-4 d-flex justify-content-end">
                            <a id="invoice_saved_redirect" href="/invoices/list" style={{ display: 'none' }} />
                            <button className="btn btn-success" onClick={handleSaveFactura}>Guardar Factura</button>
                        </div>
                    </div>
                </div>
            </div>

            {/* compact right column */}
            <div className="col-xl-4">
                <div className="card stretch stretch-full">
                    <div className="card-body py-3">
                        {/* Compact stacked sections to reduce vertical scrolling */}
                        <div className="mb-3">
                            <div className="d-flex align-items-center justify-content-between mb-2">
                                <div>
                                    <h6 className="fw-bold mb-0">Total</h6>
                                    <div className="fs-12 text-muted">Resumen rápido</div>
                                </div>
                                <div className="avatar-text avatar-sm" data-bs-toggle="tooltip" data-bs-trigger="hover" title="Grand total invoice">
                                    <FiInfo />
                                </div>
                            </div>
                            <div className="table-responsive mb-2">
                                <table className="table table-bordered mb-0" id="tab_logic_total">
                                    <tbody>
                                        <tr className="single-item">
                                            <th className="fs-10 text-dark text-uppercase">Subtotal</th>
                                            <td className="w-25"><input type="number" name="sub_total" placeholder="0.00" className="form-control border-0 bg-transparent p-0" id="sub_total" readOnly value={subTotal} /></td>
                                        </tr>
                                        <tr className="single-item">
                                            <th className="fs-10 text-dark text-uppercase">ITBS</th>
                                            <td className="w-25">
                                                <div className="d-flex align-items-center gap-2">
                                                    <div className="form-control border-0 bg-transparent p-0">
                                                        {applyItbs ? '18%' : '0%'}
                                                        {useNCF && applyItbs && (
                                                            <span className="badge bg-info ms-2" style={{fontSize: '10px'}}>Auto NCF</span>
                                                        )}
                                                    </div>
                                                    <div className="form-check form-switch">
                                                        <input
                                                            className="form-check-input"
                                                            type="checkbox"
                                                            id="applyItbs"
                                                            checked={applyItbs}
                                                            onChange={(e) => setApplyItbs(e.target.checked)}
                                                            disabled={useNCF} // Deshabilitar cuando NCF está activo
                                                        />
                                                        <label className="form-check-label" htmlFor="applyItbs">
                                                            Aplicar ITBS
                                                            {useNCF && <small className="text-info ms-1">(Activado por NCF)</small>}
                                                        </label>
                                                    </div>
                                                </div>
                                                {useNCF && (
                                                    <div className="form-text text-info" style={{fontSize: '11px'}}>
                                                        ITBS activado automáticamente por NCF
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                        <tr className="single-item">
                                            <th className="fs-10 text-dark text-uppercase">Monto ITBS</th>
                                            <td className="w-25"><input type="number" name="tax_amount" id="tax_amount" placeholder="0.00" className="form-control border-0 bg-transparent p-0" readOnly value={vat} /></td>
                                        </tr>
                                        <tr className="single-item">
                                            <th className="fs-10 text-dark text-uppercase bg-gray-100">Total</th>
                                            <td className="bg-gray-100 w-25"><input type="number" name="total_amount" id="total_amount" placeholder="0.00" className="form-control border-0 bg-transparent p-0 fw-700 text-dark" readOnly value={total} /></td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <hr className="my-2" />

                        <div className="mb-3">
                            <h6 className="fw-bold mb-2">Método de Pago</h6>
                            <div className="form-check form-check-inline me-2">
                                <input className="form-check-input" type="radio" name="invoicePaymentMethod" id="pmEfectivo" value="efectivo" checked={paymentMethod === 'efectivo'} onChange={(e) => setPaymentMethod(e.target.value)} />
                                <label className="form-check-label" htmlFor="pmEfectivo">Efectivo</label>
                            </div>
                            <div className="form-check form-check-inline me-2">
                                <input className="form-check-input" type="radio" name="invoicePaymentMethod" id="pmTransferencia" value="transferencia" checked={paymentMethod === 'transferencia'} onChange={(e) => setPaymentMethod(e.target.value)} />
                                <label className="form-check-label" htmlFor="pmTransferencia">Transferencia</label>
                            </div>
                            <div className="form-check form-check-inline">
                                <input className="form-check-input" type="radio" name="invoicePaymentMethod" id="pmTarjeta" value="tarjeta" checked={paymentMethod === 'tarjeta'} onChange={(e) => setPaymentMethod(e.target.value)} />
                                <label className="form-check-label" htmlFor="pmTarjeta">Tarjeta</label>
                            </div>
                        </div>

                        <hr className="my-2" />

                        <div className="mb-3">
                            <h6 className="fw-bold mb-2">Registrar Pago</h6>
                            <div className="form-group mb-2">
                                <label className="form-label">Monto a registrar</label>
                                <input type="number" className="form-control" value={paymentAmount} min={0} step="0.01" onChange={(e) => setPaymentAmount(Number(e.target.value || 0))} />
                            </div>
                        </div>

                        <hr className="my-2" />

                        <div className="mb-0 text-end">
                            <a href="#" className="btn btn-light-brand me-2">Cancelar</a>
                            <a href="#" className="btn bg-soft-danger text-danger" onClick={() => { if (confirm('¿Cancelar factura?')) { /* no-op */ } }}>Cancelar esta factura</a>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default InvoiceCreate