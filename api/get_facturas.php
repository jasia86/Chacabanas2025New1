<?php
// get_facturas.php - API para obtener lista de facturas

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

require_once __DIR__ . '/auth_check.php';
$authUser = auth_require_valid_session($conn);

$sql = "SELECT f.id, f.fecha_emision, f.fecha_vencimiento, f.numero_factura, f.ncf, f.cliente_id, c.name as cliente_name, f.nota, f.terminos, f.total, f.metodo_pago, f.registrado_pago, f.created_at,
                COALESCE( (SELECT SUM(op.amount) FROM orden_pagos op WHERE op.orden_id = f.orden_id), 0) 
                    + COALESCE( (SELECT SUM(fp.amount) FROM factura_pagos fp WHERE fp.factura_id = f.id), 0) AS paid_amount
                FROM facturas f 
                LEFT JOIN clientes c ON f.cliente_id = c.id 
                ORDER BY f.created_at DESC";

$result = $conn->query($sql);

$facturas = [];
if ($result->num_rows > 0) {
    while($row = $result->fetch_assoc()) {
    $row['paid_amount'] = round(floatval($row['paid_amount'] ?? 0),2);
    $row['pending_amount'] = max(0, round(floatval($row['total']) - $row['paid_amount'],2));
    $row['status'] = $row['pending_amount'] <= 0 ? 'Pagada' : 'Pendiente';
    $facturas[] = $row;
    }
}

echo json_encode($facturas);

$conn->close();
?>
