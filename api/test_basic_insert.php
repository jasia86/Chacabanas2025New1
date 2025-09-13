<?php
// test_basic_insert.php - Prueba básica de inserción en la base de datos

echo "<h1>Prueba Básica de Inserción</h1>";
echo "<p><a href='diagnose_database.php'>← Volver al diagnóstico</a></p>";

$servername = "localhost";
$username = "root";
$password = "";
$dbname = "chacabanas2025E";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    echo "<p style='color: red;'>❌ Error de conexión: " . $conn->connect_error . "</p>";
    exit;
}

echo "<p style='color: green;'>✅ Conexión exitosa</p>";

// Probar inserción básica en facturas
echo "<h2>Prueba 1: Inserción básica en facturas</h2>";

$testData = [
    'fecha_emision' => date('Y-m-d'),
    'numero_factura' => 'TEST-BASIC-' . time(),
    'cliente_id' => 1,
    'total' => 100.00,
    'metodo_pago' => 'Efectivo'
];

try {
    $sql = "INSERT INTO facturas (fecha_emision, numero_factura, cliente_id, total, metodo_pago, registrado_pago)
            VALUES (?, ?, ?, ?, ?, 0)";

    $stmt = $conn->prepare($sql);
    if (!$stmt) {
        throw new Exception('Error preparando consulta: ' . $conn->error);
    }

    $stmt->bind_param("ssids",
        $testData['fecha_emision'],
        $testData['numero_factura'],
        $testData['cliente_id'],
        $testData['total'],
        $testData['metodo_pago']
    );

    if ($stmt->execute()) {
        $factura_id = $conn->insert_id;
        echo "<p style='color: green;'>✅ Factura básica creada con ID: $factura_id</p>";
        $stmt->close();
    } else {
        throw new Exception('Error ejecutando consulta: ' . $stmt->error);
    }
} catch (Exception $e) {
    echo "<p style='color: red;'>❌ Error en inserción básica: " . $e->getMessage() . "</p>";
}

// Probar inserción en factura_lineas
echo "<h2>Prueba 2: Inserción en factura_lineas</h2>";

try {
    $sql = "INSERT INTO factura_lineas (factura_id, product, qty, precio_unitario, subtotal)
            VALUES (?, ?, ?, ?, ?)";

    $stmt = $conn->prepare($sql);
    if (!$stmt) {
        throw new Exception('Error preparando consulta: ' . $conn->error);
    }

    $factura_id = $conn->insert_id; // Usar el ID de la factura que acabamos de crear
    $product = 'Producto de Prueba';
    $qty = 1;
    $precio_unitario = 100.00;
    $subtotal = 100.00;

    $stmt->bind_param("isidd", $factura_id, $product, $qty, $precio_unitario, $subtotal);

    if ($stmt->execute()) {
        echo "<p style='color: green;'>✅ Línea de factura creada</p>";
    } else {
        throw new Exception('Error ejecutando consulta: ' . $stmt->error);
    }

    $stmt->close();
} catch (Exception $e) {
    echo "<p style='color: red;'>❌ Error en inserción de línea: " . $e->getMessage() . "</p>";
}

$conn->close();

echo "<h2>Resultado</h2>";
echo "<p>Si ambas pruebas pasaron, el problema está en la lógica de la API principal.</p>";
echo "<p>Si alguna falló, hay un problema con la estructura de la base de datos.</p>";
echo "<p><a href='test_invoice_form.html'>Ir al formulario completo de prueba</a></p>";
?>
