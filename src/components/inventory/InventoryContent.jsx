import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authFetch } from '@/utils/authFetch'

const InventoryContent = () => {
    const [products, setProducts] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const navigate = useNavigate()

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                setLoading(true)
                setError(null)
                console.log('Intentando cargar productos desde API...')

                const response = await authFetch('/api/get_inventarios.php')
                console.log('Respuesta de API:', response)

                if (response.ok) {
                    const productsData = await response.json()
                    console.log('Productos recibidos:', productsData.length)
                    setProducts(productsData)
                } else {
                    if (response.status === 401) {
                        setError('No autorizado / token inválido. Cierra sesión y vuelve a entrar.')
                    } else {
                        const errorText = await response.text()
                        console.error('Error en respuesta:', response.status, errorText)
                        setError(`Error ${response.status}: ${errorText}`)
                    }
                }
            } catch (e) {
                console.error('Error loading products:', e)
                setError(`Error de conexión: ${e.message}`)
            } finally {
                setLoading(false)
            }
        }
        fetchProducts()
    }, [])

    const handleDelete = async (id) => {
        if (window.confirm('¿Eliminar producto?')) {
            try {
                const response = await fetch(`/api/delete_inventario.php?id=${id}`, {
                    method: 'DELETE',
                });
                const result = await response.json();
                
                if (response.ok && result.success) {
                    const next = products.filter(p => p.id !== id);
                    setProducts(next);
                } else {
                    alert(result.error || 'Error eliminando producto');
                }
            } catch (e) {
                console.error('Error:', e);
                alert('Error eliminando producto');
            }
        }
    }

    if (loading) {
        return (
            <div className='card'>
                <div className='card-body text-center py-5'>
                    <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Cargando...</span>
                    </div>
                    <div className="mt-2">Cargando productos...</div>
                </div>
            </div>
        )
    }

    if (error) {
        return (
            <div className='card'>
                <div className='card-body text-center py-5'>
                    <div className="text-danger mb-3">
                        <svg width="48" height="48" fill="currentColor" viewBox="0 0 16 16">
                            <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z"/>
                            <path d="M7.002 11a1 1 0 1 1 2 0 1 1 0 0 1-2 0zM7.1 4.995a.905.905 0 1 1 1.8 0l-.35 3.507a.552.552 0 0 1-1.1 0L7.1 4.995z"/>
                        </svg>
                    </div>
                    <h5>Error al cargar productos</h5>
                    <p className="text-muted">{error}</p>
                    <button
                        className="btn btn-primary"
                        onClick={() => window.location.reload()}
                    >
                        Reintentar
                    </button>
                </div>
            </div>
        )
    }

    return (
        <div className='card'>
            <div className='card-body'>
                <div className='mb-3'>
                    <Link to='/inventory/create' className='btn btn-primary'>Agregar Producto</Link>
                </div>
                <table className='table'>
                    <thead>
                        <tr>
                            <th>Producto</th>
                            <th>SKU</th>
                            <th>Existencia</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {products.length ? products.map(p => (
                            <tr key={p.id}>
                                <td>{p.name}</td>
                                <td>{p.sku || '-'}</td>
                                <td>{p.stock}</td>
                                <td>
                                    <button className='btn btn-sm btn-light' onClick={() => navigate(`/inventory/edit/${p.id}`)}>Editar</button>
                                    <button className='btn btn-sm btn-danger ms-2' onClick={() => handleDelete(p.id)}>Eliminar</button>
                                </td>
                            </tr>
                        )) : (
                            <tr><td colSpan={4} className='text-center'>No hay productos</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    )
}

export default InventoryContent
