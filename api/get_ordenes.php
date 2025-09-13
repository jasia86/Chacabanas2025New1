<?php
// get_ordenes.php - API para obtener lista de órdenes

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

$sql = "SELECT o.id, o.orderCode, o.clientId, o.clientName, o.email, o.clientRnc, o.phone, o.notes, o.deliveryDate, o.total, o.status, o.created_at, c.name as cliente_name
    FROM ordenes o
    LEFT JOIN clientes c ON o.clientId = c.id
    ORDER BY o.created_at DESC, o.id DESC";

$result = $conn->query($sql);

$ordenes = [];
if ($result->num_rows > 0) {
    while($row = $result->fetch_assoc()) {
        // Obtener pagos para esta orden
        $orderId = $row['id'];

        // Usar prepared statement para evitar problemas de SQL injection y caracteres especiales
        $stmt = $conn->prepare("SELECT id, amount, paymentMethod, paymentDate, notes FROM orden_pagos WHERE orden_id = ? ORDER BY paymentDate");
        $stmt->bind_param("i", $orderId);
        $stmt->execute();
        $result_pagos = $stmt->get_result();

        $pagos = [];
        if ($result_pagos->num_rows > 0) {
            while($pago = $result_pagos->fetch_assoc()) {
                $pagos[] = $pago;
            }
        }

        $stmt->close();
        $row['payments'] = $pagos;
        $ordenes[] = $row;
    }
}

echo json_encode($ordenes);

$conn->close();
?>
