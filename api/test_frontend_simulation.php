<?php
// test_frontend_simulation.php - Simular exactamente lo que envía el frontend

header('Content-Type: application/json');

$servername = "localhost";
$username = "root";
$password = "";
$dbname = "chacabanas2025E";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    die(json_encode(['error' => 'Conexión a la base de datos fallida: ' . $conn->connect_error]));
}

echo "=== SIMULACIÓN DE DATOS DEL FRONTEND ===\n\n";

// Simular exactamente los datos que envía el frontend
$frontendData = [
    'fecha_emision' => date('Y-m-d'),
    'fecha_vencimiento' => null,
    'numero_factura' => 'INV-' . time(),
    'ncf' => null,
    'cliente_id' => 1,
    'orden_id' => null,
    'orden_code' => null,
    'nota' => '',
    'terminos' => '',
    'metodo_pago' => 'Efectivo',
    'registrado_pago' => 0,
    'lineas' => [
        [
            'product' => '',
            'description' => '',
            'qty' => 1,
            'precio_unitario' => 0
        ]
    ]
];

echo "Datos simulados del frontend:\n";
echo json_encode($frontendData, JSON_PRETTY_PRINT) . "\n\n";

// Procesar como lo hace la API real
$data = $frontendData;

$fecha_emision = $conn->real_escape_string($data['fecha_emision'] ?? '');
$fecha_vencimiento = $conn->real_escape_string($data['fecha_vencimiento'] ?? '');
$numero_factura = $conn->real_escape_string($data['numero_factura'] ?? '');
$ncf = $conn->real_escape_string($data['ncf'] ?? '');
$cliente_id = intval($data['cliente_id'] ?? 0);
$orden_id = intval($data['orden_id'] ?? 0);
$orden_code = $conn->real_escape_string($data['orden_code'] ?? '');
$nota = $conn->real_escape_string($data['nota'] ?? '');
$terminos = $conn->real_escape_string($data['terminos'] ?? '');
$metodo_pago = $conn->real_escape_string(ucfirst($data['metodo_pago'] ?? 'Efectivo'));
$registrado_pago = intval($data['registrado_pago'] ?? 0);
$lineas = $data['lineas'] ?? [];

echo "Datos procesados:\n";
echo "fecha_emision: '$fecha_emision'\n";
echo "numero_factura: '$numero_factura'\n";
echo "cliente_id: $cliente_id\n";
echo "lineas count: " . count($lineas) . "\n\n";

if (empty($fecha_emision) || empty($numero_factura)) {
    echo "❌ ERROR: Fecha de emisión y número de factura son requeridos\n";
    $conn->close();
    exit;
}

// Verificar que el cliente existe
if ($cliente_id > 0) {
    $check_client = $conn->query("SELECT id FROM clientes WHERE id = $cliente_id");
    if ($check_client->num_rows == 0) {
        echo "❌ ERROR: Cliente no encontrado\n";
        $conn->close();
        exit;
    } else {
        echo "✅ Cliente encontrado\n";
    }
}

// Verificar que las líneas tienen datos válidos
foreach ($lineas as $index => $linea) {
    if (empty($linea['product'])) {
        echo "⚠️  ADVERTENCIA: Línea " . ($index + 1) . ": El producto está vacío\n";
    }
    if (!isset($linea['qty']) || $linea['qty'] < 0) {
        echo "❌ ERROR: Línea " . ($index + 1) . ": La cantidad debe ser mayor o igual a 0\n";
        $conn->close();
        exit;
    }
    if (!isset($linea['precio_unitario']) || $linea['precio_unitario'] < 0) {
        echo "❌ ERROR: Línea " . ($index + 1) . ": El precio unitario debe ser mayor o igual a 0\n";
        $conn->close();
        exit;
    }
}

$total = 0;
foreach ($lineas as $linea) {
    $qty = intval($linea['qty'] ?? 1);
    $precio_unitario = floatval($linea['precio_unitario'] ?? 0);
    $total += $qty * $precio_unitario;
}

echo "Total calculado: $total\n\n";

// Iniciar transacción
$conn->begin_transaction();

try {
    // Insertar factura
    $sql_factura = "INSERT INTO facturas (fecha_emision, fecha_vencimiento, numero_factura, ncf, cliente_id, orden_id, orden_code, nota, terminos, total, metodo_pago, registrado_pago)
                    VALUES ('$fecha_emision', '$fecha_vencimiento', '$numero_factura', '$ncf', $cliente_id, " . ($orden_id > 0 ? $orden_id : "NULL") . ", " . (!empty($orden_code) ? "'$orden_code'" : "NULL") . ", '$nota', '$terminos', $total, '$metodo_pago', $registrado_pago)";

    echo "SQL Factura: $sql_factura\n\n";

    if (!$conn->query($sql_factura)) {
        throw new Exception('Error creando factura: ' . $conn->error);
    }

    $factura_id = $conn->insert_id;
    echo "✅ Factura creada con ID: $factura_id\n";

    // Insertar líneas
    foreach ($lineas as $linea) {
        $product = $conn->real_escape_string($linea['product'] ?? '');
        $description = $conn->real_escape_string($linea['description'] ?? '');
        $qty = intval($linea['qty'] ?? 1);
        $precio_unitario = floatval($linea['precio_unitario'] ?? 0);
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
