// Script para sincronizar órdenes entre localStorage y base de datos
console.log('=== SINCRONIZANDO ÓRDENES ===');

// Función para sincronizar órdenes desde la API hacia localStorage
const syncOrdersFromAPI = async () => {
    try {
        console.log('Cargando órdenes desde API...');
        const response = await fetch('http://localhost/Web%20Chacabana%202/api/get_ordenes.php');
        if (response.ok) {
            const ordersFromAPI = await response.json();
            console.log(`Encontradas ${ordersFromAPI.length} órdenes en API`);

            // Cargar datos detallados de cada orden
            const detailedOrders = [];
            for (const order of ordersFromAPI) {
                try {
                    const detailResponse = await fetch(`http://localhost/Web%20Chacabana%202/api/get_orden.php?id=${order.id}`);
                    if (detailResponse.ok) {
                        const orderDetail = await detailResponse.json();
                        if (orderDetail && !orderDetail.error) {
                            detailedOrders.push(orderDetail);
                        }
                    }
                } catch (e) {
                    console.warn(`Error cargando detalle de orden ${order.id}:`, e);
                }
            }

            console.log(`Cargados ${detailedOrders.length} detalles de órdenes`);

            // Guardar en localStorage
            localStorage.setItem('ordenes', JSON.stringify(detailedOrders));
            console.log('✅ Órdenes sincronizadas en localStorage');

            // Mostrar información de OR-00002 si existe
            const orderOR00002 = detailedOrders.find(o => o.orderCode === 'OR-00002');
            if (orderOR00002) {
                console.log('=== OR-00002 DESPUÉS DE SINCRONIZACIÓN ===');
                console.log('Productos:', orderOR00002.products);
                if (orderOR00002.products && orderOR00002.products.length > 0) {
                    orderOR00002.products.forEach((p, idx) => {
                        console.log(`Producto ${idx + 1}:`, {
                            productType: p.productType,
                            description: p.description,
                            qty: p.qty,
                            unitPrice: p.unitPrice
                        });
                    });
                }
            }

            return detailedOrders;
        } else {
            console.error('Error cargando órdenes desde API');
            return [];
        }
    } catch (e) {
        console.error('Error en sincronización:', e);
        return [];
    }
};

// Ejecutar sincronización
syncOrdersFromAPI().then(() => {
    console.log('=== SINCRONIZACIÓN COMPLETADA ===');
    console.log('Ahora intenta crear la factura desde OR-00002 nuevamente.');
});

console.log('=== FIN DEL SCRIPT DE SINCRONIZACIÓN ===');
