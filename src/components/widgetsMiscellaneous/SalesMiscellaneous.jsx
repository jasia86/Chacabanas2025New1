import React, { Fragment, useState, useEffect } from 'react'
import ReactApexChart from 'react-apexcharts'
import { estimateAreaChartOptions } from '@/utils/chartsLogic/estimateAreaChartOptions'
import { Link } from 'react-router-dom'

const SalesMiscellaneous = ({isFooterShow, dataList}) => {
    const [totalProductsSold, setTotalProductsSold] = useState('30,569') // Valor por defecto
    const [topProducts, setTopProducts] = useState([]) // Productos más vendidos
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState(null)

    const chartOption = estimateAreaChartOptions()
    const data = [20, 10, 18, 12, 25, 10, 20]

    // Función para cargar datos reales
    const loadTotalProductsSold = async () => {
        try {
            setIsLoading(true)
            setError(null)

            console.log('[SalesMiscellaneous] Loading total products sold from database...')

            const response = await fetch('/api/get_total_products_sold.php')

            if (response.ok) {
                const data = await response.json()
                console.log('[SalesMiscellaneous] Total products sold:', data)

                setTotalProductsSold(data.formatted_total || '0')
                setTopProducts(data.top_products || [])
            } else {
                console.error('[SalesMiscellaneous] Failed to fetch total products sold')
                setError('Error al cargar datos')
            }
        } catch (err) {
            console.error('[SalesMiscellaneous] Error loading total products sold:', err)
            setError('Error de conexión')
        } finally {
            setIsLoading(false)
        }
    }

    // Cargar datos al montar el componente
    useEffect(() => {
        loadTotalProductsSold()

        // Escuchar eventos de actualización de órdenes
        const handleOrdersUpdate = () => {
            console.log('[SalesMiscellaneous] Orders updated, refreshing total products sold')
            loadTotalProductsSold()
        }

        window.addEventListener('ordenes:updated', handleOrdersUpdate)

        return () => {
            window.removeEventListener('ordenes:updated', handleOrdersUpdate)
        }
    }, [])

    return (
        <div className="col-xxl-4">
            <div className="card stretch stretch-full overflow-hidden">
                <div className="bg-primary text-white">
                    <div className="p-4">
                        <span className="badge bg-light text-primary text-dark float-end">
                            {isLoading ? '...' : '12%'}
                        </span>
                        <div className="text-start">
                            <h4 className="text-reset">
                                {isLoading ? '...' : totalProductsSold}
                            </h4>
                            <p className="text-reset m-0">
                                Total Productos Vendidos
                                {error && <small className="text-warning d-block mt-1">⚠️ {error}</small>}
                            </p>
                        </div>
                    </div>
                    <ReactApexChart
                        options={{ ...chartOption, colors: ["#93a9ff"] }}
                        series={[{ name: "Total Productos", data }]}
                        type='area'
                        height={150}
                    />

                </div>
                <div className="card-body">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                        <h6 className="mb-0">Productos Más Vendidos</h6>
                        <button
                            onClick={loadTotalProductsSold}
                            className="btn btn-sm btn-outline-primary"
                            disabled={isLoading}
                            title="Actualizar datos"
                        >
                            <i className={`feather-refresh-ccw ${isLoading ? 'fa-spin' : ''}`}></i>
                        </button>
                    </div>
                    {
                        topProducts.length > 0 ? (
                            topProducts.slice(0, 3).map((product, index) => {
                                // Función para determinar si usar imagen o ícono
                                const shouldUseImage = (productName) => {
                                    return productName.toLowerCase().includes('chacabana1');
                                };

                                // Función para obtener la ruta de la imagen
                                const getProductImage = (productName) => {
                                    if (productName.toLowerCase().includes('chacabana1')) {
                                        return '/dist/images/brand/chacabana1.png';
                                    }
                                    return null;
                                };

                                // Función para obtener el ícono según el tipo de producto
                                const getProductIcon = (productName) => {
                                    const name = productName.toLowerCase();
                                    if (name.includes('camisa') || name.includes('shirt')) {
                                        return 'feather-shirt'; // Ícono de camisa
                                    } else if (name.includes('pantalon') || name.includes('pants') || name.includes('trouser')) {
                                        return 'feather-shield'; // Ícono alternativo para pantalones
                                    } else if (name.includes('chacabana') && !name.includes('chacabana1')) {
                                        return 'feather-star'; // Ícono para chacabana normal
                                    } else {
                                        return 'feather-package'; // Ícono por defecto
                                    }
                                };

                                // Función para obtener el color según el tipo de producto
                                const getProductColor = (productName) => {
                                    const name = productName.toLowerCase();
                                    if (name.includes('camisa') || name.includes('shirt')) {
                                        return 'bg-info'; // Azul para camisas
                                    } else if (name.includes('pantalon') || name.includes('pants') || name.includes('trouser')) {
                                        return 'bg-success'; // Verde para pantalones
                                    } else if (name.includes('chacabana') && !name.includes('chacabana1')) {
                                        return 'bg-warning'; // Amarillo para chacabana normal
                                    } else if (name.includes('chacabana1')) {
                                        return 'bg-light'; // Blanco para chacabana1 (usará imagen)
                                    } else {
                                        return 'bg-primary'; // Azul por defecto
                                    }
                                };

                                const useImage = shouldUseImage(product.name);
                                const productImage = getProductImage(product.name);

                                return (
                                    <Fragment key={index}>
                                        {index !== 0 && <hr className="border-dashed my-3"></hr>}
                                        <div className="d-flex align-items-center justify-content-between">
                                            <div className="hstack gap-3">
                                                {useImage && productImage ? (
                                                    <div className="avatar-image avatar-lg rounded">
                                                        <img
                                                            className="img-fluid"
                                                            src={productImage}
                                                            alt={product.name}
                                                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                                            onError={(e) => {
                                                                // Fallback a ícono si la imagen no carga
                                                                e.target.style.display = 'none';
                                                                e.target.parentElement.innerHTML = `
                                                                    <div class="avatar-text avatar-lg bg-warning text-white rounded">
                                                                        <i class="feather-star"></i>
                                                                    </div>
                                                                `;
                                                            }}
                                                        />
                                                    </div>
                                                ) : (
                                                    <div className={`avatar-text avatar-lg ${getProductColor(product.name)} text-white rounded`}>
                                                        <i className={getProductIcon(product.name)}></i>
                                                    </div>
                                                )}
                                                <div>
                                                    <a href="#" className="d-block fw-semibold">{product.name}</a>
                                                    <span className="fs-12 text-muted">
                                                        {product.orders_count} {product.orders_count === 1 ? 'orden' : 'órdenes'}
                                                    </span>
                                                </div>
                                            </div>
                                            <div>
                                                <div className="fw-bold text-dark">${product.avg_price.toFixed(2)}</div>
                                                <div className="fs-12 text-end text-primary fw-semibold">
                                                    {product.sold} {product.sold === 1 ? 'vendido' : 'vendidos'}
                                                </div>
                                            </div>
                                        </div>
                                    </Fragment>
                                );
                            })
                        ) : (
                            // Fallback a datos hardcodeados si no hay productos
                            dataList.slice(0, 3).map(({ image, price, name, sold }, index) => (
                                <Fragment key={index}>
                                    {index !== 0 && <hr className="border-dashed my-3"></hr>}
                                    <div className="d-flex align-items-center justify-content-between">
                                        <div className="hstack gap-3">
                                            <div className="avatar-image avatar-lg rounded">
                                                <img className="img-fluid" src={image} alt="img" />
                                            </div>
                                            <div>
                                                <a href="#" className="d-block">{name}</a>
                                                <span className="fs-12 text-muted">Producto </span>
                                            </div>
                                        </div>
                                        <div>
                                            <div className="fw-bold text-dark">{price}</div>
                                            <div className="fs-12 text-end">{sold} vendidos</div>
                                        </div>
                                    </div>
                                </Fragment>
                            ))
                        )
                    }
                </div>
                {isFooterShow && <Link to="#" className="card-footer fs-11 fw-bold text-uppercase text-center py-4">Ver Todas las Órdenes</Link>}
            </div>
        </div>

    )
}

export default SalesMiscellaneous