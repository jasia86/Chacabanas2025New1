
<?php
// get_orden.php - API para obtener una orden por ID con productos y pagos

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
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

$id = $_GET['id'] ?? $_GET['orderCode'] ?? null;
if (!$id) {
    http_response_code(400);
    echo json_encode(['error' => 'ID o código de orden requerido']);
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

// Obtener orden
$sql_orden = "SELECT o.id, o.orderCode, o.clientId, o.clientName, o.email, o.clientRnc, o.phone, o.notes, o.deliveryDate, o.total, o.status, o.created_at, c.name as cliente_name 
              FROM ordenes o 
              LEFT JOIN clientes c ON o.clientId = c.id 
              WHERE o.id = '$id' OR o.orderCode = '$id'";

$result_orden = $conn->query($sql_orden);

if ($result_orden->num_rows == 0) {
    http_response_code(404);
    echo json_encode(['error' => 'Orden no encontrada']);
    exit;
}

$orden = $result_orden->fetch_assoc();

// Obtener productos
$sql_productos = "SELECT id, productType, qty, unitPrice, description, measurements FROM orden_productos WHERE orden_id = '" . $orden['id'] . "' ORDER BY id";
$result_productos = $conn->query($sql_productos);

$productos = [];
if ($result_productos->num_rows > 0) {
    while($row = $result_productos->fetch_assoc()) {
        $row['measurements'] = json_decode($row['measurements'], true);
        $productos[] = $row;
    }
}

$orden['products'] = $productos;

// Obtener pagos
$sql_pagos = "SELECT id, amount, paymentMethod, paymentDate, notes FROM orden_pagos WHERE orden_id = '" . $orden['id'] . "' ORDER BY paymentDate";
$result_pagos = $conn->query($sql_pagos);

$pagos = [];
if ($result_pagos->num_rows > 0) {
    while($row = $result_pagos->fetch_assoc()) {
        $pagos[] = $row;
    }
}

$orden['payments'] = $pagos;

echo json_encode($orden);

$conn->close();
?>
