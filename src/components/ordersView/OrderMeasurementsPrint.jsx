import React, { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

const OrderMeasurementsPrint = () => {
    const location = useLocation()
    const navigate = useNavigate()
    const query = new URLSearchParams(location.search)
    const orderCodeQuery = query.get('orderCode') || query.get('id') || ''

    const [order, setOrder] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        // Agregar clase al body para vista de impresión (ya no necesitamos ocultar elementos ya que están ocultos globalmente)
        document.body.classList.add('print-measurements-view')

        // Fetch order data
        const fetchOrder = async () => {
            try {
                const response = await fetch(`/api/get_orden.php?id=${orderCodeQuery}`)
                if (!response.ok) {
                    throw new Error('Error al obtener la orden')
                }
                const orderData = await response.json()
                setOrder(orderData)
            } catch (error) {
                console.error('Error fetching order:', error)
                setOrder(null)
            } finally {
                setLoading(false)
            }
        }

        if (orderCodeQuery) {
            fetchOrder()
        } else {
            setLoading(false)
        }

        return () => {
            // Limpiar la clase cuando se desmonte el componente
            document.body.classList.remove('print-measurements-view')
        }
    }, [orderCodeQuery])

    const handlePrint = () => {
        window.print()
    }

    const handleGoBack = () => {
        navigate(-1) // Regresa a la página anterior
    }

    if (loading) {
        return (
            <div className="container-fluid py-4">
                <div className="text-center">
                    <div className="spinner-border" role="status">
                        <span className="visually-hidden">Cargando...</span>
                    </div>
                </div>
            </div>
        )
    }

    if (!order) {
        return (
            <div className="container-fluid py-4">
                <div className="alert alert-warning">
                    <h4>Orden no encontrada</h4>
                    <p>No se pudo encontrar la orden especificada.</p>
                </div>
            </div>
        )
    }

    return (
        <>
            {/* Vista normal (pantalla) */}
            <div className="container-fluid py-4 print-hide">
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <div className="d-flex align-items-center gap-3">
                        <button className="btn btn-outline-secondary" onClick={handleGoBack}>
                            <i className="fas fa-arrow-left me-2"></i>
                            Volver Atrás
                        </button>
                        <h2 className="mb-0">Imprimir Medidas - Orden #{order.orderCode || order.id}</h2>
                    </div>
                    <button className="btn btn-primary" onClick={handlePrint}>
                        <i className="fas fa-print me-2"></i>
                        Imprimir
                    </button>
                </div>
            </div>

            {/* Contenido para impresión */}
            <div className="print-content">
                <style jsx>{`
                    @media print {
                        .print-hide { display: none !important; }
                        .print-content {
                            font-family: Arial, sans-serif;
                            font-size: 12px;
                            line-height: 1.4;
                        }
                        .measurements-header {
                            border-bottom: 2px solid #000;
                            padding-bottom: 10px;
                            margin-bottom: 20px;
                        }
                        .measurements-table {
                            width: 100%;
                            border-collapse: collapse;
                            margin-bottom: 20px;
                        }
                        .measurements-table th,
                        .measurements-table td {
                            border: 1px solid #000;
                            padding: 8px;
                            text-align: left;
                        }
                        .measurements-table th {
                            background-color: #f8f9fa;
                            font-weight: bold;
                        }
                        .product-section {
                            margin-bottom: 30px;
                            page-break-inside: avoid;
                        }
                        .product-title {
                            font-size: 14px;
                            font-weight: bold;
                            margin-bottom: 10px;
                            border-bottom: 1px solid #ccc;
                            padding-bottom: 5px;
                        }
                        @page {
                            margin: 1cm;
                            size: A4;
                        }

                        /* Asegurar que solo se imprima el contenido relevante */
                        body * {
                            visibility: hidden;
                        }

                        .print-content,
                        .print-content * {
                            visibility: visible;
                        }

                        .print-content {
                            position: absolute;
                            left: 0;
                            top: 0;
                            width: 100%;
                        }
                    }

                    /* Estilos específicos para la vista de impresión de medidas */
                    .print-measurements-view .print-content {
                        display: block !important;
                        margin: 0 !important;
                        padding: 20px !important;
                    }
                `}</style>

                {/* Header con información básica */}
                <div className="measurements-header">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                        <h1 style={{ margin: 0, fontSize: '18px' }}>ChacabanasRD</h1>
                        <div style={{ textAlign: 'right' }}>
                            <div><strong>Orden:</strong> #{order.orderCode || order.id}</div>
                            <div><strong>Fecha:</strong> {new Date().toLocaleDateString('es-ES')}</div>
                        </div>
                    </div>

                    <div style={{ marginBottom: '10px' }}>
                        <div><strong>Cliente:</strong> {order.clientName || 'Cliente Desconocido'}</div>
                        {order.email && <div><strong>Email:</strong> {order.email}</div>}
                        {order.phone && <div><strong>Teléfono:</strong> {order.phone}</div>}
                        {order.clientRnc && <div><strong>RNC:</strong> {order.clientRnc}</div>}
                    </div>

                    {order.deliveryDate && (
                        <div><strong>Fecha de Entrega:</strong> {new Date(order.deliveryDate).toLocaleDateString('es-ES')}</div>
                    )}
                </div>

                {/* Medidas por producto */}
                <div>
                    <h3 style={{ marginBottom: '20px', fontSize: '16px' }}>Medidas de Productos</h3>

                    {Array.isArray(order.products) && order.products.length > 0 ? (
                        order.products.map((product, productIndex) => (
                            <div key={product.id || productIndex} className="product-section">
                                <div className="product-title">
                                    Producto {productIndex + 1}: {product.productType || 'Producto'}
                                    {product.description && ` - ${product.description}`}
                                    <span style={{ float: 'right', fontSize: '12px' }}>
                                        Cantidad: {product.qty || 1}
                                    </span>
                                </div>

                                {product.measurements && Object.keys(product.measurements).length > 0 ? (
                                    <table className="measurements-table">
                                        <thead>
                                            <tr>
                                                <th style={{ width: '40%' }}>Medida</th>
                                                <th style={{ width: '30%' }}>Valor</th>
                                                <th style={{ width: '30%' }}>Notas</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {Object.entries(product.measurements).map(([key, value]) => {
                                                // Si el valor es un objeto con value y notes
                                                if (typeof value === 'object' && value !== null) {
                                                    return (
                                                        <tr key={key}>
                                                            <td style={{ textTransform: 'capitalize' }}>
                                                                {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                                                            </td>
                                                            <td>{value.value || value}</td>
                                                            <td>{value.notes || ''}</td>
                                                        </tr>
                                                    )
                                                }
                                                // Si es un valor simple
                                                return (
                                                    <tr key={key}>
                                                        <td style={{ textTransform: 'capitalize' }}>
                                                            {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                                                        </td>
                                                        <td>{value}</td>
                                                        <td></td>
                                                    </tr>
                                                )
                                            })}
                                        </tbody>
                                    </table>
                                ) : (
                                    <div style={{ padding: '20px', textAlign: 'center', border: '1px solid #ccc', marginBottom: '20px' }}>
                                        <em>No hay medidas registradas para este producto</em>
                                    </div>
                                )}
                            </div>
                        ))
                    ) : (
                        <div style={{ padding: '20px', textAlign: 'center', border: '1px solid #ccc' }}>
                            <em>No hay productos en esta orden</em>
                        </div>
                    )}
                </div>

                {/* Notas adicionales */}
                {order.notes && (
                    <div style={{ marginTop: '30px', padding: '15px', border: '1px solid #ccc', backgroundColor: '#f9f9f9' }}>
                        <strong>Notas:</strong><br />
                        {order.notes}
                    </div>
                )}

                {/* Footer */}
                <div style={{ marginTop: '40px', textAlign: 'center', fontSize: '10px', color: '#666' }}>
                    Chacabanas | Camisas | Uniformes<br />
                    Tel. 809-726-3081 | 809-726-3082 | L-V 8am - 5pm S-9am - 2pm<br />
                    Dirección 📍Av. México
                </div>
            </div>
        </>
    )
}

export default OrderMeasurementsPrint
