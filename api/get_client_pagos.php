<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
header('Access-Control-Allow-Credentials: true');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['error' => 'Método no permitido']);
    exit;
}

$servername = "localhost";
$username = "root";
$password = "";
$dbname = "chacabanas2025E";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode(['error' => 'Conexión a la base de datos fallida']);
    exit;
}

// Obtener el ID del cliente desde los parámetros GET
$clientId = isset($_GET['clientId']) ? $_GET['clientId'] : null;
$clientName = isset($_GET['clientName']) ? $_GET['clientName'] : null;

if (!$clientId && !$clientName) {
    http_response_code(400);
    echo json_encode(['error' => 'Se requiere clientId o clientName']);
    exit;
}

$sql = "SELECT p.id, p.orden_id, p.amount, p.paymentMethod, p.paymentDate, p.notes, p.created_at,
               o.orderCode, o.clientName, c.name as cliente_name
        FROM orden_pagos p
        LEFT JOIN ordenes o ON p.orden_id = o.id
        LEFT JOIN clientes c ON o.clientId = c.id
        WHERE ";

$conditions = [];
$params = [];
$types = "";

if ($clientId) {
    $conditions[] = "c.id = ?";
    $params[] = $clientId;
    $types .= "i";
}

if ($clientName) {
    $conditions[] = "c.name LIKE ?";
    $params[] = "%" . $clientName . "%";
    $types .= "s";
}

$sql .= implode(" OR ", $conditions);
$sql .= " ORDER BY p.created_at DESC";

$stmt = $conn->prepare($sql);

if (!empty($params)) {
    $stmt->bind_param($types, ...$params);
}

$stmt->execute();
$result = $stmt->get_result();

$pagos = [];
if ($result->num_rows > 0) {
    while($row = $result->fetch_assoc()) {
        $pagos[] = $row;
    }
}

echo json_encode($pagos);

$stmt->close();
$conn->close();
?>
