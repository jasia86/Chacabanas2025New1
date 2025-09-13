<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'error' => 'Método no permitido']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);

if (!$input || !isset($input['id'])) {
    echo json_encode(['success' => false, 'error' => 'ID de pago requerido']);
    exit;
}

$id = $input['id'];
$amount = isset($input['amount']) ? floatval($input['amount']) : null;
$method = isset($input['method']) ? $input['method'] : null;
$note = isset($input['note']) ? $input['note'] : null;

if ($amount === null || $amount < 0) {
    echo json_encode(['success' => false, 'error' => 'Monto inválido']);
    exit;
}

if (!$method) {
    echo json_encode(['success' => false, 'error' => 'Método de pago requerido']);
    exit;
}

try {
    $pdo = new PDO('mysql:host=localhost;dbname=chacabana', 'root', '');
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    // Verificar que el pago existe
    $stmt = $pdo->prepare("SELECT id FROM orden_pagos WHERE id = ?");
    $stmt->execute([$id]);
    if (!$stmt->fetch()) {
        echo json_encode(['success' => false, 'error' => 'Pago no encontrado']);
        exit;
    }

    // Actualizar el pago
    $stmt = $pdo->prepare("UPDATE orden_pagos SET amount = ?, method = ?, note = ? WHERE id = ?");
    $stmt->execute([$amount, $method, $note, $id]);

    echo json_encode(['success' => true, 'message' => 'Pago actualizado correctamente']);

} catch (Exception $e) {
    echo json_encode(['success' => false, 'error' => 'Error en la base de datos: ' . $e->getMessage()]);
}
?>
