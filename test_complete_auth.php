<?php
// Script de prueba completo del sistema de autenticación
header('Content-Type: text/plain');

$servername = "localhost";
$username = "root";
$password = "";
$dbname = "chacabanas2025E";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

echo "=== PRUEBA COMPLETA DEL SISTEMA DE AUTENTICACIÓN ===\n\n";

// 1. Verificar tablas
echo "1. Verificando tablas...\n";
$result = $conn->query("SHOW TABLES LIKE 'users'");
if ($result->num_rows > 0) {
    echo "   ✓ Tabla 'users' existe\n";
} else {
    echo "   ✗ Tabla 'users' no existe\n";
}

$result = $conn->query("SHOW TABLES LIKE 'user_sessions'");
if ($result->num_rows > 0) {
    echo "   ✓ Tabla 'user_sessions' existe\n";
} else {
    echo "   ✗ Tabla 'user_sessions' no existe\n";
}

// 2. Verificar usuarios
echo "\n2. Verificando usuarios...\n";
$result = $conn->query("SELECT id, username, email, role, status FROM users ORDER BY id");
if ($result->num_rows > 0) {
    echo "   Usuarios encontrados:\n";
    while ($row = $result->fetch_assoc()) {
        echo "     - ID: {$row['id']}, Username: {$row['username']}, Role: {$row['role']}, Status: {$row['status']}\n";
    }
} else {
    echo "   ✗ No se encontraron usuarios\n";
}

// 3. Probar verificación de contraseñas
echo "\n3. Probando verificación de contraseñas...\n";

$test_users = [
    ['username' => 'admin', 'password' => 'admin123'],
    ['username' => 'manager', 'password' => 'manager123'],
    ['username' => 'contabilidad', 'password' => 'contabilidad123'],
    ['username' => 'operador', 'password' => 'operador123']
];

foreach ($test_users as $test_user) {
    $stmt = $conn->prepare("SELECT password FROM users WHERE username = ?");
    $stmt->bind_param("s", $test_user['username']);
    $stmt->execute();
    $stmt->bind_result($hash);
    $stmt->fetch();

    if ($hash) {
        $verify = password_verify($test_user['password'], $hash);
        echo "   {$test_user['username']}: " . ($verify ? "✓ CORRECTO" : "✗ INCORRECTO") . "\n";
    } else {
        echo "   {$test_user['username']}: ✗ Usuario no encontrado\n";
    }
    $stmt->close();
}

// 4. Probar login completo (simular API)
echo "\n4. Probando login completo...\n";

function test_login($login_username, $login_password) {
    global $conn;

    $stmt = $conn->prepare("SELECT id, username, email, password, full_name, role, status FROM users WHERE username = ? AND status = 'active'");
    $stmt->bind_param('s', $login_username);
    $stmt->execute();
    $stmt->store_result();

    if ($stmt->num_rows === 0) {
        return "Usuario no encontrado";
    }

    $stmt->bind_result($user_id, $user_username, $user_email, $user_password_hash, $user_full_name, $user_role, $user_status);
    $stmt->fetch();

    if (!password_verify($login_password, $user_password_hash)) {
        return "Contraseña incorrecta";
    }

    // Generar token de sesión
    $session_token = bin2hex(random_bytes(32));
    $expires_at = date('Y-m-d H:i:s', strtotime('+24 hours'));

    // Insertar sesión
    $session_stmt = $conn->prepare("INSERT INTO user_sessions (user_id, session_token, expires_at) VALUES (?, ?, ?)");
    $session_stmt->bind_param('iss', $user_id, $session_token, $expires_at);
    $session_stmt->execute();
    $session_stmt->close();

    $stmt->close();

    return "Login exitoso - Token: " . substr($session_token, 0, 20) . "...";
}

foreach ($test_users as $test_user) {
    $result = test_login($test_user['username'], $test_user['password']);
    echo "   {$test_user['username']}: $result\n";
}

echo "\n=== PRUEBA COMPLETADA ===\n";
echo "Si todos los tests pasaron, el sistema está funcionando correctamente.\n";

$conn->close();
?>
