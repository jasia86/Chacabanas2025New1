<?php
// debug_invoice_inspect.php
// Dev-only endpoint: devuelve la factura, sus pagos en factura_pagos y pagos en orden_pagos

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

$id = isset($_GET['id']) ? intval($_GET['id']) : null;
$numero = isset($_GET['numero']) ? trim($_GET['numero']) : null;

if (!$id && !$numero) {
    http_response_code(400);
    echo json_encode(['error' => 'Proveer id o numero (param id o numero)']);
    exit;
}

$servername = "localhost";
$username = "root";
$password = "";
$dbname = "chacabanas2025E";

$conn = new mysqli($servername, $username, $password, $dbname);
if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode(['error' => 'DB connection failed', 'details' => $conn->connect_error]);
    exit;
}

// Buscar factura
if ($id) {
    $sql_factura = "SELECT * FROM facturas WHERE id = " . $id . " LIMIT 1";
} else {
    $sql_factura = "SELECT * FROM facturas WHERE numero_factura = '" . $conn->real_escape_string($numero) . "' LIMIT 1";
}

$res = $conn->query($sql_factura);
if (!$res || $res->num_rows === 0) {
    http_response_code(404);
    echo json_encode(['error' => 'Factura no encontrada']);
    $conn->close();
    exit;
}

$factura = $res->fetch_assoc();
$factura_id = intval($factura['id']);
$orden_id = intval($factura['orden_id']);

// Obtener factura_pagos
$fp = [];
// Si la tabla factura_pagos existe, obtener registros; si no, dejar array vacío
$res_check = $conn->query("SHOW TABLES LIKE 'factura_pagos'");
if ($res_check && $res_check->num_rows > 0) {
    $sql_fp = "SELECT * FROM factura_pagos WHERE factura_id = " . $factura_id . " ORDER BY paymentDate DESC, id DESC";
    $res_fp = $conn->query($sql_fp);
    if ($res_fp && $res_fp->num_rows > 0) {
        while ($r = $res_fp->fetch_assoc()) $fp[] = $r;
    }
}

// Obtener orden_pagos (si aplica) y orden
$op = [];
$orden = null;
if ($orden_id > 0) {
    $sql_op = "SELECT * FROM orden_pagos WHERE orden_id = " . $orden_id . " ORDER BY paymentDate DESC, id DESC";
    $res_op = $conn->query($sql_op);
    if ($res_op && $res_op->num_rows > 0) {
        while ($r = $res_op->fetch_assoc()) $op[] = $r;
    }

    $res_ord = $conn->query("SELECT * FROM ordenes WHERE id = " . $orden_id . " LIMIT 1");
    if ($res_ord && $res_ord->num_rows > 0) $orden = $res_ord->fetch_assoc();
}

$result = [
    'factura' => $factura,
    'factura_pagos' => $fp,
    'orden' => $orden,
    'orden_pagos' => $op
];

echo json_encode($result, JSON_PRETTY_PRINT);

$conn->close();
exit;
?>
