<?php
// create_orden.php - API para crear una nueva orden con productos y pagos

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
    echo json_encode(['error' => 'Conexión a la base de datos fallida: ' . $conn->connect_error]);
    exit;
}

// Verificar que las tablas existen
$required_tables = ['ordenes', 'orden_productos', 'orden_pagos'];
foreach ($required_tables as $table) {
    $result = $conn->query("SHOW TABLES LIKE '$table'");
    if ($result->num_rows == 0) {
        http_response_code(500);
        echo json_encode(['error' => "Tabla '$table' no existe. Por favor ejecute create_ordenes.sql"]);
        exit;
    }
}

$data = json_decode(file_get_contents('php://input'), true);

if (!$data) {
    http_response_code(400);
    echo json_encode(['error' => 'Datos inválidos']);
    exit;
}

$orderCode = $conn->real_escape_string($data['orderCode'] ?? '');
$clientId = intval($data['clientId'] ?? 0);
$clientName = $conn->real_escape_string($data['clientName'] ?? '');
$email = $conn->real_escape_string($data['email'] ?? '');
$clientRnc = $conn->real_escape_string($data['clientRnc'] ?? '');
$phone = $conn->real_escape_string($data['phone'] ?? '');
$notes = $conn->real_escape_string($data['notes'] ?? '');
$deliveryDate = $conn->real_escape_string($data['deliveryDate'] ?? '');
$total = floatval($data['total'] ?? 0);
$status = $conn->real_escape_string($data['status'] ?? 'Pendiente');
$products = $data['products'] ?? [];
$pagos = $data['pagos'] ?? [];

if (empty($orderCode) || !$clientId) {
    http_response_code(400);
    echo json_encode(['error' => 'Código de orden y cliente son requeridos']);
    exit;
}

$conn->begin_transaction();
$warnings = [];

try {
    // Insertar orden
    // Use NULL for deliveryDate when empty to avoid strict mode date errors
    $deliveryDateSql = (empty($deliveryDate) ? "NULL" : "'$deliveryDate'");

    $sql_orden = "INSERT INTO ordenes (orderCode, clientId, clientName, email, clientRnc, phone, notes, deliveryDate, total, status, created_at) 
                  VALUES ('$orderCode', $clientId, '$clientName', '$email', '$clientRnc', '$phone', '$notes', $deliveryDateSql, $total, '$status', NOW())";

    if (!$conn->query($sql_orden)) {
        // Si es duplicado de orderCode, intentar generar el siguiente codigo y reintentar una vez
        if ($conn->errno === 1062 && stripos($conn->error, 'orderCode') !== false) {
            $maxSql = "SELECT MAX(CAST(SUBSTRING(orderCode, 4) AS UNSIGNED)) AS maxnum FROM ordenes WHERE orderCode REGEXP '^OR-[0-9]+'";
            $maxRes = $conn->query($maxSql);
            $nextNum = 1;
            if ($maxRes && $row = $maxRes->fetch_assoc()) {
                $curr = intval($row['maxnum'] ?? 0);
                $nextNum = $curr + 1;
            }
            $orderCode = 'OR-' . str_pad((string)$nextNum, 5, '0', STR_PAD_LEFT);
            $sql_orden_retry = "INSERT INTO ordenes (orderCode, clientId, clientName, email, clientRnc, phone, notes, deliveryDate, total, status, created_at) 
                                VALUES ('$orderCode', $clientId, '$clientName', '$email', '$clientRnc', '$phone', '$notes', $deliveryDateSql, $total, '$status', NOW())";
            if (!$conn->query($sql_orden_retry)) {
                throw new Exception('Error creando orden (reintento): ' . $conn->error);
            }
        } else {
            throw new Exception('Error creando orden: ' . $conn->error);
        }
    }

    $orden_id = $conn->insert_id;

    // Verificar inventario para cada producto (no bloquear creación si falta el producto o stock insuficiente)
    foreach ($products as $product) {
        $productType = $conn->real_escape_string($product['productType'] ?? '');
        $qty = intval($product['qty'] ?? 1);

        if (!empty($productType)) {
            // Verificar stock disponible
            $check_stock_sql = "SELECT stock FROM inventario WHERE name = '$productType'";
            $stock_result = $conn->query($check_stock_sql);
            if ($stock_result && $stock_result->num_rows > 0) {
                $stock_row = $stock_result->fetch_assoc();
                $current_stock = intval($stock_row['stock']);
                if ($current_stock < $qty) {
                    // No bloquear la creación; añadir advertencia y permitir stock negativo o sin actualizar según preferencia
                    $warnings[] = "Stock insuficiente para $productType. Disponible: $current_stock, Requerido: $qty";
                }
            } else {
                // Producto no existe en inventario: permitir creación pero notificar
                $warnings[] = "Producto $productType no encontrado en inventario";
            }
        }
    }

    // Insertar productos
    foreach ($products as $product) {
        $productType = $conn->real_escape_string($product['productType'] ?? '');
        $qty = intval($product['qty'] ?? 1);
        $unitPrice = floatval($product['unitPrice'] ?? 0);
        $description = $conn->real_escape_string($product['description'] ?? '');
        $measurements = json_encode($product['measurements'] ?? []);

        $sql_product = "INSERT INTO orden_productos (orden_id, productType, qty, unitPrice, description, measurements) 
                        VALUES ($orden_id, '$productType', $qty, $unitPrice, '$description', '$measurements')";

        if (!$conn->query($sql_product)) {
            throw new Exception('Error creando producto: ' . $conn->error);
        }

        // Actualizar inventario si el producto existe en inventario
        if (!empty($productType)) {
            $update_stock_sql = "UPDATE inventario SET stock = stock - $qty WHERE name = '$productType'";
            if (!$conn->query($update_stock_sql)) {
                // Si falla el UPDATE (producto no existe), no bloquear la creación; añadir advertencia
                $warnings[] = 'No se pudo actualizar inventario para ' . $productType . ': ' . $conn->error;
            } else {
                if ($conn->affected_rows === 0) {
                    $warnings[] = "Inventario no actualizado: producto '$productType' no existe";
                }
            }
        }
    }

    // Insertar pagos
    foreach ($pagos as $pago) {
        $amount = floatval($pago['amount'] ?? 0);
        $paymentMethod = $conn->real_escape_string($pago['method'] ?? $pago['paymentMethod'] ?? 'efectivo');
        $notes = $conn->real_escape_string($pago['note'] ?? $pago['notes'] ?? '');
        $paymentDate = $conn->real_escape_string($pago['paymentDate'] ?? date('Y-m-d'));

        $sql_pago = "INSERT INTO orden_pagos (orden_id, amount, paymentMethod, notes, paymentDate)
                     VALUES ($orden_id, $amount, '$paymentMethod', '$notes', '$paymentDate')";

        if (!$conn->query($sql_pago)) {
            throw new Exception('Error creando pago: ' . $conn->error);
        }
    }

    $conn->commit();
    echo json_encode(['success' => true, 'id' => $orden_id, 'message' => 'Orden creada exitosamente', 'warnings' => $warnings]);

} catch (Exception $e) {
    $conn->rollback();
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}

$conn->close();
?>
