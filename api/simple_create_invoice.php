<?php
// simple_create_invoice.php - API simplificada para crear facturas
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5183');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit(0);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Método no permitido']);
    exit;
}

try {
    // Conexión a la base de datos
    $conn = new mysqli("localhost", "root", "", "chacabanas2025E");
    
    if ($conn->connect_error) {
        throw new Exception("Error de conexión: " . $conn->connect_error);
    }

    // Obtener datos de la solicitud
    $input = file_get_contents('php://input');
    $data = json_decode($input, true);

    if (!$data) {
        throw new Exception("Datos JSON inválidos");
    }

    // Validaciones básicas
    if (empty($data['numero_factura'])) {
        throw new Exception("Número de factura requerido");
    }

    if (empty($data['cliente_nombre'])) {
        throw new Exception("Nombre del cliente requerido");
    }

    if (empty($data['items']) || !is_array($data['items'])) {
        throw new Exception("Items de factura requeridos");
    }

    // Generar número de factura si no existe
    $numero_factura = $data['numero_factura'];
    
    // Verificar si ya existe
    $check_stmt = $conn->prepare("SELECT id FROM facturas WHERE numero_factura = ?");
    $check_stmt->bind_param("s", $numero_factura);
    $check_stmt->execute();
    if ($check_stmt->get_result()->num_rows > 0) {
        throw new Exception("El número de factura ya existe");
    }
    $check_stmt->close();

    // Calcular totales
    $subtotal = 0;
    foreach ($data['items'] as $item) {
        $qty = floatval($item['qty'] ?? 0);
        $price = floatval($item['price'] ?? 0);
        $subtotal += $qty * $price;
    }

    $itbis = isset($data['apply_itbis']) && $data['apply_itbis'] ? $subtotal * 0.18 : 0;
    $total = $subtotal + $itbis;

    // Comenzar transacción
    $conn->begin_transaction();

    // Insertar factura principal
    $sql = "INSERT INTO facturas (
        numero_factura, 
        fecha_emision, 
        fecha_vencimiento,
        cliente_nombre,
        cliente_email,
        cliente_telefono,
        cliente_direccion,
        orden_id,
        orden_code,
        subtotal,
        itbis,
        total,
        metodo_pago,
        estado,
        nota,
        terminos,
        ncf
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";

    $stmt = $conn->prepare($sql);
    
    $fecha_emision = $data['fecha_emision'] ?? date('Y-m-d');
    $fecha_vencimiento = $data['fecha_vencimiento'] ?? null;
    $cliente_nombre = $data['cliente_nombre'];
    $cliente_email = $data['cliente_email'] ?? '';
    $cliente_telefono = $data['cliente_telefono'] ?? '';
    $cliente_direccion = $data['cliente_direccion'] ?? '';
    $orden_id = $data['orden_id'] ?? null;
    $orden_code = $data['orden_code'] ?? null;
    $metodo_pago = $data['metodo_pago'] ?? 'Efectivo';
    $estado = 'Pendiente';
    $nota = $data['nota'] ?? '';
    $terminos = $data['terminos'] ?? '';
    $ncf = $data['ncf'] ?? null;

    $stmt->bind_param("sssssssisdddsssss", 
        $numero_factura,
        $fecha_emision,
        $fecha_vencimiento,
        $cliente_nombre,
        $cliente_email,
        $cliente_telefono,
        $cliente_direccion,
        $orden_id,
        $orden_code,
        $subtotal,
        $itbis,
        $total,
        $metodo_pago,
        $estado,
        $nota,
        $terminos,
        $ncf
    );

    if (!$stmt->execute()) {
        throw new Exception("Error al insertar factura: " . $stmt->error);
    }

    $factura_id = $conn->insert_id;
    $stmt->close();

    // Insertar líneas de factura
    $sql_lineas = "INSERT INTO factura_lineas (
        factura_id,
        producto,
        descripcion,
        cantidad,
        precio_unitario,
        subtotal_linea
    ) VALUES (?, ?, ?, ?, ?, ?)";

    $stmt_lineas = $conn->prepare($sql_lineas);

    foreach ($data['items'] as $item) {
        $producto = $item['product'] ?? '';
        $descripcion = $item['description'] ?? '';
        $cantidad = floatval($item['qty'] ?? 0);
        $precio_unitario = floatval($item['price'] ?? 0);
        $subtotal_linea = $cantidad * $precio_unitario;

        $stmt_lineas->bind_param("issddd",
            $factura_id,
            $producto,
            $descripcion,
            $cantidad,
            $precio_unitario,
            $subtotal_linea
        );

        if (!$stmt_lineas->execute()) {
            throw new Exception("Error al insertar línea de factura: " . $stmt_lineas->error);
        }
    }
    $stmt_lineas->close();

    // Si hay pago inmediato, registrarlo
    if (isset($data['pago_inmediato']) && $data['pago_inmediato'] && 
        isset($data['monto_pago']) && floatval($data['monto_pago']) > 0) {
        
        $sql_pago = "INSERT INTO factura_pagos (
            factura_id,
            monto,
            metodo_pago,
            fecha_pago,
            nota
        ) VALUES (?, ?, ?, ?, ?)";

        $stmt_pago = $conn->prepare($sql_pago);
        $monto_pago = floatval($data['monto_pago']);
        $metodo_pago_pago = $data['metodo_pago_pago'] ?? $metodo_pago;
        $fecha_pago = date('Y-m-d');
        $nota_pago = 'Pago registrado al crear factura';

        $stmt_pago->bind_param("idsss",
            $factura_id,
            $monto_pago,
            $metodo_pago_pago,
            $fecha_pago,
            $nota_pago
        );

        if (!$stmt_pago->execute()) {
            throw new Exception("Error al registrar pago: " . $stmt_pago->error);
        }
        $stmt_pago->close();

        // Actualizar estado de factura si está totalmente pagada
        if ($monto_pago >= $total) {
            $update_sql = "UPDATE facturas SET estado = 'Pagada' WHERE id = ?";
            $update_stmt = $conn->prepare($update_sql);
            $update_stmt->bind_param("i", $factura_id);
            $update_stmt->execute();
            $update_stmt->close();
            $estado = 'Pagada';
        }
    }

    // Confirmar transacción
    $conn->commit();

    // Respuesta exitosa
    echo json_encode([
        'success' => true,
        'message' => 'Factura creada exitosamente',
        'data' => [
            'id' => $factura_id,
            'numero_factura' => $numero_factura,
            'total' => $total,
            'estado' => $estado,
            'fecha_emision' => $fecha_emision
        ]
    ]);

} catch (Exception $e) {
    // Rollback en caso de error
    if (isset($conn) && $conn->ping()) {
        $conn->rollback();
    }
    
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage()
    ]);
} finally {
    if (isset($conn)) {
        $conn->close();
    }
}
?>
