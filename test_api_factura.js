// Script para probar la API de creación de facturas
console.log('=== PRUEBA DE API CREATE_FACTURA ===');

// Datos de prueba para la factura
const testInvoiceData = {
    fecha_emision: new Date().toISOString().split('T')[0],
    fecha_vencimiento: null,
    numero_factura: 'TEST-' + Date.now(),
    ncf: null,
    cliente_id: 1, // Asumiendo que existe un cliente con ID 1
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

console.log('Datos a enviar:', testInvoiceData);

// Probar la API
fetch('http://localhost/Web%20Chacabana%202/api/create_factura.php', {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
    },
    body: JSON.stringify(testInvoiceData),
})
.then(response => {
    console.log('Respuesta HTTP:', response.status, response.statusText);
    return response.text(); // Usar text() primero para ver el contenido real
})
.then(text => {
    console.log('Respuesta cruda del servidor:', text);

    try {
        const data = JSON.parse(text);
        console.log('Respuesta JSON parseada:', data);
    } catch (e) {
        console.error('Error parseando JSON:', e);
        console.log('El servidor no devolvió JSON válido');
    }
})
.catch(error => {
    console.error('Error de red:', error);
});

console.log('=== FIN DE LA PRUEBA ===');
