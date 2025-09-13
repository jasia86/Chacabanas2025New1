// Script para examinar los datos de la orden OR-00002
console.log('=== EXAMINANDO DATOS DE ORDEN OR-00002 ===');

// 1. Examinar localStorage
try {
    const ordersRaw = localStorage.getItem('ordenes');
    if (ordersRaw) {
        const orders = JSON.parse(ordersRaw);
        console.log('Órdenes en localStorage:', orders.length);

        const orderOR00002 = orders.find(o => o.orderCode === 'OR-00002');
        if (orderOR00002) {
            console.log('=== ORDEN OR-00002 EN LOCALSTORAGE ===');
            console.log('ID:', orderOR00002.id);
            console.log('OrderCode:', orderOR00002.orderCode);
            console.log('Cliente:', orderOR00002.clientName);
            console.log('Productos:', orderOR00002.products);

            if (orderOR00002.products && orderOR00002.products.length > 0) {
                console.log('=== DETALLE DE PRODUCTOS ===');
                orderOR00002.products.forEach((p, idx) => {
                    console.log(`Producto ${idx + 1}:`, {
                        productType: p.productType,
                        description: p.description,
                        qty: p.qty,
                        unitPrice: p.unitPrice,
                        measurements: p.measurements
                    });
                });
            }
        } else {
            console.log('❌ Orden OR-00002 NO encontrada en localStorage');
        }
    } else {
        console.log('❌ No hay órdenes en localStorage');
    }
} catch (e) {
    console.error('Error examinando localStorage:', e);
}

// 2. Intentar cargar desde API
console.log('\n=== INTENTANDO CARGAR DESDE API ===');
fetch('http://localhost/Web%20Chacabana%202/api/get_ordenes.php')
    .then(response => response.json())
    .then(data => {
        console.log('Órdenes desde API:', data.length);
        const orderOR00002 = data.find(o => o.orderCode === 'OR-00002');
        if (orderOR00002) {
            console.log('=== ORDEN OR-00002 DESDE API ===');
            console.log('ID:', orderOR00002.id);
            console.log('OrderCode:', orderOR00002.orderCode);
            console.log('Cliente:', orderOR00002.clientName);

            // Cargar productos de la orden desde API
            return fetch(`http://localhost/Web%20Chacabana%202/api/get_orden.php?id=${orderOR00002.id}`);
        } else {
            console.log('❌ Orden OR-00002 NO encontrada en API');
            return null;
        }
    })
    .then(response => response ? response.json() : null)
    .then(orderDetail => {
        if (orderDetail) {
            console.log('Productos desde API:', orderDetail.products);
            if (orderDetail.products && orderDetail.products.length > 0) {
                console.log('=== DETALLE DE PRODUCTOS DESDE API ===');
                orderDetail.products.forEach((p, idx) => {
                    console.log(`Producto ${idx + 1}:`, {
                        productType: p.productType,
                        description: p.description,
                        qty: p.qty,
                        unitPrice: p.unitPrice,
                        measurements: p.measurements
                    });
                });
            }
        }
    })
    .catch(error => {
        console.error('Error cargando desde API:', error);
    });

console.log('=== FIN DEL EXAMEN ===');
