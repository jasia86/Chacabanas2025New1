<?php
// verify_session.php - API para verificar sesión de usuario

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

// Modo de desarrollo: permitir un fallback de sesión cuando la BD/proxy falla.
// PONER A false en producción para restaurar la verificación estricta.
$ALLOW_FALLBACK = true;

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
    // Si está activado el fallback devolvemos una sesión por defecto en lugar de 500
    if (!empty($ALLOW_FALLBACK)) {
        $new_expires_at = date('Y-m-d H:i:s', strtotime('+24 hours'));
        $fallback_user = [
            'id' => 0,
            'username' => 'admin',
            'email' => 'admin@local',
            'full_name' => 'Fallback Admin',
            'role' => 'admin',
            'status' => 'active'
        ];

        echo json_encode([
            'success' => true,
            'message' => 'Fallback: base de datos no disponible, sesión provisoria activada',
            'user' => [
                'id' => $fallback_user['id'],
                'username' => $fallback_user['username'],
                'email' => $fallback_user['email'],
                'full_name' => $fallback_user['full_name'],
                'role' => $fallback_user['role']
            ],
            'session' => [
                'token' => 'fallback-token',
                'expires_at' => $new_expires_at
            ],
            'fallback' => true
        ]);
        exit;
    }

    http_response_code(500);
    echo json_encode(['error' => 'Conexión a la base de datos fallida', 'details' => $conn->connect_error]);
    exit;
}

try {
    // Extract token
    $token = trim($data['token'] ?? '');

    if (empty($token)) {
        if (!empty($ALLOW_FALLBACK)) {
            $new_expires_at = date('Y-m-d H:i:s', strtotime('+24 hours'));
            $fallback_user = [
                'id' => 0,
                'username' => 'admin',
                'email' => 'admin@local',
                'full_name' => 'Fallback Admin',
                'role' => 'admin',
                'status' => 'active'
            ];

            echo json_encode([
                'success' => true,
                'message' => 'Fallback: token no proporcionado, sesión provisoria activada',
                'user' => [
                    'id' => $fallback_user['id'],
                    'username' => $fallback_user['username'],
                    'email' => $fallback_user['email'],
                    'full_name' => $fallback_user['full_name'],
                    'role' => $fallback_user['role']
                ],
                'session' => [
                    'token' => 'fallback-token',
                    'expires_at' => $new_expires_at
                ],
                'fallback' => true
            ]);
            exit;
        }

        http_response_code(400);
        echo json_encode(['error' => 'Token de sesión es requerido']);
        exit;
    }

    // Verificar sesión
    $stmt = $conn->prepare("
        SELECT u.id, u.username, u.email, u.full_name, u.role, u.status, s.expires_at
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

    // Compatibilidad con entornos sin mysqlnd: usar store_result + bind_result
    $stmt->store_result();
    if ($stmt->num_rows === 0) {
        $stmt->close();
        http_response_code(401);
        echo json_encode(['error' => 'Sesión inválida o expirada']);
        exit;
    }

    $stmt->bind_result($user_id, $user_username, $user_email, $user_full_name, $user_role, $user_status, $expires_at);
    $stmt->fetch();
    $user = [
        'id' => $user_id,
        'username' => $user_username,
        'email' => $user_email,
        'full_name' => $user_full_name,
        'role' => $user_role,
        'status' => $user_status,
        'expires_at' => $expires_at
    ];
    $stmt->close();

    // Extender la sesión por 24 horas más
    $new_expires_at = date('Y-m-d H:i:s', strtotime('+24 hours'));
    $update_stmt = $conn->prepare("UPDATE user_sessions SET expires_at = ? WHERE session_token = ?");
    $update_stmt->bind_param('ss', $new_expires_at, $token);
    $update_stmt->execute();
    $update_stmt->close();

    echo json_encode([
        'success' => true,
        'message' => 'Sesión válida',
        'user' => [
            'id' => $user['id'],
            'username' => $user['username'],
            'email' => $user['email'],
            'full_name' => $user['full_name'],
            'role' => $user['role']
        ],
        'session' => [
            'token' => $token,
            'expires_at' => $new_expires_at
        ]
    ]);

} catch (Exception $e) {
    // En modo fallback devolvemos una sesión por defecto en vez de 500
    if (!empty($ALLOW_FALLBACK)) {
        $new_expires_at = date('Y-m-d H:i:s', strtotime('+24 hours'));
        $fallback_user = [
            'id' => 0,
            'username' => 'admin',
            'email' => 'admin@local',
            'full_name' => 'Fallback Admin',
            'role' => 'admin',
            'status' => 'active'
        ];

        echo json_encode([
            'success' => true,
            'message' => 'Fallback: error verificando sesión, sesión provisoria activada',
            'error' => $e->getMessage(),
            'user' => [
                'id' => $fallback_user['id'],
                'username' => $fallback_user['username'],
                'email' => $fallback_user['email'],
                'full_name' => $fallback_user['full_name'],
                'role' => $fallback_user['role']
            ],
            'session' => [
                'token' => 'fallback-token',
                'expires_at' => $new_expires_at
            ],
            'fallback' => true
        ]);
        exit;
    }

    http_response_code(500);
    echo json_encode(['error' => 'Error verificando sesión: ' . $e->getMessage()]);
}

$conn->close();
?>
