<?php
// auth_check.php - Middleware para validar token de sesión
// Incluir después de crear la conexión $conn

if (!function_exists('auth_extract_token')) {
    function auth_extract_token(): ?string {
        $headers = function_exists('getallheaders') ? @getallheaders() : [];
        if ($headers) {
            foreach ($headers as $k => $v) {
                $lk = strtolower($k);
                if ($lk === 'authorization' && stripos($v, 'bearer ') === 0) {
                    return trim(substr($v, 7));
                }
                if ($lk === 'x-auth-token' && !empty($v)) {
                    return trim($v);
                }
            }
        }
        if (!empty($_GET['token'])) return trim($_GET['token']);
        if (!empty($_POST['token'])) return trim($_POST['token']);
        return null;
    }
}

if (!function_exists('auth_require_valid_session')) {
    function auth_require_valid_session(mysqli $conn, bool $returnUser = true) {
        $token = auth_extract_token();
        if (!$token) {
            http_response_code(401);
            echo json_encode(['error' => 'Token faltante']);
            exit;
        }
        $sql = "SELECT u.id, u.username, u.role, u.email, s.expires_at FROM user_sessions s JOIN users u ON u.id = s.user_id WHERE s.session_token = ? AND s.expires_at > NOW() LIMIT 1";
        $stmt = $conn->prepare($sql);
        if (!$stmt) {
            http_response_code(500);
            echo json_encode(['error' => 'Error preparando validación']);
            exit;
        }
        $stmt->bind_param('s', $token);
        if (!$stmt->execute()) {
            http_response_code(500);
            echo json_encode(['error' => 'Error ejecutando validación']);
            exit;
        }
        $res = $stmt->get_result();
        $row = $res ? $res->fetch_assoc() : null;
        $stmt->close();
        if (!$row) {
            http_response_code(401);
            echo json_encode(['error' => 'Token inválido o expirado']);
            exit;
        }
        // Actualizar last_seen (no crítico)
        try {
            $up = $conn->prepare("UPDATE user_sessions SET last_seen = NOW() WHERE session_token = ?");
            if ($up) { $up->bind_param('s', $token); $up->execute(); $up->close(); }
        } catch (Throwable $t) { }
        return $returnUser ? $row : true;
    }
}
?>
