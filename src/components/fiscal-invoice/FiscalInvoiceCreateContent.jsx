import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import topTost from '../../utils/topTost';
import { getNcfDiagnostic } from './utils/ncfHelpers';

const FiscalInvoiceCreateContent = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [clients, setClients] = useState([]);
    const [selectedClient, setSelectedClient] = useState(null);
    
    const generateSequentialNCF = () => {
        try {
            // Obtener el rango activo de NCF
            const activeRangeStr = localStorage.getItem('activeNcfRange');
            console.log('Rango activo (string):', activeRangeStr);
            
            const activeRange = JSON.parse(activeRangeStr);
            console.log('Rango activo (parseado):', activeRange);
            
            // Si no hay rango activo, usar un formato predeterminado
            if (!activeRange) {
                // Compatibilidad con el sistema anterior
                let lastSequence = localStorage.getItem('lastNCFSequence');
                if (!lastSequence) {
                    lastSequence = 1;
                } else {
                    lastSequence = parseInt(lastSequence) + 1;
                }
                localStorage.setItem('lastNCFSequence', lastSequence);
                const sequencePart = String(lastSequence).padStart(8, '0');
                return `B01${sequencePart}`;
            }
            
            // Verificar si el rango está vigente
            const currentDate = new Date();
            const validFrom = new Date(activeRange.validFrom);
            const validTo = new Date(activeRange.validTo);
            
            if (currentDate < validFrom || currentDate > validTo) {
                alert("El rango de NCF activo ya no está vigente. Por favor configure un nuevo rango.");
                return `${activeRange.prefix}${activeRange.current}`;
            }
            
            // MÉTODO CORRECTO: Comparar los números como strings para preservar ceros iniciales
            // Esta es la solución para secuencias como 00001 hasta 00020
            
            // Verificar si llegamos al final del rango comparando strings
            if (activeRange.current === activeRange.to) {
                alert("Se ha llegado al final del rango de NCF. Por favor configure un nuevo rango.");
                return `${activeRange.prefix}${activeRange.current}`;
            }
            
            // Comparar numéricamente para asegurar que estamos dentro del rango
            const currentAsNumber = Number(activeRange.current);
            const toAsNumber = Number(activeRange.to);
            
            if (isNaN(currentAsNumber) || isNaN(toAsNumber)) {
                console.error("Error de conversión numérica:", activeRange.current, activeRange.to);
                alert("Error en el formato de secuencia NCF. Por favor reinicie la configuración.");
                return `${activeRange.prefix}${activeRange.current}`;
            }
            
            if (currentAsNumber > toAsNumber) {
                alert("Se ha llegado al final del rango de NCF. Por favor configure un nuevo rango.");
                return `${activeRange.prefix}${activeRange.current}`;
            }
            
            // Incrementar el número preservando los ceros iniciales
            const nextNumber = currentAsNumber + 1;
            const nextFormatted = String(nextNumber).padStart(activeRange.current.length, '0');
            
            console.log('Generación de NCF:', {
                prefix: activeRange.prefix,
                current: activeRange.current, 
                next: nextFormatted,
                currentNum: currentAsNumber,
                nextNum: nextNumber,
                maxNum: toAsNumber
            });
            
            // Actualizar el rango en localStorage
            const updatedRange = {
                ...activeRange,
                current: nextFormatted
            };
            
            localStorage.setItem('activeNcfRange', JSON.stringify(updatedRange));
            
            // Actualizar también en la lista de rangos
            const ranges = JSON.parse(localStorage.getItem('ncfRanges') || '[]');
            const updatedRanges = ranges.map(range => 
                range.id === activeRange.id ? updatedRange : range
            );
            localStorage.setItem('ncfRanges', JSON.stringify(updatedRanges));
            
            // Devolver el NCF generado
            return `${activeRange.prefix}${nextFormatted}`;
            
        } catch (error) {
            console.error("Error al generar NCF:", error);
            alert("Error al generar el NCF. Por favor, contacte al administrador del sistema.");
            return "ERROR-NCF";
        }
    };
    
    const [form, setForm] = useState({
        clientId: '',
        clientName: '',
        clientRnc: '',
        email: '',
        phone: '',
        ncf: generateSequentialNCF(), // NCF generado secuencialmente
        invoiceDate: new Date().toISOString().substr(0, 10),
        dueDate: '',
        notes: '',
        items: [],
        subtotal: 0,
        tax: 0,
        total: 0
    });

    const [items, setItems] = useState([
        { id: Date.now(), description: '', quantity: 1, price: 0, taxable: true, total: 0 }
    ]);

    useEffect(() => {
        // Cargar clientes desde la API
        const fetchClients = async () => {
            try {
                const response = await fetch('/api/get_clients.php');
                if (response.ok) {
                    const clientsData = await response.json();
                    setClients(clientsData);
                } else {
                    console.error('Error fetching clients');
                }
            } catch (e) {
                console.error('Error loading clients:', e);
            }
        };
        fetchClients();
    }, []);

    const handleClientChange = (e) => {
        const clientId = e.target.value;
        const client = clients.find(c => String(c.id) === String(clientId));
        
        if (client) {
            setSelectedClient(client);
            setForm({
                ...form,
                clientId: client.id,
                clientName: client.nombre || client.name || '',
                clientRnc: client.rnc || client.NIT || client.nit || '',
                email: client.email || client.correo || '',
                phone: client.phone || client.telefono || ''
            });
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setForm({
            ...form,
            [name]: value
        });
    };

    const handleItemChange = (id, field, value) => {
        const updatedItems = items.map(item => {
            if (item.id === id) {
                const updatedItem = { ...item, [field]: value };
                
                // Recalculate total for this item
                if (field === 'quantity' || field === 'price') {
                    updatedItem.total = updatedItem.quantity * updatedItem.price;
                }
                
                return updatedItem;
            }
            return item;
        });
        
        setItems(updatedItems);
        calculateTotals(updatedItems);
    };

    const addItem = () => {
        setItems([
            ...items,
            { id: Date.now(), description: '', quantity: 1, price: 0, taxable: true, total: 0 }
        ]);
    };

    const removeItem = (id) => {
        if (items.length === 1) {
            return; // Keep at least one item
        }
        
        const updatedItems = items.filter(item => item.id !== id);
        setItems(updatedItems);
        calculateTotals(updatedItems);
    };

    const calculateTotals = (currentItems) => {
        const subtotal = currentItems.reduce((sum, item) => sum + item.total, 0);
        const taxableAmount = currentItems.filter(item => item.taxable).reduce((sum, item) => sum + item.total, 0);
        const tax = taxableAmount * 0.18; // 18% ITBIS
        const total = subtotal + tax;
        setForm(prevForm => ({ ...prevForm, subtotal, tax, total }));
    };

    const formatCurrency = (value) => {
        return new Intl.NumberFormat('es-DO', {
            style: 'currency',
            currency: 'DOP'
        }).format(value);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Validar campos requeridos
        if (!form.clientName || !form.ncf || items.some(item => !item.description || item.quantity <= 0)) {
            topTost({ title: 'Por favor complete todos los campos requeridos', icon: 'error' });
            return;
        }
        
        setLoading(true);
        
        try {
            // Preparar datos para la API
            const invoiceData = {
                fecha_emision: form.invoiceDate,
                fecha_vencimiento: form.dueDate || form.invoiceDate,
                numero_factura: 'FCF-' + Date.now().toString().substr(-6),
                ncf: form.ncf,
                cliente_id: parseInt(form.clientId),
                nota: form.notes,
                terminos: '',
                metodo_pago: 'Efectivo', // Valor por defecto
                registrado_pago: 0, // Valor por defecto
                tax_amount: Number(form.tax || 0),
                lineas: items.map(item => ({
                    product: item.description,
                    description: item.description,
                    qty: item.quantity,
                    precio_unitario: item.price,
                    subtotal: item.total
                }))
            };
            
            // Enviar a la API directamente (CORS corregido)
            const response = await fetch('/api/create_factura.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(invoiceData),
            });
            
            const result = await response.json();
            
            if (response.ok && result.success) {
                // Notificar éxito y redirigir
                setTimeout(() => {
                    setLoading(false);
                    topTost({ title: 'Factura fiscal creada con éxito', icon: 'success' });
                    navigate(`/invoices/view?id=${encodeURIComponent(result.id)}`);
                }, 500);
            } else {
                setLoading(false);
                topTost({ title: result.error || 'Error al guardar la factura', icon: 'error' });
            }
        } catch (error) {
            console.error('Error al guardar la factura fiscal:', error);
            setLoading(false);
            topTost({ title: 'Error al guardar la factura', icon: 'error' });
        }
    };

    return (
        <div className="col-12">
            <div className="card">
                <div className="card-body">
                    <form onSubmit={handleSubmit}>
                        <div className="row mb-4">
                            <div className="col-md-6">
                                <h5 className="mb-3">Información del Cliente</h5>
                                <div className="mb-3">
                                    <label className="form-label">Cliente</label>
                                    <select 
                                        className="form-select" 
                                        value={form.clientId} 
                                        onChange={handleClientChange}
                                        required
                                    >
                                        <option value="">Seleccionar Cliente</option>
                                        {clients.map(client => (
                                            <option key={client.id} value={client.id}>
                                                {client.nombre || client.name || client.email || 'Cliente sin nombre'}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                
                                <div className="mb-3">
                                    <label className="form-label">RNC/Cédula</label>
                                    <input 
                                        type="text" 
                                        className="form-control" 
                                        name="clientRnc" 
                                        value={form.clientRnc} 
                                        onChange={handleInputChange}
                                        readOnly
                                    />
                                </div>
                                
                                <div className="mb-3">
                                    <label className="form-label">Email</label>
                                    <input 
                                        type="email" 
                                        className="form-control" 
                                        name="email" 
                                        value={form.email} 
                                        onChange={handleInputChange}
                                    />
                                </div>
                                
                                <div className="mb-3">
                                    <label className="form-label">Teléfono</label>
                                    <input 
                                        type="text" 
                                        className="form-control" 
                                        name="phone" 
                                        value={form.phone} 
                                        onChange={handleInputChange}
                                    />
                                </div>
                            </div>
                            
                            <div className="col-md-6">
                                <h5 className="mb-3">Información de la Factura</h5>
                                <div className="mb-3">
                                    <label className="form-label">NCF (Número de Comprobante Fiscal)</label>
                                    <div className="input-group">
                                        <input 
                                            type="text" 
                                            className="form-control" 
                                            name="ncf" 
                                            value={form.ncf} 
                                            onChange={handleInputChange}
                                            required
                                        />
                                        <button 
                                            className="btn btn-outline-secondary" 
                                            type="button"
                                            onClick={() => setForm({...form, ncf: generateSequentialNCF()})}
                                            title="Generar nuevo NCF"
                                        >
                                            <i className="feather-refresh-cw"></i>
                                        </button>
                                    </div>
                                    <small className="text-muted">Formato: B01 seguido de 8 dígitos</small>
                                </div>
                                
                                <div className="mb-3">
                                    <label className="form-label">Fecha de Emisión</label>
                                    <input 
                                        type="date" 
                                        className="form-control" 
                                        name="invoiceDate" 
                                        value={form.invoiceDate} 
                                        onChange={handleInputChange}
                                        required
                                    />
                                </div>
                                
                                <div className="mb-3">
                                    <label className="form-label">Fecha de Vencimiento</label>
                                    <input 
                                        type="date" 
                                        className="form-control" 
                                        name="dueDate" 
                                        value={form.dueDate} 
                                        onChange={handleInputChange}
                                    />
                                </div>
                                
                                <div className="mb-3">
                                    <label className="form-label">Notas</label>
                                    <textarea 
                                        className="form-control" 
                                        name="notes" 
                                        value={form.notes} 
                                        onChange={handleInputChange}
                                        rows="3"
                                    ></textarea>
                                </div>
                            </div>
                        </div>
                        
                        <h5 className="mb-3">Detalle de Productos/Servicios</h5>
                        <div className="table-responsive mb-4">
                            <table className="table table-bordered">
                                <thead className="table-light">
                                    <tr>
                                        <th style={{width: '40%'}}>Descripción</th>
                                        <th style={{width: '15%'}}>Cantidad</th>
                                        <th style={{width: '15%'}}>Precio</th>
                                        <th style={{width: '10%'}}>ITBIS</th>
                                        <th style={{width: '15%'}}>Total</th>
                                        <th style={{width: '5%'}}></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {items.map((item) => (
                                        <tr key={item.id}>
                                            <td>
                                                <input 
                                                    type="text" 
                                                    className="form-control" 
                                                    value={item.description} 
                                                    onChange={(e) => handleItemChange(item.id, 'description', e.target.value)}
                                                    placeholder="Descripción del producto o servicio"
                                                    required
                                                />
                                            </td>
                                            <td>
                                                <input 
                                                    type="number" 
                                                    className="form-control" 
                                                    value={item.quantity} 
                                                    onChange={(e) => handleItemChange(item.id, 'quantity', parseInt(e.target.value) || 0)}
                                                    min="1"
                                                    required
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
                                                    required
                                                />
                                            </td>
                                            <td className="text-center">
                                                <input 
                                                    type="checkbox" 
                                                    className="form-check-input" 
                                                    checked={item.taxable} 
                                                    onChange={(e) => handleItemChange(item.id, 'taxable', e.target.checked)}
                                                />
                                            </td>
                                            <td>
                                                {formatCurrency(item.total)}
                                            </td>
                                            <td>
                                                <button 
                                                    type="button" 
                                                    className="btn btn-sm btn-danger"
                                                    onClick={() => removeItem(item.id)}
                                                >
                                                    <i className="feather-trash-2"></i>
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        
                        <div className="mb-3">
                            <button type="button" className="btn btn-secondary" onClick={addItem}>
                                <i className="feather-plus"></i> Añadir Producto/Servicio
                            </button>
                        </div>
                        
                        <div className="row justify-content-end mb-4">
                            <div className="col-md-4">
                                <div className="border rounded p-3">
                                    <div className="d-flex justify-content-between mb-2">
                                        <span>Subtotal:</span>
                                        <strong>{formatCurrency(form.subtotal)}</strong>
                                    </div>
                                    <div className="d-flex justify-content-between mb-2">
                                        <span>ITBIS (18%):</span>
                                        <strong>{formatCurrency(form.tax)}</strong>
                                    </div>
                                    <hr />
                                    <div className="d-flex justify-content-between">
                                        <span>Total:</span>
                                        <strong className="fs-5 text-primary">{formatCurrency(form.total)}</strong>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        <div className="d-flex gap-2">
                            <button type="submit" className="btn btn-primary" disabled={loading}>
                                {loading ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                        Guardando...
                                    </>
                                ) : 'Guardar Factura Fiscal'}
                            </button>
                            <button type="button" className="btn btn-light" onClick={() => navigate('/payment/list')}>
                                Cancelar
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default FiscalInvoiceCreateContent;
