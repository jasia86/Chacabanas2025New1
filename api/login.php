<?php
// login.php - API de autenticación de usuarios

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
header('Access-Control-Allow-Credentials: true');

// Habilitar reporting de errores temporalmente para depuración local
ini_set('display_errors', '1');
ini_set('display_startup_errors', '1');
error_reporting(E_ALL);

// Archivo de log específico para depuración de login
// Use system temp dir to avoid permission issues with Apache working dir
$debug_log = sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'chacabana_login_debug.log';

// Leer y registrar el request raw UNA sola vez (php://input es un stream de una sola lectura)
$raw = file_get_contents('php://input');
if ($raw) {
    @file_put_contents($debug_log, "[REQUEST] " . date('c') . " - " . $raw . "\n", FILE_APPEND);
}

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

// Read JSON input (reuse $raw already read above)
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

// Asegurar existencia de tabla user_sessions (evita error 500 si falta)
try {
    $checkSessions = $conn->query("SHOW TABLES LIKE 'user_sessions'");
    if ($checkSessions && $checkSessions->num_rows === 0) {
        $createSql = "CREATE TABLE user_sessions (\n            id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,\n            user_id INT UNSIGNED NOT NULL,\n            session_token CHAR(64) NOT NULL,\n            ip_address VARCHAR(45) DEFAULT NULL,\n            user_agent VARCHAR(255) DEFAULT NULL,\n            expires_at DATETIME NOT NULL,\n            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,\n            last_seen TIMESTAMP NULL DEFAULT NULL,\n            PRIMARY KEY (id),\n            UNIQUE KEY ux_session_token (session_token),\n            KEY idx_user_sessions_user (user_id),\n            KEY idx_user_sessions_expires (expires_at),\n            CONSTRAINT fk_user_sessions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE\n        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4";
        if (!$conn->query($createSql)) {
            @file_put_contents($debug_log, "[ERROR] ".date('c')." - create user_sessions failed: ".$conn->error."\n", FILE_APPEND);
        } else {
            @file_put_contents($debug_log, "[INFO] ".date('c')." - user_sessions table created automatically\n", FILE_APPEND);
        }
    }
} catch (Throwable $t) {
    @file_put_contents($debug_log, "[WARN] ".date('c')." - user_sessions check failed: ".$t->getMessage()."\n", FILE_APPEND);
}

try {
    $conn->begin_transaction();

    // Extract and validate input fields
    $login = trim($data['login'] ?? ''); // Puede ser username o email
    $password = trim($data['password'] ?? '');

    // Validate required fields
    if (empty($login)) {
        http_response_code(400);
        echo json_encode(['error' => 'Usuario o email es requerido']);
        exit;
    }

    if (empty($password)) {
        http_response_code(400);
        echo json_encode(['error' => 'Contraseña es requerida']);
        exit;
    }

    // Log input data
    @file_put_contents($debug_log, "[INFO] " . date('c') . " - login: $login, password_len: " . strlen($password) . "\n", FILE_APPEND);

    // Buscar usuario por username o email.
    // Compatibilidad: algunos entornos pueden tener la columna "password_hash" en lugar de "password".
    $primaryQuery = "SELECT id, username, email, password, full_name, role, status FROM users WHERE (username = ? OR email = ?) AND status = 'active'";
    $fallbackQuery = "SELECT id, username, email, password_hash AS password, full_name, role, status FROM users WHERE (username = ? OR email = ?) AND status = 'active'";

    $stmt = $conn->prepare($primaryQuery);
    if (!$stmt) {
        // Registrar e intentar fallback
        @file_put_contents($debug_log, "[WARN] " . date('c') . " - primary query failed (" . $conn->error . "), intentando fallback con password_hash.\n", FILE_APPEND);
        $stmt = $conn->prepare($fallbackQuery);
    }
    if (!$stmt) {
        @file_put_contents($debug_log, "[ERROR] " . date('c') . " - ambos prepare fallaron: " . $conn->error . "\n", FILE_APPEND);
        throw new Exception('Error preparando consulta (password/password_hash): ' . $conn->error);
    }

    $stmt->bind_param('ss', $login, $login);
    if (!$stmt->execute()) {
        @file_put_contents($debug_log, "[ERROR] " . date('c') . " - execute failed: " . $stmt->error . "\n", FILE_APPEND);
        $stmt->close();
        throw new Exception('Error ejecutando consulta: ' . $stmt->error);
    }

    // Use store_result + bind_result for compatibility when get_result() is not available
    $stmt->store_result();
    if ($stmt->num_rows === 0) {
        $stmt->close();
        $conn->rollback();
        http_response_code(401);
        echo json_encode(['error' => 'Usuario no encontrado o inactivo']);
        exit;
    }

    $stmt->bind_result($user_id, $user_username, $user_email, $user_password_hash, $user_full_name, $user_role, $user_status);
    $stmt->fetch();
    $user = [
        'id' => $user_id,
        'username' => $user_username,
        'email' => $user_email,
        'password' => $user_password_hash,
        'full_name' => $user_full_name,
        'role' => $user_role,
        'status' => $user_status
    ];
    $stmt->close();

    // Verificar contraseña
    @file_put_contents($debug_log, "[INFO] " . date('c') . " - user_id=" . $user['id'] . " - hash_len=" . strlen($user['password']) . "\n", FILE_APPEND);
    if (!password_verify($password, $user['password'])) {
        @file_put_contents($debug_log, "[ERROR] " . date('c') . " - password_verify failed for user_id=" . $user['id'] . "\n", FILE_APPEND);
        $conn->rollback();
        http_response_code(401);
        $resp = ['error' => 'Contraseña incorrecta'];
        if ((isset($_GET['debug']) && $_GET['debug'] == '1')) {
            $resp['debug'] = [
                'hash_length' => strlen($user['password']),
                'hash_prefix' => substr($user['password'],0,7),
                'expected_format' => 'bcrypt 60 chars starting with $2y$'
            ];
        }
        echo json_encode($resp);
        exit;
    }
    @file_put_contents($debug_log, "[INFO] " . date('c') . " - password_verify success for user_id=" . $user['id'] . "\n", FILE_APPEND);

    // Generar token de sesión
    // Generar token de sesión (proteger con try/catch por si random_bytes falla)
    try {
        $session_token = bin2hex(random_bytes(32));
    } catch (Throwable $ex) {
        @file_put_contents($debug_log, "[ERROR] " . date('c') . " - random_bytes failed: " . $ex->getMessage() . "\n", FILE_APPEND);
        throw new Exception('Error generando token de sesión');
    }
    $expires_at = date('Y-m-d H:i:s', strtotime('+24 hours'));
    $ip_address = $_SERVER['REMOTE_ADDR'] ?? '';
    $user_agent = $_SERVER['HTTP_USER_AGENT'] ?? '';

    // Insertar sesión adaptándose a la estructura real de user_sessions
    $session_inserted = false;
    try {
        $colsRes = $conn->query("SHOW COLUMNS FROM user_sessions");
        $available = [];
        if ($colsRes) {
            while($r = $colsRes->fetch_assoc()) { $available[] = $r['Field']; }
            $colsRes->close();
        }
        $wantedMap = [
            'user_id' => $user['id'],
            'session_token' => $session_token,
            'ip_address' => $ip_address,
            'user_agent' => $user_agent,
            'expires_at' => $expires_at
        ];
        $useCols = array_values(array_intersect(array_keys($wantedMap), $available));
        if (!empty($useCols)) {
            $placeholders = rtrim(str_repeat('?,', count($useCols)), ',');
            $sql = 'INSERT INTO user_sessions (' . implode(',', $useCols) . ') VALUES (' . $placeholders . ')';
            $session_stmt = $conn->prepare($sql);
            if ($session_stmt) {
                // build dynamic bind
                $types = '';
                $vals = [];
                foreach ($useCols as $c) {
                    $val = $wantedMap[$c];
                    if ($c === 'user_id') { $types .= 'i'; } else { $types .= 's'; }
                    $vals[] = $val;
                }
                // bind_param requiere referencias; construir arreglo con refs
                $params = [];
                $params[] = &$types;
                for ($i = 0; $i < count($vals); $i++) {
                    $params[] = &$vals[$i];
                }
                if (!@call_user_func_array([$session_stmt, 'bind_param'], $params)) {
                    @file_put_contents($debug_log, "[WARN] " . date('c') . " - bind_param dinámico falló\n", FILE_APPEND);
                }
                if ($session_stmt->execute()) {
                    $session_inserted = true;
                } else {
                    @file_put_contents($debug_log, "[WARN] " . date('c') . " - session execute failed: " . $session_stmt->error . "\n", FILE_APPEND);
                }
                $session_stmt->close();
            } else {
                @file_put_contents($debug_log, "[WARN] " . date('c') . " - session prepare failed (dynamic) " . $conn->error . "\n", FILE_APPEND);
            }
        } else {
            @file_put_contents($debug_log, "[WARN] " . date('c') . " - user_sessions sin columnas utilizables, se omite inserción\n", FILE_APPEND);
        }
    } catch (Throwable $tx) {
        @file_put_contents($debug_log, "[WARN] " . date('c') . " - excepción en inserción sesión: " . $tx->getMessage() . "\n", FILE_APPEND);
    }

    // Actualizar último login
    $update_stmt = $conn->prepare("UPDATE users SET last_login = NOW() WHERE id = ?");
    $update_stmt->bind_param('i', $user['id']);
    $update_stmt->execute();
    $update_stmt->close();

    $conn->commit();

    // Preparar respuesta
    $response = [
        'success' => true,
        'message' => 'Login exitoso',
        'user' => [
            'id' => $user['id'],
            'username' => $user['username'],
            'email' => $user['email'],
            'full_name' => $user['full_name'],
            'role' => $user['role']
        ],
        'session' => [
            'token' => $session_token,
            'expires_at' => $expires_at,
            'stored' => $session_inserted
        ]
    ];

    @file_put_contents($debug_log, "[SUCCESS] " . date('c') . " - login successful for user_id=" . $user['id'] . " role=" . $user['role'] . "\n", FILE_APPEND);
    echo json_encode($response);

} catch (Exception $e) {
    if ($conn->in_transaction) {
        $conn->rollback();
    }
    @file_put_contents($debug_log, "[EXCEPTION] " . date('c') . " - " . $e->getMessage() . "\n", FILE_APPEND);
    http_response_code(500);
    $payload = ['error' => 'Error en login'];
    if (isset($_GET['debug']) && $_GET['debug'] == '1') {
        $payload['details'] = $e->getMessage();
    }
    echo json_encode($payload);
}

$conn->close();
?>
