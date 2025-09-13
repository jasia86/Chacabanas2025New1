<?php
// logout.php - API para cerrar sesión de usuarios

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
header('Access-Control-Allow-Credentials: true');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    header('Access-Control-Max-Age: 86400');
    http_response_code(200);
    exit(0);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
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

try {
    // Extract token
    $token = trim($data['token'] ?? '');

    if (empty($token)) {
        http_response_code(400);
        echo json_encode(['error' => 'Token de sesión es requerido']);
        exit;
    }

    // Eliminar sesión
    $stmt = $conn->prepare("DELETE FROM user_sessions WHERE session_token = ?");
    if (!$stmt) {
        throw new Exception('Error preparando eliminación de sesión: ' . $conn->error);
    }

    $stmt->bind_param('s', $token);
    $stmt->execute();

    if ($stmt->affected_rows > 0) {
        echo json_encode([
            'success' => true,
            'message' => 'Sesión cerrada exitosamente'
        ]);
    } else {
        http_response_code(404);
        echo json_encode(['error' => 'Sesión no encontrada']);
    }

    $stmt->close();

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Error en logout: ' . $e->getMessage()]);
}

$conn->close();
?>
