<?php
// get_factura.php - API para obtener una factura por ID con líneas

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

$id_param = isset($_GET['id']) ? trim($_GET['id']) : null;
$numero_param = isset($_GET['numero']) ? trim($_GET['numero']) : null;

if (!$id_param && !$numero_param) {
    http_response_code(400);
    echo json_encode(['error' => 'ID o numero de la factura requerido (param id o numero)']);
    exit;
}

// Decide si se buscara por id numérico o por número de factura
$search_by = '';
if ($id_param) {
    if (ctype_digit((string)$id_param)) {
        $search_by = 'id';
        $id = intval($id_param);
    } else {
        // id param contiene una cadena no numérica; tratar como numero de factura
        $search_by = 'numero';
        $numero = $id_param;
    }
} else {
    $search_by = 'numero';
    $numero = $numero_param;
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

// Helper para comprobar existencia de tablas
function tableExists($conn, $tableName) {
    $tbl = $conn->real_escape_string($tableName);
    $res = $conn->query("SHOW TABLES LIKE '" . $tbl . "'");
    return ($res && $res->num_rows > 0);
}

// Obtener factura por id numérico o por numero de factura
if ($search_by === 'id') {
    $sql_factura = "SELECT f.id, f.fecha_emision, f.fecha_vencimiento, f.numero_factura, f.ncf, f.cliente_id, f.orden_id, f.orden_code, 
                           c.name as cliente_name, c.email as cliente_email, c.phone as cliente_phone, c.address as cliente_address, c.rnc as cliente_rnc,
                           f.nota, f.terminos, f.total, f.metodo_pago, f.registrado_pago, f.created_at 
                    FROM facturas f 
                    LEFT JOIN clientes c ON f.cliente_id = c.id 
                    WHERE f.id = " . $id . " LIMIT 1";
} else {
    $sql_factura = "SELECT f.id, f.fecha_emision, f.fecha_vencimiento, f.numero_factura, f.ncf, f.cliente_id, f.orden_id, f.orden_code, 
                           c.name as cliente_name, c.email as cliente_email, c.phone as cliente_phone, c.address as cliente_address, c.rnc as cliente_rnc,
                           f.nota, f.terminos, f.total, f.metodo_pago, f.registrado_pago, f.created_at 
                    FROM facturas f 
                    LEFT JOIN clientes c ON f.cliente_id = c.id 
                    WHERE f.numero_factura = '" . $conn->real_escape_string($numero) . "' LIMIT 1";
}

$result_factura = $conn->query($sql_factura);

if (!$result_factura || $result_factura->num_rows == 0) {
    http_response_code(404);
    $error_message = $conn->error ? 'Error en la consulta: ' . $conn->error : 'Factura no encontrada';
    echo json_encode(['error' => $error_message, 'sql' => $sql_factura]);
    exit;
}

$factura = $result_factura->fetch_assoc();

// Si hay una orden asociada, obtener datos adicionales de la orden y sus productos
$orden_id = intval($factura['orden_id']);
$order_info = null;
$order_products = [];

if ($orden_id > 0) {
    // Obtener información de la orden
    $sql_orden = "SELECT o.id, o.orderCode, o.clientId, o.clientName, o.email, o.clientRnc, o.phone, o.notes, o.deliveryDate, o.total, o.status, o.created_at
                  FROM ordenes o WHERE o.id = $orden_id LIMIT 1";
    $result_orden = $conn->query($sql_orden);
    if ($result_orden && $result_orden->num_rows > 0) {
        $order_info = $result_orden->fetch_assoc();
    }

    // Obtener productos de la orden
    $sql_productos = "SELECT id, productType, qty, unitPrice, description, measurements FROM orden_productos WHERE orden_id = $orden_id ORDER BY id";
    $result_productos = $conn->query($sql_productos);
    if ($result_productos && $result_productos->num_rows > 0) {
        while ($producto = $result_productos->fetch_assoc()) {
            // Decodificar measurements si es JSON
            if (!empty($producto['measurements'])) {
                $decoded = json_decode($producto['measurements'], true);
                if (json_last_error() === JSON_ERROR_NONE) {
                    $producto['measurements'] = $decoded;
                }
            }
            $order_products[] = $producto;
        }
    }
}

// Mapear campos para que coincidan con lo que espera el frontend
$factura_mapped = [
    'id' => $factura['id'],
    'invoiceNumber' => $factura['numero_factura'],
    'issueDate' => $factura['fecha_emision'],
    'dueDate' => $factura['fecha_vencimiento'],
    'ncf' => $factura['ncf'],
    'clientId' => $factura['cliente_id'],
    'clientName' => $factura['cliente_name'] ?: ($order_info['clientName'] ?? ''),
    'clientEmail' => $factura['cliente_email'] ?: ($order_info['email'] ?? ''),
    'clientPhone' => $factura['cliente_phone'] ?: ($order_info['phone'] ?? ''),
    'clientAddress' => $factura['cliente_address'] ?: '',
    'clientRnc' => $factura['cliente_rnc'] ?: ($order_info['clientRnc'] ?? ''),
    'orderId' => $factura['orden_id'],
    'orderCode' => $factura['orden_code'],
    'notes' => $factura['nota'],
    'terms' => $factura['terminos'],
    'total' => floatval($factura['total']),
    'paymentMethod' => $factura['metodo_pago'],
    'status' => $factura['registrado_pago'] ? 'Pagada' : 'Pendiente',
    'createdAt' => $factura['created_at'],
    'order_info' => $order_info,
    'order_products' => $order_products
];

// Obtener líneas de la factura o productos de la orden
$factura_mapped['items'] = [];

// Si hay productos de la orden, usarlos
if (!empty($order_products)) {
    foreach ($order_products as $producto) {
        $factura_mapped['items'][] = [
            'id' => $producto['id'],
            'product' => $producto['productType'],
            'name' => $producto['productType'],
            'description' => $producto['description'],
            'qty' => intval($producto['qty']),
            'quantity' => intval($producto['qty']),
            'price' => floatval($producto['unitPrice']),
            'unitPrice' => floatval($producto['unitPrice']),
            'measurements' => $producto['measurements']
        ];
    }
} else {
    // Si no hay productos de orden, usar líneas de factura (si existen)
    if (tableExists($conn, 'factura_lineas')) {
        $sql_lineas = "SELECT id, product, description, qty, precio_unitario, subtotal FROM factura_lineas WHERE factura_id = " . $factura['id'] . " ORDER BY id";
        $result_lineas = $conn->query($sql_lineas);
        if ($result_lineas && $result_lineas->num_rows > 0) {
            while($row = $result_lineas->fetch_assoc()) {
                $factura_mapped['items'][] = [
                    'id' => $row['id'],
                    'product' => $row['product'],
                    'name' => $row['product'],
                    'description' => $row['description'],
                    'qty' => intval($row['qty']),
                    'quantity' => intval($row['qty']),
                    'price' => floatval($row['precio_unitario']),
                    'unitPrice' => floatval($row['precio_unitario'])
                ];
            }
        }
    }
}

// Obtener pagos - incluir pagos tanto de orden_pagos como de factura_pagos (si aplica)
// Obtener pagos: preferir orden_pagos y, si existe, combinar con factura_pagos
$factura_mapped['pagos'] = [];

if ($orden_id > 0) {
    // Recuperar pagos de orden_pagos
    $sql_op = "SELECT id as id, amount as amount, paymentMethod as method, paymentDate as paymentDate, notes as note, created_at as created_at FROM orden_pagos WHERE orden_id = $orden_id";
    $res_op = $conn->query($sql_op);
    $op_list = [];
    if ($res_op && $res_op->num_rows > 0) {
        while ($r = $res_op->fetch_assoc()) $op_list[] = $r;
    }

    // Si existe factura_pagos tabla, obtener sus registros y evitar duplicados por orden_pago_id
    if (tableExists($conn, 'factura_pagos')) {
        $sql_fp = "SELECT id as id, amount as amount, method as method, paymentDate as paymentDate, note as note, created_at as created_at, orden_pago_id FROM factura_pagos WHERE factura_id = " . $factura['id'];
        $res_fp = $conn->query($sql_fp);
        $fp_list = [];
        $fp_op_ids = [];
        if ($res_fp && $res_fp->num_rows > 0) {
            while ($r = $res_fp->fetch_assoc()) {
                $fp_list[] = $r;
                if (!empty($r['orden_pago_id'])) $fp_op_ids[] = intval($r['orden_pago_id']);
            }
        }

        // Combinar: primero los registros de factura_pagos (si los hay), luego los orden_pagos que no están referenciados
        foreach ($fp_list as $p) $factura_mapped['pagos'][] = $p;
        foreach ($op_list as $p) {
            if (!in_array(intval($p['id']), $fp_op_ids, true)) $factura_mapped['pagos'][] = $p;
        }

    } else {
        // Si no existe factura_pagos, usar sólo orden_pagos
        $factura_mapped['pagos'] = $op_list;
    }

    // Ordenar por paymentDate desc si hay registros
    usort($factura_mapped['pagos'], function($a, $b) {
        return strcmp($b['paymentDate'] ?? '', $a['paymentDate'] ?? '');
    });

} else {
    // No hay orden asociada: si existe factura_pagos, traer desde allí; si no, devolver lista vacía
    if (tableExists($conn, 'factura_pagos')) {
        $sql_fp_only = "SELECT id as id, amount as amount, method as method, paymentDate as paymentDate, note as note, created_at as created_at FROM factura_pagos WHERE factura_id = " . $factura['id'] . " ORDER BY paymentDate DESC";
        $res_fp_only = $conn->query($sql_fp_only);
        if ($res_fp_only && $res_fp_only->num_rows > 0) {
            while ($r = $res_fp_only->fetch_assoc()) $factura_mapped['pagos'][] = $r;
        }
    }
}

// Calcular montos pagados y pendientes basados en pagos recopilados
$paidAmount = 0.0;
if (!empty($factura_mapped['pagos'])) {
    foreach ($factura_mapped['pagos'] as $pago) {
        $paidAmount += floatval($pago['amount'] ?? 0);
    }
}
$paidAmount = round($paidAmount, 2);
$pendingAmount = max(0, round(floatval($factura_mapped['total']) - $paidAmount, 2));
$factura_mapped['paidAmount'] = $paidAmount;
$factura_mapped['pendingAmount'] = $pendingAmount;
// Ajustar estado final en base al saldo pendiente real
$factura_mapped['status'] = $pendingAmount <= 0 ? 'Pagada' : 'Pendiente';

echo json_encode($factura_mapped);

$conn->close();
?>
