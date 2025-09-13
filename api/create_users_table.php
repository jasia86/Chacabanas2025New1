<?php
// create_users_table.php - Crear tabla de usuarios con sistema de roles

header('Content-Type: text/html; charset=utf-8');
echo "<h1>Creando Sistema de Usuarios y Roles</h1>";
echo "<style>body { font-family: Arial, sans-serif; margin: 20px; } .success { color: green; } .error { color: red; } .info { color: blue; }</style>";

// Configuración de la base de datos
$servername = "localhost";
$username = "root";
$password = "";
$dbname = "chacabanas2025E";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    die("<div class='error'>Error de conexión: " . $conn->connect_error . "</div>");
}

echo "<div class='success'>✓ Conexión a la base de datos exitosa</div>";

// Crear tabla de usuarios
echo "<h2>Creando tabla de usuarios...</h2>";
$sql = "CREATE TABLE IF NOT EXISTS users (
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

if ($conn->query($sql) === TRUE) {
    echo "<div class='success'>✓ Tabla users creada exitosamente</div>";
} else {
    echo "<div class='error'>✗ Error creando tabla: " . $conn->error . "</div>";
}

// Crear tabla de sesiones
echo "<h2>Creando tabla de sesiones...</h2>";
$sql = "CREATE TABLE IF NOT EXISTS user_sessions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    session_token VARCHAR(255) UNIQUE NOT NULL,
    ip_address VARCHAR(45),
    user_agent TEXT,
    expires_at DATETIME NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
)";

if ($conn->query($sql) === TRUE) {
    echo "<div class='success'>✓ Tabla user_sessions creada exitosamente</div>";
} else {
    echo "<div class='error'>✗ Error creando tabla de sesiones: " . $conn->error . "</div>";
}

// Insertar usuarios por defecto
echo "<h2>Insertando usuarios por defecto...</h2>";

$default_users = [
    [
        'username' => 'admin',
        'email' => 'admin@chacabana.com',
        'password' => password_hash('admin123', PASSWORD_DEFAULT),
        'full_name' => 'Administrador del Sistema',
        'role' => 'admin'
    ],
    [
        'username' => 'manager',
        'email' => 'manager@chacabana.com',
        'password' => password_hash('manager123', PASSWORD_DEFAULT),
        'full_name' => 'Gerente General',
        'role' => 'manager'
    ],
    [
        'username' => 'contabilidad',
        'email' => 'contabilidad@chacabana.com',
        'password' => password_hash('contabilidad123', PASSWORD_DEFAULT),
        'full_name' => 'Jefe de Contabilidad',
        'role' => 'contabilidad'
    ],
    [
        'username' => 'operador',
        'email' => 'operador@chacabana.com',
        'password' => password_hash('operador123', PASSWORD_DEFAULT),
        'full_name' => 'Operador de Sistema',
        'role' => 'operador'
    ]
];

$inserted = 0;
foreach ($default_users as $user) {
    $stmt = $conn->prepare("INSERT IGNORE INTO users (username, email, password, full_name, role) VALUES (?, ?, ?, ?, ?)");
    $stmt->bind_param("sssss", $user['username'], $user['email'], $user['password'], $user['full_name'], $user['role']);

    if ($stmt->execute()) {
        $inserted++;
        echo "<div class='success'>✓ Usuario {$user['username']} ({$user['role']}) creado</div>";
    } else {
        echo "<div class='error'>✗ Error creando usuario {$user['username']}: " . $stmt->error . "</div>";
    }
    $stmt->close();
}

echo "<div class='info'>Total de usuarios creados: $inserted</div>";

// Mostrar resumen
echo "<h2>Resumen del Sistema de Roles</h2>";
echo "<div class='info'><strong>Roles disponibles:</strong></div>";
echo "<ul>";
echo "<li><strong>Admin:</strong> Acceso completo a todas las funciones del sistema</li>";
echo "<li><strong>Manager:</strong> Acceso a gestión de clientes, inventario y reportes</li>";
echo "<li><strong>Contabilidad:</strong> Acceso a facturas, pagos y reportes financieros</li>";
echo "<li><strong>Operador:</strong> Acceso limitado a operaciones básicas</li>";
echo "</ul>";

echo "<h2>Credenciales de Acceso</h2>";
echo "<table border='1' style='border-collapse: collapse; margin: 20px 0;'>";
echo "<tr><th>Usuario</th><th>Email</th><th>Contraseña</th><th>Rol</th></tr>";
foreach ($default_users as $user) {
    echo "<tr>";
    echo "<td>{$user['username']}</td>";
    echo "<td>{$user['email']}</td>";
    echo "<td>{$user['username']}123</td>";
    echo "<td>{$user['role']}</td>";
    echo "</tr>";
}
echo "</table>";

$conn->close();

echo "<h2>Sistema de Usuarios Creado</h2>";
echo "<div class='success'>El sistema de autenticación con roles ha sido configurado exitosamente.</div>";
?></content>
<parameter name="filePath">c:\xampp\htdocs\Web Chacabana 2\api\create_users_table.php
