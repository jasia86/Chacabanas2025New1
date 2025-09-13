<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

// Configuración de la base de datos
$servername = "localhost";
$username = "root";
$password = "";
$dbname = "chacabanas2025E";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    echo json_encode([
        'success' => false,
        'message' => 'Error de conexión: ' . $conn->connect_error
    ]);
    exit;
}

// Datos de prueba para crear una factura
$testData = [
    'cliente_id' => 1,
    'orden_id' => 1,
    'orden_code' => 'ORD-TEST-001',
    'fecha_emision' => date('Y-m-d'),
    'fecha_vencimiento' => date('Y-m-d', strtotime('+30 days')),
    'numero_factura' => 'TEST-' . time(),
    'total' => 1180.00,
    'ncf' => 'B0100000001',
    'nota' => 'Factura de prueba automática',
    'terminos' => 'Pago en 30 días',
    'metodo_pago' => 'Transferencia',
    'registrado_pago' => 0,
    'lineas' => [
        [
            'product' => 'Producto de prueba',
            'description' => 'Descripción de prueba',
            'qty' => 2,
            'precio_unitario' => 500.00
        ]
    ]
];

try {
    // Iniciar transacción
    $conn->begin_transaction();

    // Insertar factura principal
    $stmt = $conn->prepare("INSERT INTO facturas (
        cliente_id, orden_id, orden_code, fecha_emision, fecha_vencimiento,
        numero_factura, total, ncf, nota, terminos, metodo_pago, registrado_pago
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");

    if (!$stmt) {
        throw new Exception('Error preparando consulta de factura: ' . $conn->error);
    }

    $stmt->bind_param("iisssssdsssi",
        $testData['cliente_id'],
        $testData['orden_id'],
        $testData['orden_code'],
        $testData['fecha_emision'],
        $testData['fecha_vencimiento'],
        $testData['numero_factura'],
        $testData['total'],
        $testData['ncf'],
        $testData['nota'],
        $testData['terminos'],
        $testData['metodo_pago'],
        $testData['registrado_pago']
    );

    if (!$stmt->execute()) {
        throw new Exception('Error ejecutando consulta de factura: ' . $stmt->error);
    }

    $facturaId = $conn->insert_id;
    $stmt->close();

    // Insertar líneas de factura
    foreach ($testData['lineas'] as $linea) {
        $stmt = $conn->prepare("INSERT INTO factura_lineas (
            factura_id, product, description, qty, precio_unitario, subtotal
        ) VALUES (?, ?, ?, ?, ?, ?)");

        if (!$stmt) {
            throw new Exception('Error preparando consulta de línea: ' . $conn->error);
        }

        $subtotal = $linea['qty'] * $linea['precio_unitario'];

        $stmt->bind_param("issidd",
            $facturaId,
            $linea['product'],
            $linea['description'],
            $linea['qty'],
            $linea['precio_unitario'],
            $subtotal
        );

        if (!$stmt->execute()) {
            throw new Exception('Error ejecutando consulta de línea: ' . $stmt->error);
        }

        $stmt->close();
    }

    // Confirmar transacción
    $conn->commit();

    echo json_encode([
        'success' => true,
        'message' => 'Factura creada exitosamente',
        'factura_id' => $facturaId,
        'data' => $testData
    ]);

} catch (Exception $e) {
    // Revertir transacción en caso de error
    $conn->rollback();

    echo json_encode([
        'success' => false,
        'message' => 'Error al crear factura: ' . $e->getMessage()
    ]);
}

$conn->close();
?>
