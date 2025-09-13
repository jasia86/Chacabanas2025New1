<?php
// get_clients.php - API para obtener lista de clientes

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
header('Access-Control-Allow-Credentials: true');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    header('Access-Control-Max-Age: 86400');
    http_response_code(200);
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
    echo json_encode(['error' => 'Conexión a la base de datos fallida', 'details' => $conn->connect_error]);
    exit;
}

require_once __DIR__ . '/auth_check.php';
$authUser = auth_require_valid_session($conn);

try {
    // Verificar si existe el campo status
    $check_status = $conn->query("SHOW COLUMNS FROM clientes LIKE 'status'");
    $has_status = $check_status->num_rows > 0;

    if ($has_status) {
        $sql = "SELECT id, name, email, phone, company, rnc, address, description, status, created_at FROM clientes ORDER BY created_at DESC";
    } else {
        $sql = "SELECT id, name, email, phone, company, rnc, address, description, created_at FROM clientes ORDER BY created_at DESC";
    }

    $stmt = $conn->prepare($sql);
    if (!$stmt) {
        throw new Exception('Error preparando consulta: ' . $conn->error);
    }

    $stmt->execute();
    $result = $stmt->get_result();

    $clientes = [];
    while ($row = $result->fetch_assoc()) {
        $clientes[] = $row;
    }

    $stmt->close();

    echo json_encode($clientes);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Error obteniendo clientes: ' . $e->getMessage()]);
}

$conn->close();
?>
