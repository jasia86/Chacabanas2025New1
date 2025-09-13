<?php
// get_users.php - API para obtener lista de usuarios (solo admin)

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

try {
    // Verificar autenticación (token en header)
    $headers = getallheaders();
    $auth_header = $headers['Authorization'] ?? '';
    $token = '';

    if (preg_match('/Bearer\s+(.*)$/i', $auth_header, $matches)) {
        $token = $matches[1];
    }

    if (empty($token)) {
        http_response_code(401);
        echo json_encode(['error' => 'Token de autenticación requerido']);
        exit;
    }

    // Verificar sesión y rol
    $stmt = $conn->prepare("
        SELECT u.role
        FROM user_sessions s
        JOIN users u ON s.user_id = u.id
        WHERE s.session_token = ? AND s.expires_at > NOW() AND u.status = 'active'
    ");

    if (!$stmt) {
        throw new Exception('Error preparando verificación de sesión: ' . $conn->error);
    }

    $stmt->bind_param('s', $token);
    if (!$stmt->execute()) {
        throw new Exception('Error ejecutando verificación de sesión: ' . $stmt->error);
    }

    $stmt->store_result();
    if ($stmt->num_rows === 0) {
        $stmt->close();
        http_response_code(401);
        echo json_encode(['error' => 'Sesión inválida']);
        exit;
    }

    $stmt->bind_result($user_role);
    $stmt->fetch();
    $user = ['role' => $user_role];
    $stmt->close();

    // Solo admin puede ver la lista de usuarios
    if ($user['role'] !== 'admin') {
        http_response_code(403);
        echo json_encode(['error' => 'Acceso denegado. Solo administradores pueden ver usuarios.']);
        exit;
    }

    // Obtener lista de usuarios
    $users_stmt = $conn->prepare("
        SELECT id, username, email, full_name, role, status, last_login, created_at
        FROM users
        ORDER BY created_at DESC
    ");

    if (!$users_stmt) {
        throw new Exception('Error preparando consulta de usuarios: ' . $conn->error);
    }

    $users_stmt->execute();
    $users_stmt->store_result();

    // Bind result columns and fetch in a loop
    $users = [];
    $users_stmt->bind_result($u_id, $u_username, $u_email, $u_full_name, $u_role, $u_status, $u_last_login, $u_created_at);
    while ($users_stmt->fetch()) {
        $users[] = [
            'id' => $u_id,
            'username' => $u_username,
            'email' => $u_email,
            'full_name' => $u_full_name,
            'role' => $u_role,
            'status' => $u_status,
            'last_login' => $u_last_login,
            'created_at' => $u_created_at
        ];
    }

    $users_stmt->close();

    echo json_encode([
        'success' => true,
        'users' => $users
    ]);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Error obteniendo usuarios: ' . $e->getMessage()]);
}

$conn->close();
?>
