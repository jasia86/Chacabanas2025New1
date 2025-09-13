<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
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

if (!$data || !isset($data['id'])) {
    echo json_encode(['success' => false, 'error' => 'ID de pago requerido']);
    exit;
}

$id = intval($data['id']);

try {
    $conn->begin_transaction();

    // Verificar que el pago existe
    $sql_check = "SELECT id FROM orden_pagos WHERE id = $id";
    $result = $conn->query($sql_check);
    if ($result->num_rows == 0) {
        throw new Exception('Pago no encontrado');
    }

    // Eliminar el pago
    $sql = "DELETE FROM orden_pagos WHERE id = $id";

    if (!$conn->query($sql)) {
        throw new Exception('Error al eliminar el pago: ' . $conn->error);
    }

    $conn->commit();
    echo json_encode(['success' => true, 'message' => 'Pago eliminado correctamente']);

} catch (Exception $e) {
    $conn->rollback();
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}

$conn->close();
?>
