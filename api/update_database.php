<?php
header('Content-Type: application/json');

$servername = "localhost";
$username = "root";
$password = "";
$dbname = "chacabanas2025E";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    die(json_encode(['error' => 'Conexión fallida: ' . $conn->connect_error]));
}

// Actualizar clientName en ordenes si es inválido
$sql_update_order = "UPDATE ordenes SET clientName = 'Jonathan' WHERE orderCode = 'OR-00001' AND (clientName REGEXP '^[0-9]+$' OR clientName LIKE '#%')";
if ($conn->query($sql_update_order)) {
    $updated_order = $conn->affected_rows;
} else {
    $updated_order = 'Error: ' . $conn->error;
}

// Actualizar clientName en facturas si es inválido
$sql_update_factura = "UPDATE facturas SET cliente_id = 1 WHERE numero_factura = 'INV-00001' AND cliente_id != 1";
if ($conn->query($sql_update_factura)) {
    $updated_factura = $conn->affected_rows;
} else {
    $updated_factura = 'Error: ' . $conn->error;
}

// Verificar totales
$sql_order_total = "SELECT total FROM ordenes WHERE orderCode = 'OR-00001'";
$result = $conn->query($sql_order_total);
$order_total = 0;
if ($result && $result->num_rows > 0) {
    $row = $result->fetch_assoc();
    $order_total = floatval($row['total']);
}

// Actualizar registrado_pago en factura si hay pagos
$sql_update_factura_pago = "UPDATE facturas SET registrado_pago = 1 WHERE numero_factura = 'INV-00001' AND registrado_pago = 0 AND EXISTS (SELECT 1 FROM orden_pagos WHERE orden_id = (SELECT id FROM ordenes WHERE orderCode = 'OR-00001'))";
if ($conn->query($sql_update_factura_pago)) {
    $updated_factura_pago = $conn->affected_rows;
} else {
    $updated_factura_pago = 'Error: ' . $conn->error;
}

echo json_encode([
    'updated_order' => $updated_order,
    'updated_factura' => $updated_factura,
    'updated_factura_total' => $updated_factura_total,
    'updated_factura_pago' => $updated_factura_pago,
    'order_total' => $order_total
]);

$conn->close();
?>
