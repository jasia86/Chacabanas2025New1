<?php
// create_factura.php - API para crear una nueva factura con líneas

ob_start();
// Set permissive CORS for development; change in production if needed
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
header('Access-Control-Allow-Credentials: true');
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    header('Access-Control-Max-Age: 86400');
    http_response_code(200);
    ob_end_clean();
    exit(0);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    ob_end_clean();
    http_response_code(405);
    echo json_encode(['error' => 'Método no permitido']);
    exit;
}

// Read JSON input
$raw = file_get_contents('php://input');
$data = json_decode($raw, true);
if (!is_array($data)) {
    http_response_code(400);
    echo json_encode(['error' => 'JSON inválido o no enviado']);
    exit;
}

// Extract input fields with safe defaults
$fecha_emision = $data['fecha_emision'] ?? date('Y-m-d');
$fecha_vencimiento = $data['fecha_vencimiento'] ?? $fecha_emision;
$numero_factura = $data['numero_factura'] ?? ('FCF-' . time());
$ncf = $data['ncf'] ?? null;
$cliente_id = isset($data['cliente_id']) && $data['cliente_id'] !== '' ? intval($data['cliente_id']) : null;
$orden_id = isset($data['orden_id']) ? intval($data['orden_id']) : 0;
$orden_code = $data['orden_code'] ?? null;
$nota = $data['nota'] ?? '';
$terminos = $data['terminos'] ?? '';
$metodo_pago = $data['metodo_pago'] ?? 'Efectivo';
$registrado_pago = isset($data['registrado_pago']) ? intval($data['registrado_pago']) : 0;
$lineas = is_array($data['lineas']) ? $data['lineas'] : [];
$pago_registrado = $data['pago_registrado'] ?? null; // optional payment object

// If we have an order but no client_id, get client_id from the order
if ($orden_id > 0 && !$cliente_id) {
    $stmt_get_client = $conn->prepare("SELECT clientId FROM ordenes WHERE id = ? LIMIT 1");
    if ($stmt_get_client) {
        $stmt_get_client->bind_param('i', $orden_id);
        $stmt_get_client->execute();
        $res_client = $stmt_get_client->get_result();
        if ($res_client && $res_client->num_rows > 0) {
            $cliente_id = intval($res_client->fetch_assoc()['clientId']);
        }
        $stmt_get_client->close();
    }
}

$servername = "localhost";
$username = "root";
$password = "";
$dbname = "chacabanas2025E";

$conn = new mysqli($servername, $username, $password, $dbname);
if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode(['error' => 'Conexión a la base de datos fallida', 'details' => $conn->connect_error]);
    exit;
}

// Helper para comprobar existencia de tablas
function tableExists($conn, $tableName) {
    $tbl = $conn->real_escape_string($tableName);
    $res = $conn->query("SHOW TABLES LIKE '" . $tbl . "'");
    return ($res && $res->num_rows > 0);
}

try {
    $conn->begin_transaction();

    // Check duplicate invoice number
    $check_stmt = $conn->prepare("SELECT COUNT(*) as cnt FROM facturas WHERE numero_factura = ?");
    if (!$check_stmt) throw new Exception('Error preparando verificación duplicado: ' . $conn->error);
    $check_stmt->bind_param('s', $numero_factura);
    $check_stmt->execute();
    $res = $check_stmt->get_result();
    $row = $res->fetch_assoc();
    if ($row && intval($row['cnt']) > 0) {
        $check_stmt->close();
        $conn->rollback();
        http_response_code(409);
        echo json_encode(['error' => 'Número de factura duplicado', 'numero_factura' => $numero_factura]);
        exit;
    }
    $check_stmt->close();

    // Compute subtotal (sum of line items) and later add tax if provided
    $total = 0.0; // will hold subtotal first
    $orden_total = null;
    $total_pagos = 0.0;
    $provided_tax_amount = isset($data['tax_amount']) ? floatval($data['tax_amount']) : 0.0;

    if ($orden_id > 0) {
        $stmt_o = $conn->prepare("SELECT total FROM ordenes WHERE id = ? LIMIT 1");
        if ($stmt_o) {
            $stmt_o->bind_param('i', $orden_id);
            $stmt_o->execute();
            $res_o = $stmt_o->get_result();
            if ($res_o && $res_o->num_rows > 0) {
                $orden_total = floatval($res_o->fetch_assoc()['total']);
                $total = $orden_total;
            }
            $stmt_o->close();
        }

        // Sum payments from orden_pagos
        $stmt_sum = $conn->prepare("SELECT COALESCE(SUM(amount),0) as total_pagos FROM orden_pagos WHERE orden_id = ?");
        if ($stmt_sum) {
            $stmt_sum->bind_param('i', $orden_id);
            $stmt_sum->execute();
            $res_sum = $stmt_sum->get_result();
            if ($res_sum && $res_sum->num_rows > 0) {
                $total_pagos = floatval($res_sum->fetch_assoc()['total_pagos']);
            }
            $stmt_sum->close();
        }

        if ($total > 0 && $total_pagos >= $total) {
            $registrado_pago = 1;
        } else {
            $registrado_pago = 0;
        }
    } else {
        // Sum lines (subtotal)
        foreach ($lineas as $linea) {
            $qty = intval($linea['qty'] ?? 1);
            $precio = floatval($linea['precio_unitario'] ?? $linea['price'] ?? 0);
            $total += $qty * $precio;
        }
        $total_pagos = 0.0;
        // If tax provided from frontend (e.g., NCF fiscal invoice), add it to total
        if ($provided_tax_amount > 0) {
            $total = $total + $provided_tax_amount;
        }
    }

    // Insert factura
    $sql_factura = "INSERT INTO facturas (fecha_emision, fecha_vencimiento, numero_factura, ncf, cliente_id, orden_id, orden_code, nota, terminos, total, metodo_pago, registrado_pago) 
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";

    $stmt = $conn->prepare($sql_factura);
    if (!$stmt) throw new Exception('Error preparando inserción factura: ' . $conn->error);

    $orden_id_value = $orden_id > 0 ? $orden_id : null;
    $orden_code_value = $orden_code !== null ? $orden_code : null;
    $fecha_vencimiento_value = $fecha_vencimiento ?: null;
    $ncf_value = $ncf !== null ? $ncf : null;

    // Bind parameters (use strings for most, double for total, int for registrado)
    $stmt->bind_param("sssssssssdis",
        $fecha_emision,
        $fecha_vencimiento_value,
        $numero_factura,
        $ncf_value,
        $cliente_id,
        $orden_id_value,
        $orden_code_value,
        $nota,
        $terminos,
        $total,
        $metodo_pago,
        $registrado_pago
    );

    if (!$stmt->execute()) throw new Exception('Error ejecutando inserción factura: ' . $stmt->error);
    $factura_id = $conn->insert_id;
    $stmt->close();

    // Copy orden_pagos into factura_pagos when table exists (avoid duplicates later)
    if ($orden_id > 0 && tableExists($conn, 'factura_pagos')) {
        $sql_copy_pagos = "INSERT INTO factura_pagos (factura_id, orden_pago_id, amount, method, paymentDate, note, created_at)
                           SELECT ?, id, amount, paymentMethod, paymentDate, notes, NOW() FROM orden_pagos WHERE orden_id = ?";
        $stmt_cp = $conn->prepare($sql_copy_pagos);
        if ($stmt_cp) {
            $stmt_cp->bind_param('ii', $factura_id, $orden_id);
            $stmt_cp->execute();
            $stmt_cp->close();
        }
    }

    // If payment object provided, register it (insert into orden_pagos if order exists, otherwise factura_pagos if available)
    if (is_array($pago_registrado) && isset($pago_registrado['monto'])) {
        $pago_monto = floatval($pago_registrado['monto']);
        if ($pago_monto > 0) {
            $pago_metodo = $pago_registrado['metodo'] ?? $metodo_pago;
            $pago_nota = $pago_registrado['nota'] ?? '';
            $pago_fecha = $pago_registrado['fecha'] ?? date('Y-m-d');

            if ($orden_id > 0) {
                $sql_orden_pago = "INSERT INTO orden_pagos (orden_id, amount, paymentMethod, paymentDate, notes, created_at) VALUES (?, ?, ?, ?, ?, NOW())";
                $stmt_op = $conn->prepare($sql_orden_pago);
                if ($stmt_op) {
                    $stmt_op->bind_param('idsss', $orden_id, $pago_monto, $pago_metodo, $pago_fecha, $pago_nota);
                    $stmt_op->execute();
                    $orden_pago_id = $conn->insert_id;
                    $stmt_op->close();

                    // Optionally copy that new pago into factura_pagos if table exists
                    if (tableExists($conn, 'factura_pagos')) {
                        $sql_fp = "INSERT INTO factura_pagos (factura_id, orden_pago_id, amount, method, paymentDate, note, created_at) VALUES (?, ?, ?, ?, ?, ?, NOW())";
                        $stmt_fp = $conn->prepare($sql_fp);
                        if ($stmt_fp) {
                            $stmt_fp->bind_param('iidsss', $factura_id, $orden_pago_id, $pago_monto, $pago_metodo, $pago_fecha, $pago_nota);
                            $stmt_fp->execute();
                            $stmt_fp->close();
                        }
                    }
                }
            } else {
                // No order: insert directly into factura_pagos if table exists
                if (tableExists($conn, 'factura_pagos')) {
                    $sql_fp_only = "INSERT INTO factura_pagos (factura_id, amount, method, paymentDate, note, created_at) VALUES (?, ?, ?, ?, ?, NOW())";
                    $stmt_fp2 = $conn->prepare($sql_fp_only);
                    if ($stmt_fp2) {
                        $stmt_fp2->bind_param('idsss', $factura_id, $pago_monto, $pago_metodo, $pago_fecha, $pago_nota);
                        $stmt_fp2->execute();
                        $stmt_fp2->close();
                    }
                }
            }
        }
    }

    // Insert lines if table exists
    if (!empty($lineas) && tableExists($conn, 'factura_lineas')) {
        $sql_linea = "INSERT INTO factura_lineas (factura_id, product, description, qty, precio_unitario, subtotal) VALUES (?, ?, ?, ?, ?, ?)";
        $stmt_linea = $conn->prepare($sql_linea);
        if ($stmt_linea) {
            foreach ($lineas as $index => $linea) {
                $product = $linea['product'] ?? ($linea['description'] ?? '');
                $description = $linea['description'] ?? '';
                $qty = intval($linea['qty'] ?? ($linea['quantity'] ?? 1));
                $precio_unitario = floatval($linea['precio_unitario'] ?? ($linea['price'] ?? 0));
                $subtotal = $qty * $precio_unitario;
                $stmt_linea->bind_param('issidd', $factura_id, $product, $description, $qty, $precio_unitario, $subtotal);
                $stmt_linea->execute();
            }
            $stmt_linea->close();
        }
    }

    // Recalculate total_pagos if there is an order (reflecting any inserted pagos)
    if ($orden_id > 0) {
        $stmt_pf = $conn->prepare("SELECT COALESCE(SUM(amount),0) as total_pagos FROM orden_pagos WHERE orden_id = ?");
        if ($stmt_pf) {
            $stmt_pf->bind_param('i', $orden_id);
            $stmt_pf->execute();
            $res_pf = $stmt_pf->get_result();
            if ($res_pf && $res_pf->num_rows > 0) $total_pagos = floatval($res_pf->fetch_assoc()['total_pagos']);
            $stmt_pf->close();
        }
    } else {
        // If no order but factura_pagos table exists, sum factura_pagos for this factura
        if (tableExists($conn, 'factura_pagos')) {
            $stmt_fp_sum = $conn->prepare("SELECT COALESCE(SUM(amount),0) as total_pagos FROM factura_pagos WHERE factura_id = ?");
            if ($stmt_fp_sum) {
                $stmt_fp_sum->bind_param('i', $factura_id);
                $stmt_fp_sum->execute();
                $resfps = $stmt_fp_sum->get_result();
                if ($resfps && $resfps->num_rows > 0) $total_pagos = floatval($resfps->fetch_assoc()['total_pagos']);
                $stmt_fp_sum->close();
            }
        }
    }
    // Also fetch order details and products to include in the response for convenience
    $order_info = null;
    $order_products = [];
    $client_info = null;

    if ($orden_id > 0) {
        // Fetch order with client info
        $stmt_ord = $conn->prepare("SELECT o.id, o.orderCode, o.clientId, o.clientName, o.email, o.clientRnc, o.phone, o.notes, o.deliveryDate, o.total, o.status, o.created_at, c.name as cliente_name, c.rnc as cliente_rnc, c.email as cliente_email, c.phone as cliente_phone FROM ordenes o LEFT JOIN clientes c ON o.clientId = c.id WHERE o.id = ? LIMIT 1");
        if ($stmt_ord) {
            $stmt_ord->bind_param('i', $orden_id);
            $stmt_ord->execute();
            $res_ord = $stmt_ord->get_result();
            if ($res_ord && $res_ord->num_rows > 0) {
                $order_info = $res_ord->fetch_assoc();
            }
            $stmt_ord->close();
        }

        // Fetch products for the order
        $stmt_prod = $conn->prepare("SELECT id, productType, qty, unitPrice, description, measurements FROM orden_productos WHERE orden_id = ? ORDER BY id");
        if ($stmt_prod) {
            $stmt_prod->bind_param('i', $orden_id);
            $stmt_prod->execute();
            $res_prod = $stmt_prod->get_result();
            if ($res_prod && $res_prod->num_rows > 0) {
                while ($p = $res_prod->fetch_assoc()) {
                    // Try to decode measurements if present
                    if (!empty($p['measurements'])) {
                        $decoded = json_decode($p['measurements'], true);
                        if (json_last_error() === JSON_ERROR_NONE) $p['measurements'] = $decoded;
                    }
                    $order_products[] = $p;
                }
            }
            $stmt_prod->close();
        }
    } elseif ($cliente_id) {
        // Fetch client info when no order but client_id provided
        $stmt_cli = $conn->prepare("SELECT id, name, rnc, email, phone, address FROM clientes WHERE id = ? LIMIT 1");
        if ($stmt_cli) {
            $stmt_cli->bind_param('i', $cliente_id);
            $stmt_cli->execute();
            $res_cli = $stmt_cli->get_result();
            if ($res_cli && $res_cli->num_rows > 0) {
                $client_info = $res_cli->fetch_assoc();
            }
            $stmt_cli->close();
        }
    }

    $conn->commit();

    // Prepare client data for response
    $client_data = null;
    if ($order_info) {
        $client_data = [
            'id' => $order_info['clientId'],
            'name' => $order_info['cliente_name'] ?: $order_info['clientName'],
            'rnc' => $order_info['cliente_rnc'] ?: $order_info['clientRnc'],
            'email' => $order_info['cliente_email'] ?: $order_info['email'],
            'phone' => $order_info['cliente_phone'] ?: $order_info['phone']
        ];
    } elseif ($client_info) {
        $client_data = $client_info;
    }

    // Prepare products data for response
    $products_data = [];
    if (!empty($order_products)) {
        foreach ($order_products as $product) {
            $products_data[] = [
                'id' => $product['id'],
                'product' => $product['productType'],
                'description' => $product['description'],
                'qty' => $product['qty'],
                'price' => $product['unitPrice'],
                'measurements' => $product['measurements']
            ];
        }
    } elseif (!empty($lineas)) {
        foreach ($lineas as $linea) {
            $products_data[] = [
                'product' => $linea['product'] ?? '',
                'description' => $linea['description'] ?? '',
                'qty' => intval($linea['qty'] ?? 1),
                'price' => floatval($linea['precio_unitario'] ?? $linea['price'] ?? 0)
            ];
        }
    }

    echo json_encode([
        'success' => true,
        'id' => $factura_id,
        'message' => 'Factura creada exitosamente',
        'paid_amount' => $total_pagos,
        'subtotal_amount' => isset($provided_tax_amount) ? round($total - $provided_tax_amount, 2) : round($total, 2),
        'tax_amount' => round($provided_tax_amount, 2),
        'orden_total' => $orden_total,
        'client' => $client_data,
        'products' => $products_data,
        'order_info' => $order_info,
        'order_products' => $order_products
    ]);

} catch (Exception $e) {
    if ($conn->in_transaction) $conn->rollback();
    http_response_code(500);
    $err = ['error' => $e->getMessage(), 'trace' => $e->getTraceAsString(), 'input' => $data];
    // Try to log
    @file_put_contents(__DIR__ . '/error_create_factura.log', date('c') . " - " . json_encode($err) . "\n", FILE_APPEND);
    echo json_encode(['error' => $e->getMessage()]);
}

$conn->close();
ob_end_flush();
?>
