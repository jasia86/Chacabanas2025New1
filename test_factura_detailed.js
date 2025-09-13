// Script para probar la creación de facturas con datos reales
console.log('=== PRUEBA DETALLADA DE CREACIÓN DE FACTURAS ===');

// Función para obtener datos de prueba de una orden existente
async function getTestDataFromOrder() {
    try {
        // Intentar obtener datos de la orden OR-00002
        const response = await fetch('http://localhost/Web%20Chacabana%202/api/get_orden.php?id=OR-00002');
        if (response.ok) {
            const orderData = await response.json();
            console.log('Datos de la orden OR-00002:', orderData);

            if (orderData.products && orderData.products.length > 0) {
                return {
                    fecha_emision: new Date().toISOString().split('T')[0],
                    numero_factura: 'TEST-' + Date.now(),
                    cliente_id: orderData.clientId || 1,
                    nota: `Factura generada desde orden ${orderData.orderCode}`,
                    terminos: 'Pago en 30 días',
                    metodo_pago: 'efectivo',
                    registrado_pago: 0,
                    lineas: orderData.products.map((product, index) => ({
                        product: product.description || product.productType || `Producto ${index + 1}`,
                        description: product.productType ? `${product.productType} - ${product.description || ''}`.trim() : (product.description || ''),
                        qty: product.qty || 1,
                        precio_unitario: product.unitPrice || 0,
                        subtotal: (product.qty || 1) * (product.unitPrice || 0)
                    }))
                };
            }
        }
    } catch (e) {
        console.warn('Error obteniendo datos de orden:', e);
    }

    // Datos de fallback si no se puede obtener de la orden
    return {
        fecha_emision: new Date().toISOString().split('T')[0],
        numero_factura: 'TEST-' + Date.now(),
        cliente_id: 1,
        nota: 'Factura de prueba',
        terminos: 'Pago en 30 días',
        metodo_pago: 'efectivo',
        registrado_pago: 0,
        lineas: [
            {
                product: 'Producto de prueba',
                description: 'Descripción de prueba',
                qty: 2,
                precio_unitario: 100.00,
                subtotal: 200.00
            }
        ]
    };
}

// Función principal de prueba
async function testFacturaCreation() {
    const testData = await getTestDataFromOrder();
    console.log('Datos de prueba a enviar:', JSON.stringify(testData, null, 2));

    try {
        const response = await fetch('http://localhost/Web%20Chacabana%202/api/create_factura.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(testData),
        });

        console.log('Status de respuesta:', response.status);
        console.log('Headers de respuesta:', Object.fromEntries(response.headers.entries()));

        const responseText = await response.text();
        console.log('Respuesta del servidor (texto):', responseText);

        try {
            const responseData = JSON.parse(responseText);
            console.log('Respuesta del servidor (JSON):', responseData);

            if (responseData.error) {
                console.error('Error del servidor:', responseData.error);
                if (responseData.debug) {
                    console.log('Información de debug:', responseData.debug);
                }
            } else if (responseData.success) {
                console.log('✅ Factura creada exitosamente:', responseData);
            }
        } catch (parseError) {
            console.error('Error parseando respuesta JSON:', parseError);
        }

    } catch (networkError) {
        console.error('Error de red:', networkError);
    }
}

// Ejecutar la prueba
testFacturaCreation();

console.log('=== FIN DE LA PRUEBA DETALLADA ===');
