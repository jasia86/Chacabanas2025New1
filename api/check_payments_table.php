<?php
// check_payments_table.php - Verificar tabla de pagos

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

// Verificar si existe la tabla orden_pagos
$result = $conn->query("SHOW TABLES LIKE 'orden_pagos'");
$table_exists = $result->num_rows > 0;

$info = [
    'table_exists' => $table_exists,
    'database' => $dbname
];

if ($table_exists) {
    // Verificar estructura de la tabla
    $result = $conn->query("DESCRIBE orden_pagos");
    $columns = [];
    while($row = $result->fetch_assoc()) {
        $columns[] = $row;
    }
    $info['columns'] = $columns;

    // Contar registros
    $result = $conn->query("SELECT COUNT(*) as total FROM orden_pagos");
    $row = $result->fetch_assoc();
    $info['total_payments'] = $row['total'];

    // Mostrar algunos registros de ejemplo
    $result = $conn->query("SELECT * FROM orden_pagos LIMIT 5");
    $sample_payments = [];
    while($row = $result->fetch_assoc()) {
        $sample_payments[] = $row;
    }
    $info['sample_payments'] = $sample_payments;

    // Verificar tabla ordenes también
    $result = $conn->query("SELECT COUNT(*) as total FROM ordenes");
    $row = $result->fetch_assoc();
    $info['total_orders'] = $row['total'];
} else {
    // Buscar tablas similares
    $result = $conn->query("SHOW TABLES LIKE '%pago%'");
    $similar_tables = [];
    while($row = $result->fetch_assoc()) {
        $similar_tables[] = $row;
    }
    $info['similar_tables'] = $similar_tables;

    $result = $conn->query("SHOW TABLES LIKE '%orden%'");
    $order_tables = [];
    while($row = $result->fetch_assoc()) {
        $order_tables[] = $row;
    }
    $info['order_tables'] = $order_tables;
}

echo json_encode($info, JSON_PRETTY_PRINT);

$conn->close();
?>
