<?php
// check_payments_data.php - Verificar datos específicos en orden_pagos

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

$servername = "localhost";
$username = "root";
$password = "";
$dbname = "chacabanas2025E";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    echo json_encode(['error' => 'Conexión fallida: ' . $conn->connect_error]);
    exit;
}

$info = [
    'database' => $dbname,
    'timestamp' => date('Y-m-d H:i:s')
];

// Verificar datos en orden_pagos
$result = $conn->query("SELECT COUNT(*) as total FROM orden_pagos");
$row = $result->fetch_assoc();
$info['total_payments'] = $row['total'];

if ($row['total'] > 0) {
    // Obtener algunos pagos de ejemplo
    $result = $conn->query("SELECT * FROM orden_pagos ORDER BY paymentDate DESC LIMIT 10");
    $sample_payments = [];
    while($row = $result->fetch_assoc()) {
        $sample_payments[] = $row;
    }
    $info['sample_payments'] = $sample_payments;

    // Verificar distribución por fechas
    $result = $conn->query("SELECT DATE(paymentDate) as fecha, COUNT(*) as cantidad, SUM(amount) as total FROM orden_pagos WHERE paymentDate IS NOT NULL GROUP BY DATE(paymentDate) ORDER BY fecha DESC LIMIT 10");
    $payments_by_date = [];
    while($row = $result->fetch_assoc()) {
        $payments_by_date[] = $row;
    }
    $info['payments_by_date'] = $payments_by_date;

    // Verificar pagos del mes actual
    $current_month = date('Y-m');
    $result = $conn->query("SELECT COUNT(*) as pagos_mes, SUM(amount) as total_mes FROM orden_pagos WHERE DATE_FORMAT(paymentDate, '%Y-%m') = '$current_month'");
    $row = $result->fetch_assoc();
    $info['current_month'] = [
        'month' => $current_month,
        'payments_count' => $row['pagos_mes'],
        'total_amount' => $row['total_mes']
    ];

    // Verificar pagos por día del mes actual
    $result = $conn->query("SELECT DAY(paymentDate) as dia, COUNT(*) as cantidad, SUM(amount) as total FROM orden_pagos WHERE DATE_FORMAT(paymentDate, '%Y-%m') = '$current_month' GROUP BY DAY(paymentDate) ORDER BY dia");
    $payments_by_day = [];
    while($row = $result->fetch_assoc()) {
        $payments_by_day[] = $row;
    }
    $info['payments_by_day_current_month'] = $payments_by_day;
}

// Verificar también las órdenes
$result = $conn->query("SELECT COUNT(*) as total FROM ordenes");
$row = $result->fetch_assoc();
$info['total_orders'] = $row['total'];

if ($row['total'] > 0) {
    // Verificar órdenes con pagos
    $result = $conn->query("SELECT o.id, o.orderCode, COUNT(p.id) as num_payments, SUM(p.amount) as total_payments FROM ordenes o LEFT JOIN orden_pagos p ON o.id = p.orden_id GROUP BY o.id, o.orderCode ORDER BY o.created_at DESC LIMIT 10");
    $orders_with_payments = [];
    while($row = $result->fetch_assoc()) {
        $orders_with_payments[] = $row;
    }
    $info['orders_with_payments'] = $orders_with_payments;
}

echo json_encode($info, JSON_PRETTY_PRINT);

$conn->close();
?>
