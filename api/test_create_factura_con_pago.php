<?php
// test_create_factura_con_pago.php - Prueba de creación de factura con pago registrado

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

// Datos de prueba para crear una factura con pago
$testData = [
    'fecha_emision' => date('Y-m-d'),
    'numero_factura' => 'TEST-PAGO-' . time(),
    'cliente_id' => 1, // Asegúrate de que este cliente existe
    'orden_id' => null, // Sin orden asociada para esta prueba
    'nota' => 'Factura de prueba con pago registrado',
    'terminos' => 'Pago inmediato',
    'metodo_pago' => 'Efectivo',
    'registrado_pago' => 1,
    'lineas' => [
        [
            'product' => 'Producto de prueba',
            'description' => 'Descripción del producto',
            'qty' => 1,
            'precio_unitario' => 500.00,
            'subtotal' => 500.00
        ]
    ],
    'pago_registrado' => [
        'monto' => 500.00,
        'metodo' => 'efectivo',
        'nota' => 'Pago de prueba',
        'fecha' => date('Y-m-d')
    ]
];

echo "=== PRUEBA DE CREACIÓN DE FACTURA CON PAGO ===\n\n";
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

    // Verificar que se guardó el pago
    echo "=== VERIFICANDO PAGOS REGISTRADOS ===\n\n";

    // Verificar en factura_pagos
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

    // Verificar que el campo registrado_pago se actualizó
    $sql_factura = "SELECT registrado_pago FROM facturas WHERE id = $factura_id";
    $result_factura = $conn->query($sql_factura);

    if ($result_factura && $result_factura->num_rows > 0) {
        $factura = $result_factura->fetch_assoc();
        echo "\nCampo registrado_pago en facturas: " . ($factura['registrado_pago'] ? '✅ TRUE' : '❌ FALSE') . "\n";
    }

} else {
    echo "❌ Error al crear la factura: " . ($response['error'] ?? 'Error desconocido') . "\n";
}

$conn->close();
?>
