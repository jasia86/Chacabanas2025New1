<?php
$servername = "localhost";
$username = "root";
$password = "";
$dbname = "chacabanas2025E";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    die('Connection failed: ' . $conn->connect_error);
}

// Limpiar datos de prueba anteriores
$conn->query("DELETE FROM factura_pagos WHERE factura_id IN (SELECT id FROM facturas WHERE numero_factura LIKE 'TEST-%')");
$conn->query("DELETE FROM facturas WHERE numero_factura LIKE 'TEST-%'");

echo "=== CREANDO FACTURA DE PRUEBA SIN ORDEN ===\n";

// Crear factura de prueba sin orden
$conn->query("INSERT INTO facturas (fecha_emision, numero_factura, cliente_id, total, metodo_pago, orden_id)
              VALUES ('2025-09-09', 'TEST-001', 1, 1000.00, 'efectivo', NULL)");
$factura_id = $conn->insert_id;

echo "Factura creada con ID: $factura_id\n";

// Agregar pago a factura_pagos
$conn->query("INSERT INTO factura_pagos (factura_id, amount, method, paymentDate)
              VALUES ($factura_id, 1000.00, 'efectivo', '2025-09-09')");

echo "Pago agregado a factura_pagos\n";

// Verificar datos
$result = $conn->query("SELECT f.*, fp.amount as pago_amount FROM facturas f
                       LEFT JOIN factura_pagos fp ON f.id = fp.factura_id
                       WHERE f.id = $factura_id");

if ($result->num_rows > 0) {
    $row = $result->fetch_assoc();
    echo "\nFactura TEST-001:\n";
    echo "- ID: " . $row['id'] . "\n";
    echo "- Orden ID: " . ($row['orden_id'] ?? 'NULL') . "\n";
    echo "- Total: " . $row['total'] . "\n";
    echo "- Pago: " . ($row['pago_amount'] ?? '0') . "\n";
}

echo "\n=== PRUEBA CON ORDEN ===\n";

// Crear orden de prueba
$conn->query("INSERT INTO ordenes (cliente_id, total, status) VALUES (1, 2000.00, 'Pendiente')");
$orden_id = $conn->insert_id;

echo "Orden creada con ID: $orden_id\n";

// Crear factura con orden
$conn->query("INSERT INTO facturas (fecha_emision, numero_factura, cliente_id, orden_id, total, metodo_pago)
              VALUES ('2025-09-09', 'TEST-002', 1, $orden_id, 2000.00, 'efectivo')");
$factura_id2 = $conn->insert_id;

echo "Factura con orden creada con ID: $factura_id2\n";

// Agregar pago a orden_pagos
$conn->query("INSERT INTO orden_pagos (orden_id, amount, paymentMethod, paymentDate)
              VALUES ($orden_id, 2000.00, 'efectivo', '2025-09-09')");

echo "Pago agregado a orden_pagos\n";

// Verificar datos
$result2 = $conn->query("SELECT f.*, op.amount as pago_amount FROM facturas f
                        LEFT JOIN orden_pagos op ON f.orden_id = op.orden_id
                        WHERE f.id = $factura_id2");

if ($result2->num_rows > 0) {
    $row2 = $result2->fetch_assoc();
    echo "\nFactura TEST-002:\n";
    echo "- ID: " . $row2['id'] . "\n";
    echo "- Orden ID: " . $row2['orden_id'] . "\n";
    echo "- Total: " . $row2['total'] . "\n";
    echo "- Pago: " . ($row2['pago_amount'] ?? '0') . "\n";
}

$conn->close();
?>
