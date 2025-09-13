<?php
// Script para configurar completamente la base de datos de usuarios
header('Content-Type: text/plain');

$servername = "localhost";
$username = "root";
$password = "";
$dbname = "chacabanas2025E";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

echo "=== RECREANDO SISTEMA DE USUARIOS ===\n\n";

// Eliminar tablas si existen
echo "1. Eliminando tablas existentes...\n";
$conn->query("DROP TABLE IF EXISTS user_sessions");
$conn->query("DROP TABLE IF EXISTS users");
echo "   ✓ Tablas eliminadas\n\n";

// Crear tabla users
echo "2. Creando tabla users...\n";
$sql_users = "CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    role ENUM('admin', 'manager', 'contabilidad', 'operador') NOT NULL DEFAULT 'operador',
    status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
    last_login DATETIME NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
)";

if ($conn->query($sql_users) === TRUE) {
    echo "   ✓ Tabla users creada\n";
} else {
    echo "   ✗ Error creando tabla users: " . $conn->error . "\n";
}

// Crear tabla user_sessions
echo "3. Creando tabla user_sessions...\n";
$sql_sessions = "CREATE TABLE user_sessions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    session_token VARCHAR(255) UNIQUE NOT NULL,
    ip_address VARCHAR(45),
    user_agent TEXT,
    expires_at DATETIME NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
)";

if ($conn->query($sql_sessions) === TRUE) {
    echo "   ✓ Tabla user_sessions creada\n";
} else {
    echo "   ✗ Error creando tabla user_sessions: " . $conn->error . "\n";
}

// Insertar usuarios con hashes correctos
echo "\n4. Insertando usuarios...\n";

$users = [
    ['username' => 'admin', 'password' => 'admin123', 'email' => 'admin@chacabana.com', 'full_name' => 'Administrador del Sistema', 'role' => 'admin'],
    ['username' => 'manager', 'password' => 'manager123', 'email' => 'manager@chacabana.com', 'full_name' => 'Gerente General', 'role' => 'manager'],
    ['username' => 'contabilidad', 'password' => 'contabilidad123', 'email' => 'contabilidad@chacabana.com', 'full_name' => 'Jefe de Contabilidad', 'role' => 'contabilidad'],
    ['username' => 'operador', 'password' => 'operador123', 'email' => 'operador@chacabana.com', 'full_name' => 'Operador de Sistema', 'role' => 'operador']
];

foreach ($users as $user) {
    $hash = password_hash($user['password'], PASSWORD_DEFAULT);
    echo "   Generando hash para {$user['username']}: " . substr($hash, 0, 20) . "...\n";

    $stmt = $conn->prepare("INSERT INTO users (username, email, password, full_name, role, status) VALUES (?, ?, ?, ?, ?, 'active')");
    $stmt->bind_param("sssss", $user['username'], $user['email'], $hash, $user['full_name'], $user['role']);

    if ($stmt->execute()) {
        echo "   ✓ Usuario {$user['username']} insertado\n";
    } else {
        echo "   ✗ Error insertando {$user['username']}: " . $stmt->error . "\n";
    }
    $stmt->close();
}

// Verificar
echo "\n5. Verificación...\n";
$result = $conn->query("SELECT COUNT(*) as total FROM users");
$row = $result->fetch_assoc();
echo "   ✓ Total de usuarios: " . $row['total'] . "\n";

$result = $conn->query("SELECT username, role FROM users ORDER BY id");
echo "   Usuarios creados:\n";
while ($row = $result->fetch_assoc()) {
    echo "     - {$row['username']} ({$row['role']})\n";
}

echo "\n=== CONFIGURACIÓN COMPLETADA ===\n";
echo "Credenciales de acceso:\n";
echo "• admin / admin123 (Administrador)\n";
echo "• manager / manager123 (Gerente)\n";
echo "• contabilidad / contabilidad123 (Contabilidad)\n";
echo "• operador / operador123 (Operador)\n";

$conn->close();
?>
