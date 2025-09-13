<?php
// simulate_chart_processing.php - Simular el procesamiento que hace el gráfico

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
    'simulation_timestamp' => date('Y-m-d H:i:s'),
    'current_month' => date('Y-m'),
    'current_day' => date('j')
];

// Simular exactamente lo que hace el gráfico
$sql = "SELECT o.id, o.orderCode, o.total, o.created_at
        FROM ordenes o
        ORDER BY o.created_at DESC";

$result = $conn->query($sql);
$orders = [];

if ($result->num_rows > 0) {
    while($row = $result->fetch_assoc()) {
        $orderId = $row['id'];

        // Obtener pagos (igual que en get_ordenes.php)
        $stmt = $conn->prepare("SELECT id, amount, paymentMethod, paymentDate, notes FROM orden_pagos WHERE orden_id = ? ORDER BY paymentDate");
        $stmt->bind_param("i", $orderId);
        $stmt->execute();
        $result_pagos = $stmt->get_result();

        $pagos = [];
        if ($result_pagos->num_rows > 0) {
            while($pago = $result_pagos->fetch_assoc()) {
                $pagos[] = $pago;
            }
        }
        $stmt->close();

        $row['payments'] = $pagos;
        $orders[] = $row;
    }
}

$info['total_orders_from_api'] = count($orders);

// Simular el procesamiento del gráfico
$paymentsByDay = array_fill(0, 31, 0); // Array de 31 días
$totalPayments = 0;
$processedPayments = 0;
$validPayments = 0;
$invalidPayments = 0;

$debug_log = [];

foreach ($orders as $order) {
    $payments = is_array($order['payments']) ? $order['payments'] : [];

    // Si no hay pagos pero hay initialPayment, agregarlo (aunque no existe en la BD)
    if (count($payments) == 0 && isset($order['initialPayment'])) {
        $payments[] = [
            'date' => $order['created_at'] ?? $order['date'] ?? date('Y-m-d H:i:s'),
            'amount' => $order['initialPayment'],
            'status' => 'paid'
        ];
        $debug_log[] = "Agregado initialPayment para orden {$order['id']}";
    }

    foreach ($payments as $payment) {
        $processedPayments++;

        // Buscar el monto (igual que en el gráfico)
        $amount = (float)($payment['amount'] ?? $payment['amountPaid'] ?? $payment['paidAmount'] ?? $payment['monto'] ?? 0);

        // Buscar la fecha (igual que en el gráfico corregido)
        $dateStr = $payment['date'] ?? $payment['createdAt'] ?? $payment['fecha'] ?? $payment['paymentDate'] ?? '';

        $debug_log[] = "Procesando pago ID {$payment['id']}: amount={$amount}, dateStr='{$dateStr}'";

        if ($amount > 0 && !empty($dateStr)) {
            try {
                $date = new DateTime($dateStr);
                $dayOfMonth = (int)$date->format('j') - 1; // 0-based

                if ($dayOfMonth >= 0 && $dayOfMonth < 31) {
                    $paymentsByDay[$dayOfMonth] += $amount;
                    $totalPayments += $amount;
                    $validPayments++;
                    $debug_log[] = "✅ Pago válido: +${$amount} al día " . ($dayOfMonth + 1) . " (fecha: {$dateStr})";
                } else {
                    $invalidPayments++;
                    $debug_log[] = "❌ Día inválido: {$dayOfMonth} para fecha {$dateStr}";
                }
            } catch (Exception $e) {
                $invalidPayments++;
                $debug_log[] = "❌ Error parseando fecha '{$dateStr}': " . $e->getMessage();
            }
        } else {
            $invalidPayments++;
            $debug_log[] = "❌ Pago inválido: amount={$amount}, dateStr='{$dateStr}'";
        }
    }
}

// Crear resultado final (igual que el gráfico)
$realData = [
    'labels' => array_map(function($i) { return (string)($i + 1); }, range(0, 30)),
    'series' => [[
        'name' => 'Pagos Reales',
        'type' => 'bar',
        'data' => array_map(function($v) { return round($v * 100) / 100; }, $paymentsByDay)
    ]],
    'totals' => ['total' => round($totalPayments * 100) / 100]
];

$info['simulation_results'] = [
    'processed_payments' => $processedPayments,
    'valid_payments' => $validPayments,
    'invalid_payments' => $invalidPayments,
    'total_amount' => $totalPayments,
    'days_with_data' => count(array_filter($paymentsByDay, function($v) { return $v > 0; })),
    'chart_data' => $realData
];

$info['debug_log'] = array_slice($debug_log, -20); // Últimos 20 logs
$info['sample_orders'] = array_slice($orders, 0, 3); // Primeras 3 órdenes

echo json_encode($info, JSON_PRETTY_PRINT);

$conn->close();
?>
