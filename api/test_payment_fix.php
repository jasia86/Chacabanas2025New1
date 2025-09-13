<?php
// Script de prueba para verificar la corrección de pagos en facturas
$servername = "localhost";
$username = "root";
$password = "";
$dbname = "chacabanas2025E";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    die('Connection failed: ' . $conn->connect_error);
}

// Limpiar datos de prueba anteriores
$conn->query("DELETE FROM factura_pagos WHERE factura_id IN (SELECT id FROM facturas WHERE numero_factura LIKE 'TEST-PAY-%')");
$conn->query("DELETE FROM facturas WHERE numero_factura LIKE 'TEST-PAY-%'");

echo "=== PRUEBA DE CORRECCIÓN DE PAGOS ===\n\n";

// Prueba 1: Factura sin orden con pago completo
echo "PRUEBA 1: Factura sin orden con pago completo\n";
echo "--------------------------------------------\n";

$test_data_1 = [
    'fecha_emision' => '2025-09-09',
    'numero_factura' => 'TEST-PAY-001',
    'cliente_id' => 1,
    'orden_id' => null,
    'nota' => 'Prueba de pago completo',
    'metodo_pago' => 'efectivo',
    'registrado_pago' => 1,
    'lineas' => [
        [
            'product' => 'Producto de Prueba',
            'description' => 'Descripción de prueba',
            'qty' => 1,
            'precio_unitario' => 1000.00
        ]
    ],
    'pago_registrado' => [
        'monto' => 1000.00,
        'metodo' => 'efectivo',
        'nota' => 'Pago completo',
        'fecha' => '2025-09-09'
    ]
];

// Simular la llamada a create_factura.php
$ch = curl_init('http://localhost/Web%20Chacabana%202/api/create_factura.php');
curl_setopt($ch, CURLOPT_POST, 1);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($test_data_1));
curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
$result_1 = curl_exec($ch);
curl_close($ch);

echo "Resultado API: " . $result_1 . "\n";

// Verificar que se guardó correctamente
$result_check_1 = $conn->query("SELECT f.id, f.total, f.registrado_pago, fp.amount as pago_amount
                               FROM facturas f
                               LEFT JOIN factura_pagos fp ON f.id = fp.factura_id
                               WHERE f.numero_factura = 'TEST-PAY-001'");

if ($result_check_1->num_rows > 0) {
    $factura_1 = $result_check_1->fetch_assoc();
    $estado_1 = ($factura_1['pago_amount'] >= $factura_1['total']) ? 'PAGADA' : 'PENDIENTE';
    echo "Factura creada - Total: $" . $factura_1['total'] . ", Pago: $" . ($factura_1['pago_amount'] ?? 0) . ", Estado: " . $estado_1 . "\n";
} else {
    echo "ERROR: Factura no se creó correctamente\n";
}

echo "\n";

// Prueba 2: Factura con orden existente y pago adicional
echo "PRUEBA 2: Factura con orden existente\n";
echo "-------------------------------------\n";

// Crear orden de prueba
$conn->query("INSERT INTO ordenes (cliente_id, total, status) VALUES (1, 500.00, 'Pendiente')");
$orden_id = $conn->insert_id;

// Agregar pago a la orden
$conn->query("INSERT INTO orden_pagos (orden_id, amount, paymentMethod, paymentDate) VALUES ($orden_id, 300.00, 'efectivo', '2025-09-09')");

echo "Orden creada con ID: $orden_id, Total: $500.00, Pago existente: $300.00\n";

$test_data_2 = [
    'fecha_emision' => '2025-09-09',
    'numero_factura' => 'TEST-PAY-002',
    'cliente_id' => 1,
    'orden_id' => $orden_id,
    'nota' => 'Prueba con orden existente',
    'metodo_pago' => 'efectivo',
    'registrado_pago' => 1,
    'lineas' => [
        [
            'product' => 'Producto de Prueba 2',
            'description' => 'Descripción de prueba 2',
            'qty' => 1,
            'precio_unitario' => 500.00
        ]
    ],
    'pago_registrado' => [
        'monto' => 200.00,
        'metodo' => 'efectivo',
        'nota' => 'Pago adicional',
        'fecha' => '2025-09-09'
    ]
];

// Simular la llamada a create_factura.php
$ch2 = curl_init('http://localhost/Web%20Chacabana%202/api/create_factura.php');
curl_setopt($ch2, CURLOPT_POST, 1);
curl_setopt($ch2, CURLOPT_POSTFIELDS, json_encode($test_data_2));
curl_setopt($ch2, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
curl_setopt($ch2, CURLOPT_RETURNTRANSFER, true);
$result_2 = curl_exec($ch2);
curl_close($ch2);

echo "Resultado API: " . $result_2 . "\n";

// Verificar que se guardó correctamente
$result_check_2 = $conn->query("SELECT f.id, f.total, f.registrado_pago,
                               (SELECT SUM(amount) FROM orden_pagos WHERE orden_id = f.orden_id) as total_pagos_orden,
                               (SELECT SUM(amount) FROM factura_pagos WHERE factura_id = f.id) as total_pagos_factura
                               FROM facturas f
                               WHERE f.numero_factura = 'TEST-PAY-002'");

if ($result_check_2->num_rows > 0) {
    $factura_2 = $result_check_2->fetch_assoc();
    $total_pagos_2 = ($factura_2['total_pagos_orden'] ?? 0) + ($factura_2['total_pagos_factura'] ?? 0);
    $estado_2 = ($total_pagos_2 >= $factura_2['total']) ? 'PAGADA' : 'PENDIENTE';
    echo "Factura creada - Total: $" . $factura_2['total'] . ", Pagos orden: $" . ($factura_2['total_pagos_orden'] ?? 0) . ", Pagos factura: $" . ($factura_2['total_pagos_factura'] ?? 0) . ", Total pagos: $" . $total_pagos_2 . ", Estado: " . $estado_2 . "\n";
} else {
    echo "ERROR: Factura no se creó correctamente\n";
}

echo "\n=== PRUEBA DE show_invoice.php ===\n";

// Probar show_invoice.php con la primera factura
echo "Probando TEST-PAY-001:\n";
$ch3 = curl_init('http://localhost/Web%20Chacabana%202/api/show_invoice.php');
curl_setopt($ch3, CURLOPT_RETURNTRANSFER, true);
$result_show = curl_exec($ch3);
curl_close($ch3);

// Buscar el estado en el resultado
if (strpos($result_show, 'Estado del pago: Pagada') !== false) {
    echo "✅ show_invoice.php muestra correctamente 'Pagada'\n";
} elseif (strpos($result_show, 'Estado del pago: Pendiente') !== false) {
    echo "❌ show_invoice.php muestra incorrectamente 'Pendiente'\n";
} else {
    echo "⚠️ No se pudo determinar el estado en show_invoice.php\n";
}

// Limpiar datos de prueba
$conn->query("DELETE FROM factura_pagos WHERE factura_id IN (SELECT id FROM facturas WHERE numero_factura LIKE 'TEST-PAY-%')");
$conn->query("DELETE FROM orden_pagos WHERE orden_id = $orden_id");
$conn->query("DELETE FROM ordenes WHERE id = $orden_id");
$conn->query("DELETE FROM facturas WHERE numero_factura LIKE 'TEST-PAY-%'");

echo "\n✅ Limpieza completada\n";

$conn->close();
?>
