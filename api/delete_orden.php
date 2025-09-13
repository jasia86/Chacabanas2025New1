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
    echo json_encode(['success' => false, 'error' => 'Método no permitido']);
    exit;
}

$servername = "localhost";
$username = "root";
$password = "";
$dbname = "chacabanas2025E";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    echo json_encode(['success' => false, 'error' => 'Error de conexión: ' . $conn->connect_error]);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);

if (!$data || !isset($data['id'])) {
    echo json_encode(['success' => false, 'error' => 'ID de orden requerido']);
    exit;
}

$id = $data['id'];

try {
    $conn->begin_transaction();
    
    // Obtener productos de la orden para devolver al inventario
    $sql = "SELECT productType, qty FROM orden_productos WHERE orden_id = ?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("i", $id);
    $stmt->execute();
    $result = $stmt->get_result();
    $products = $result->fetch_all(MYSQLI_ASSOC);
    
    // Devolver productos al inventario
    foreach ($products as $product) {
        $productType = $conn->real_escape_string($product['productType']);
        $qty = intval($product['qty']);
        if (!empty($productType) && $qty > 0) {
            $update_stock_sql = "UPDATE inventario SET stock = stock + $qty WHERE name = '$productType'";
            if (!$conn->query($update_stock_sql)) {
                throw new Exception('Error actualizando inventario: ' . $conn->error);
            }
        }
    }
    
    // Eliminar pagos relacionados
    $sql = "DELETE FROM orden_pagos WHERE orden_id = ?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("i", $id);
    $stmt->execute();
    
    // Eliminar productos relacionados
    $sql = "DELETE FROM orden_productos WHERE orden_id = ?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("i", $id);
    $stmt->execute();
    
    // Eliminar la orden principal
    $sql = "DELETE FROM ordenes WHERE id = ?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("i", $id);
    $stmt->execute();
    
    if ($stmt->affected_rows > 0) {
        $conn->commit();
        echo json_encode(['success' => true, 'message' => 'Orden eliminada correctamente']);
    } else {
        throw new Exception('Orden no encontrada');
    }
    
} catch (Exception $e) {
    $conn->rollback();
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}

$conn->close();
?>
