<?php
// test_create_factura.php - Script de prueba para crear una factura

header('Content-Type: application/json');

$servername = "localhost";
$username = "root";
$password = "";
$dbname = "chacabanas2025E";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    die(json_encode(['error' => 'Conexión a la base de datos fallida: ' . $conn->connect_error]));
}

echo "=== PRUEBA DE CREACIÓN DE FACTURA ===\n\n";

// Datos de prueba
$testData = [
    'fecha_emision' => date('Y-m-d'),
    'numero_factura' => 'TEST-' . time(),
    'cliente_id' => 1,
    'nota' => 'Factura de prueba',
    'terminos' => 'Pago en 30 días',
    'metodo_pago' => 'Efectivo',
    'registrado_pago' => 0,
    'lineas' => [
        [
            'product' => 'Producto de Prueba',
            'description' => 'Descripción de prueba',
            'qty' => 1,
            'precio_unitario' => 100.00
        ]
    ]
];

echo "Datos a enviar:\n";
echo json_encode($testData, JSON_PRETTY_PRINT) . "\n\n";

// Verificar que el cliente existe
$cliente_id = $testData['cliente_id'];
$check_client = $conn->query("SELECT id, name FROM clientes WHERE id = $cliente_id");
if ($check_client->num_rows == 0) {
    echo "ERROR: Cliente con ID $cliente_id no existe\n";
    echo "Clientes disponibles:\n";
    $clientes = $conn->query("SELECT id, name FROM clientes LIMIT 5");
    while($row = $clientes->fetch_assoc()) {
        echo "ID: {$row['id']} - Nombre: {$row['name']}\n";
    }
    $conn->close();
    exit;
} else {
    $cliente = $check_client->fetch_assoc();
    echo "Cliente encontrado: {$cliente['name']}\n\n";
}

// Iniciar transacción
$conn->begin_transaction();

try {
    // Insertar factura
    $fecha_emision = $conn->real_escape_string($testData['fecha_emision']);
    $numero_factura = $conn->real_escape_string($testData['numero_factura']);
    $nota = $conn->real_escape_string($testData['nota']);
    $terminos = $conn->real_escape_string($testData['terminos']);
    $metodo_pago = $conn->real_escape_string($testData['metodo_pago']);
    $registrado_pago = intval($testData['registrado_pago']);

    $total = 0;
    foreach ($testData['lineas'] as $linea) {
        $qty = intval($linea['qty']);
        $precio_unitario = floatval($linea['precio_unitario']);
        $total += $qty * $precio_unitario;
    }

    $sql_factura = "INSERT INTO facturas (fecha_emision, numero_factura, cliente_id, nota, terminos, total, metodo_pago, registrado_pago)
                    VALUES ('$fecha_emision', '$numero_factura', $cliente_id, '$nota', '$terminos', $total, '$metodo_pago', $registrado_pago)";

    echo "SQL Factura: $sql_factura\n\n";

    if (!$conn->query($sql_factura)) {
        throw new Exception('Error creando factura: ' . $conn->error);
    }

    $factura_id = $conn->insert_id;
    echo "Factura creada con ID: $factura_id\n";

    // Insertar líneas
    foreach ($testData['lineas'] as $linea) {
        $product = $conn->real_escape_string($linea['product']);
        $description = $conn->real_escape_string($linea['description']);
        $qty = intval($linea['qty']);
        $precio_unitario = floatval($linea['precio_unitario']);
        $subtotal = $qty * $precio_unitario;

        $sql_linea = "INSERT INTO factura_lineas (factura_id, product, description, qty, precio_unitario, subtotal)
                      VALUES ($factura_id, '$product', '$description', $qty, $precio_unitario, $subtotal)";

        echo "SQL Línea: $sql_linea\n";

        if (!$conn->query($sql_linea)) {
            throw new Exception('Error creando línea: ' . $conn->error);
        }
    }

    $conn->commit();
    echo "\n✅ FACTURA CREADA EXITOSAMENTE\n";
    echo "ID: $factura_id\n";
    echo "Número: $numero_factura\n";
    echo "Total: $total\n";

} catch (Exception $e) {
    $conn->rollback();
    echo "\n❌ ERROR: " . $e->getMessage() . "\n";
}

$conn->close();
?>
