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
    echo json_encode(['success' => false, 'error' => 'Datos inválidos']);
    exit;
}

$id = intval($data['id']);
$orderCode = $data['orderCode'] ?? '';
$clientId = intval($data['clientId'] ?? 0);
$clientName = $data['clientName'] ?? '';
$email = $data['email'] ?? '';
$clientRnc = $data['clientRnc'] ?? '';
$phone = $data['phone'] ?? '';
$notes = $data['notes'] ?? '';
$deliveryDate = $data['deliveryDate'] ?? null;
$total = floatval($data['total'] ?? 0);
$status = $data['status'] ?? 'Pendiente';

try {
    $conn->begin_transaction();

    // Verificar que la orden existe
    $check_sql = "SELECT id FROM ordenes WHERE id = ?";
    $check_stmt = $conn->prepare($check_sql);
    $check_stmt->bind_param("i", $id);
    $check_stmt->execute();
    $result = $check_stmt->get_result();
    
    if ($result->num_rows === 0) {
        throw new Exception('Orden no encontrada');
    }

    // Actualizar orden principal
    $sql = "UPDATE ordenes SET 
            orderCode = ?, clientId = ?, clientName = ?, email = ?, 
            clientRnc = ?, phone = ?, notes = ?, deliveryDate = ?, 
            total = ?, status = ? 
            WHERE id = ?";
    
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("sissssssdsi", 
        $orderCode, $clientId, $clientName, $email, 
        $clientRnc, $phone, $notes, $deliveryDate, 
        $total, $status, $id
    );
    
    if (!$stmt->execute()) {
        throw new Exception('Error al actualizar orden: ' . $stmt->error);
    }
    
    // Obtener productos existentes para devolver al inventario
    $sql = "SELECT productType, qty FROM orden_productos WHERE orden_id = ?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("i", $id);
    $stmt->execute();
    $result = $stmt->get_result();
    $old_products = $result->fetch_all(MYSQLI_ASSOC);
    
    // Devolver productos antiguos al inventario
    foreach ($old_products as $product) {
        $productType = $conn->real_escape_string($product['productType']);
        $qty = intval($product['qty']);
        if (!empty($productType) && $qty > 0) {
            $update_stock_sql = "UPDATE inventario SET stock = stock + $qty WHERE name = '$productType'";
            if (!$conn->query($update_stock_sql)) {
                throw new Exception('Error actualizando inventario: ' . $conn->error);
            }
        }
    }
    
    // Verificar stock para productos nuevos
    if (isset($data['products']) && is_array($data['products'])) {
        foreach ($data['products'] as $product) {
            $productType = $conn->real_escape_string($product['productType'] ?? '');
            $qty = intval($product['qty'] ?? 1);
            
            if (!empty($productType)) {
                $check_stock_sql = "SELECT stock FROM inventario WHERE name = '$productType'";
                $stock_result = $conn->query($check_stock_sql);
                if ($stock_result && $stock_result->num_rows > 0) {
                    $stock_row = $stock_result->fetch_assoc();
                    $current_stock = intval($stock_row['stock']);
                    if ($current_stock < $qty) {
                        throw new Exception("Stock insuficiente para $productType. Disponible: $current_stock, Requerido: $qty");
                    }
                } else {
                    throw new Exception("Producto $productType no encontrado en inventario");
                }
            }
        }
    }
    
    // Eliminar productos existentes
    $sql = "DELETE FROM orden_productos WHERE orden_id = ?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("i", $id);
    $stmt->execute();
    
    // Insertar productos actualizados
    if (isset($data['products']) && is_array($data['products'])) {
        $sql = "INSERT INTO orden_productos (orden_id, productType, qty, unitPrice, description, measurements) 
                VALUES (?, ?, ?, ?, ?, ?)";
        $stmt = $conn->prepare($sql);
        
        foreach ($data['products'] as $product) {
            $productType = $product['productType'] ?? '';
            $qty = $product['qty'] ?? 1;
            $unitPrice = $product['unitPrice'] ?? 0.0;
            $description = $product['description'] ?? '';
            $measurements = json_encode($product['measurements'] ?? []);
            $stmt->bind_param("isidss", 
                $id, 
                $productType, 
                $qty, 
                $unitPrice, 
                $description, 
                $measurements
            );
            $stmt->execute();
            
            // Actualizar inventario
            if (!empty($productType)) {
                $update_stock_sql = "UPDATE inventario SET stock = stock - $qty WHERE name = '$productType'";
                if (!$conn->query($update_stock_sql)) {
                    throw new Exception('Error actualizando inventario: ' . $conn->error);
                }
            }
        }
    }
    
    // Eliminar pagos existentes
    $sql = "DELETE FROM orden_pagos WHERE orden_id = ?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("i", $id);
    $stmt->execute();
    
    // Insertar pagos actualizados
    if (isset($data['pagos']) && is_array($data['pagos'])) {
        $sql = "INSERT INTO orden_pagos (orden_id, amount, paymentDate, paymentMethod, notes) 
                VALUES (?, ?, ?, ?, ?)";
        $stmt = $conn->prepare($sql);
        
        foreach ($data['pagos'] as $pago) {
            $amount = $pago['amount'] ?? 0.0;
            $paymentDate = $pago['paymentDate'] ?? date('Y-m-d');
            $paymentMethod = $pago['paymentMethod'] ?? '';
            $notes = $pago['notes'] ?? '';
            $stmt->bind_param("idsss", 
                $id, 
                $amount, 
                $paymentDate, 
                $paymentMethod, 
                $notes
            );
            $stmt->execute();
        }
    }
    
    $conn->commit();
    echo json_encode(['success' => true, 'message' => 'Orden actualizada correctamente']);
    
} catch (Exception $e) {
    $conn->rollback();
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}

$conn->close();
?>
