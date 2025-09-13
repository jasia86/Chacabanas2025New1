<?php
// test_factura_con_orden_pago.php - Prueba completa con orden asociada

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

$servername = "localhost";
$username = "root";
$password = "";
$dbname = "chacabanas2025E";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    die(json_encode(['error' => 'Conexión a la base de datos fallida: ' . $conn->connect_error]));
}

// Primero, crear una orden de prueba
echo "=== CREANDO ORDEN DE PRUEBA ===\n\n";

$sql_create_orden = "INSERT INTO ordenes (clientId, total, status, created_at)
                    VALUES (1, 1000.00, 'Pendiente', NOW())";

if ($conn->query($sql_create_orden)) {
    $orden_id = $conn->insert_id;
    echo "✅ Orden creada con ID: $orden_id\n\n";
} else {
    die("❌ Error creando orden: " . $conn->error . "\n");
}

// Datos de prueba para crear una factura con pago asociada a la orden
$testData = [
    'fecha_emision' => date('Y-m-d'),
    'numero_factura' => 'TEST-ORDEN-PAGO-' . time(),
    'cliente_id' => 1,
    'orden_id' => $orden_id,
    'nota' => 'Factura de prueba con pago y orden asociada',
    'terminos' => 'Pago inmediato',
    'metodo_pago' => 'Transferencia',
    'registrado_pago' => 1,
    'lineas' => [
        [
            'product' => 'Producto de orden',
            'description' => 'Producto vinculado a orden',
            'qty' => 2,
            'precio_unitario' => 500.00,
            'subtotal' => 1000.00
        ]
    ],
    'pago_registrado' => [
        'monto' => 500.00,
        'metodo' => 'transferencia',
        'nota' => 'Pago parcial de orden',
        'fecha' => date('Y-m-d')
    ]
];

echo "=== PRUEBA DE CREACIÓN DE FACTURA CON ORDEN Y PAGO ===\n\n";
echo "Datos enviados:\n";
echo json_encode($testData, JSON_PRETTY_PRINT) . "\n\n";

// Simular la llamada a la API
$url = 'http://localhost/Web%20Chacabana%202/api/create_factura.php';
$options = [
    'http' => [
        'header' => "Content-Type: application/json\r\n",
        'method' => 'POST',
        'content' => json_encode($testData),
    ],
];

$context = stream_context_create($options);
$result = file_get_contents($url, false, $context);

if ($result === FALSE) {
    echo "Error al llamar a la API\n";
    exit;
}

$response = json_decode($result, true);

echo "Respuesta de la API:\n";
echo json_encode($response, JSON_PRETTY_PRINT) . "\n\n";

if (isset($response['success']) && $response['success']) {
    $factura_id = $response['id'];
    echo "✅ Factura creada exitosamente con ID: $factura_id\n\n";

    // Verificar pagos en orden_pagos
    echo "=== VERIFICANDO PAGOS EN ORDEN ===\n\n";
    $sql_orden_pagos = "SELECT * FROM orden_pagos WHERE orden_id = $orden_id";
    $result_orden_pagos = $conn->query($sql_orden_pagos);

    if ($result_orden_pagos && $result_orden_pagos->num_rows > 0) {
        echo "✅ Pagos encontrados en orden_pagos:\n";
        while ($pago = $result_orden_pagos->fetch_assoc()) {
            echo json_encode($pago, JSON_PRETTY_PRINT) . "\n";
        }
    } else {
        echo "❌ No se encontraron pagos en orden_pagos\n";
    }

    // Verificar pagos en factura_pagos
    echo "\n=== VERIFICANDO PAGOS EN FACTURA ===\n\n";
    $sql_factura_pagos = "SELECT * FROM factura_pagos WHERE factura_id = $factura_id";
    $result_factura_pagos = $conn->query($sql_factura_pagos);

    if ($result_factura_pagos && $result_factura_pagos->num_rows > 0) {
        echo "✅ Pagos encontrados en factura_pagos:\n";
        while ($pago = $result_factura_pagos->fetch_assoc()) {
            echo json_encode($pago, JSON_PRETTY_PRINT) . "\n";
        }
    } else {
        echo "❌ No se encontraron pagos en factura_pagos\n";
    }

    // Verificar estado de la orden
    echo "\n=== VERIFICANDO ESTADO DE LA ORDEN ===\n\n";
    $sql_orden_status = "SELECT status, total FROM ordenes WHERE id = $orden_id";
    $result_orden = $conn->query($sql_orden_status);

    if ($result_orden && $result_orden->num_rows > 0) {
        $orden = $result_orden->fetch_assoc();
        echo "Estado de la orden: " . $orden['status'] . "\n";
        echo "Total de la orden: " . $orden['total'] . "\n";

        // Calcular total de pagos
        $sql_total_pagos = "SELECT SUM(amount) as total_pagos FROM orden_pagos WHERE orden_id = $orden_id";
        $result_total = $conn->query($sql_total_pagos);
        $total_pagos = 0;
        if ($result_total && $result_total->num_rows > 0) {
            $total_pagos = floatval($result_total->fetch_assoc()['total_pagos']);
        }
        echo "Total de pagos: " . $total_pagos . "\n";

        if ($total_pagos >= $orden['total']) {
            echo "✅ Orden completamente pagada\n";
        } else {
            echo "⏳ Orden parcialmente pagada\n";
        }
    }

    // Verificar estado de la factura
    echo "\n=== VERIFICANDO ESTADO DE LA FACTURA ===\n\n";
    $sql_factura = "SELECT registrado_pago FROM facturas WHERE id = $factura_id";
    $result_factura = $conn->query($sql_factura);

    if ($result_factura && $result_factura->num_rows > 0) {
        $factura = $result_factura->fetch_assoc();
        echo "Campo registrado_pago en facturas: " . ($factura['registrado_pago'] ? '✅ TRUE' : '❌ FALSE') . "\n";
    }

} else {
    echo "❌ Error al crear la factura: " . ($response['error'] ?? 'Error desconocido') . "\n";
}

$conn->close();
?>
