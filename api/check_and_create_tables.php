<?php
// check_and_create_tables.php - Verificar y crear tablas necesarias

header('Content-Type: text/html; charset=utf-8');
echo "<h1>Verificación y Creación de Tablas</h1>";
echo "<style>body { font-family: Arial, sans-serif; margin: 20px; } .success { color: green; } .error { color: red; } .warning { color: orange; } .info { color: blue; }</style>";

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

// Verificar tablas existentes
$tables_result = $conn->query("SHOW TABLES");
$existing_tables = [];
if ($tables_result) {
    while($row = $tables_result->fetch_array()) {
        $existing_tables[] = $row[0];
    }
}

echo "<h2>Tablas existentes:</h2>";
echo "<ul>";
foreach ($existing_tables as $table) {
    echo "<li>$table</li>";
}
echo "</ul>";

// Verificar tabla users
if (!in_array('users', $existing_tables)) {
    echo "<h2>Creando tabla users...</h2>";
    $sql = "CREATE TABLE users (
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
        echo "<div class='error'>✗ Error creando tabla users: " . $conn->error . "</div>";
    }
} else {
    echo "<div class='info'>✓ Tabla users ya existe</div>";
}

// Verificar tabla user_sessions
if (!in_array('user_sessions', $existing_tables)) {
    echo "<h2>Creando tabla user_sessions...</h2>";
    $sql = "CREATE TABLE user_sessions (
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
        echo "<div class='error'>✗ Error creando tabla user_sessions: " . $conn->error . "</div>";
    }
} else {
    echo "<div class='info'>✓ Tabla user_sessions ya existe</div>";
}

// Verificar usuarios por defecto
$users_result = $conn->query("SELECT COUNT(*) as count FROM users");
$user_count = $users_result->fetch_assoc()['count'];

if ($user_count == 0) {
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
} else {
    echo "<div class='info'>✓ Ya existen $user_count usuarios en el sistema</div>";
}

// Verificar tablas necesarias para dashboards
$required_tables = [
    'ordenes' => "CREATE TABLE ordenes (
        id INT AUTO_INCREMENT PRIMARY KEY,
        orderCode VARCHAR(50) UNIQUE,
        clientId INT,
        clientName VARCHAR(100),
        email VARCHAR(100),
        clientRnc VARCHAR(20),
        phone VARCHAR(20),
        notes TEXT,
        deliveryDate DATE,
        total DECIMAL(10,2) DEFAULT 0,
        status ENUM('Pendiente', 'En Proceso', 'Completada', 'Cancelada') DEFAULT 'Pendiente',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )",
    'inventario' => "CREATE TABLE inventario (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        sku VARCHAR(50) UNIQUE,
        stock INT DEFAULT 0,
        price DECIMAL(10,2) DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )",
    'clientes' => "CREATE TABLE clientes (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100),
        phone VARCHAR(20),
        rnc VARCHAR(20),
        address TEXT,
        status ENUM('active', 'inactive') DEFAULT 'active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )"
];

echo "<h2>Verificando tablas necesarias para dashboards...</h2>";
foreach ($required_tables as $table_name => $create_sql) {
    if (!in_array($table_name, $existing_tables)) {
        echo "<div class='warning'>Creando tabla $table_name...</div>";
        if ($conn->query($create_sql) === TRUE) {
            echo "<div class='success'>✓ Tabla $table_name creada exitosamente</div>";
        } else {
            echo "<div class='error'>✗ Error creando tabla $table_name: " . $conn->error . "</div>";
        }
    } else {
        echo "<div class='info'>✓ Tabla $table_name ya existe</div>";
    }
}

$conn->close();

echo "<h2>Verificación Completada</h2>";
echo "<div class='success'>El sistema está listo para funcionar.</div>";
echo "<p><a href='../login' target='_blank'>Ir al Login</a></p>";
?>
