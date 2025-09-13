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

// Verificar conteos en tablas principales
$tables = ['ordenes', 'facturas', 'orden_pagos', 'clientes', 'inventario', 'orden_productos', 'factura_lineas'];
$counts = [];

foreach ($tables as $table) {
    $result = $conn->query("SELECT COUNT(*) as count FROM $table");
    if ($result) {
        $row = $result->fetch_assoc();
        $counts[$table] = intval($row['count']);
    } else {
        $counts[$table] = 'Error';
    }
}

// Detalles de la orden OR-00001
$sql_order = "SELECT o.*, c.name as cliente_name FROM ordenes o LEFT JOIN clientes c ON o.clientId = c.id WHERE o.orderCode = 'OR-00001'";
$result_order = $conn->query($sql_order);
$order_details = null;
if ($result_order && $result_order->num_rows > 0) {
    $order_details = $result_order->fetch_assoc();
}

// Detalles de pagos para OR-00001
$pagos_details = [];
if ($order_details) {
    $sql_pagos = "SELECT * FROM orden_pagos WHERE orden_id = " . $order_details['id'];
    $result_pagos = $conn->query($sql_pagos);
    if ($result_pagos) {
        while ($p = $result_pagos->fetch_assoc()) {
            $pagos_details[] = $p;
        }
    }
}

// Detalles de la factura
$sql_factura = "SELECT f.*, c.name as cliente_name FROM facturas f LEFT JOIN clientes c ON f.cliente_id = c.id WHERE f.numero_factura = 'INV-00001'";
$result_factura = $conn->query($sql_factura);
$factura_details = null;
if ($result_factura && $result_factura->num_rows > 0) {
    $factura_details = $result_factura->fetch_assoc();
}

echo json_encode([
    'table_counts' => $counts,
    'order_details' => $order_details,
    'pagos_details' => $pagos_details,
    'factura_details' => $factura_details
]);

$conn->close();
?>
