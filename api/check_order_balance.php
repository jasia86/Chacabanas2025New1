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

// Obtener la orden OR-00001
$sql_order = "SELECT * FROM ordenes WHERE orderCode = 'OR-00001'";
$result_order = $conn->query($sql_order);

if ($result_order->num_rows > 0) {
    $order = $result_order->fetch_assoc();
    
    // Obtener pagos desde orden_pagos
    $sql_payments = "SELECT * FROM orden_pagos WHERE orden_id = " . $order['id'];
    $result_payments = $conn->query($sql_payments);
    $payments = [];
    $payments_sum = 0;
    
    if ($result_payments->num_rows > 0) {
        while($p = $result_payments->fetch_assoc()) {
            $payments[] = $p;
            $payments_sum += floatval($p['amount']);
        }
    }
    
    $total = floatval($order['total']);
    $pending = $total - $payments_sum;
    
    // También obtener desde get_pagos.php simulado
    $sql_get_pagos = "SELECT p.id, p.orden_id, p.amount, p.paymentMethod, p.paymentDate, p.notes, p.created_at,
                             o.orderCode, o.clientName, c.name as cliente_name
                      FROM orden_pagos p
                      LEFT JOIN ordenes o ON p.orden_id = o.id
                      LEFT JOIN clientes c ON o.clientId = c.id
                      WHERE o.orderCode = 'OR-00001'
                      ORDER BY p.created_at DESC";
    $result_get_pagos = $conn->query($sql_get_pagos);
    $pagos_from_get = [];
    if ($result_get_pagos->num_rows > 0) {
        while($p = $result_get_pagos->fetch_assoc()) {
            $pagos_from_get[] = $p;
        }
    }
    
    echo json_encode([
        'order' => $order,
        'payments_from_orden_pagos' => $payments,
        'payments_from_get_pagos' => $pagos_from_get,
        'payments_sum' => $payments_sum,
        'total' => $total,
        'pending' => $pending
    ]);
} else {
    echo json_encode(['error' => 'Orden no encontrada']);
}

$conn->close();
?>
