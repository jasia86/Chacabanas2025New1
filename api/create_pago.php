<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5183');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
header('Access-Control-Allow-Credentials: true');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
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

$data = json_decode(file_get_contents('php://input'), true);

if (!$data || !isset($data['orden_id'])) {
    echo json_encode(['success' => false, 'error' => 'Datos inválidos']);
    exit;
}

$orden_id = intval($data['orden_id']);
$amount = floatval($data['amount'] ?? 0);
$paymentMethod = $conn->real_escape_string($data['method'] ?? $data['paymentMethod'] ?? 'efectivo');
$paymentDate = $conn->real_escape_string($data['paymentDate'] ?? date('Y-m-d'));
$notes = $conn->real_escape_string($data['note'] ?? $data['notes'] ?? '');

if ($amount <= 0) {
    echo json_encode(['success' => false, 'error' => 'Monto debe ser mayor a 0']);
    exit;
}

try {
    $conn->begin_transaction();

    // Verificar que la orden existe
    $sql_check = "SELECT id FROM ordenes WHERE id = $orden_id";
    $result = $conn->query($sql_check);
    if ($result->num_rows == 0) {
        throw new Exception('Orden no encontrada');
    }

    // Insertar el pago
    $sql = "INSERT INTO orden_pagos (orden_id, amount, paymentMethod, paymentDate, notes)
            VALUES ($orden_id, $amount, '$paymentMethod', '$paymentDate', '$notes')";

    if (!$conn->query($sql)) {
        throw new Exception('Error al guardar el pago: ' . $conn->error);
    }

    $conn->commit();
    echo json_encode(['success' => true, 'message' => 'Pago registrado correctamente', 'id' => $conn->insert_id]);

} catch (Exception $e) {
    $conn->rollback();
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}

$conn->close();
?>
