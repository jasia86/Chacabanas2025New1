<?php
// test_db.php - Verificar conexión a base de datos y existencia de tablas

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

$servername = "localhost";
$username = "root";
$password = "";
$dbname = "chacabanas2025E";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode([
        'error' => 'Conexión a la base de datos fallida',
        'details' => $conn->connect_error
    ]);
    exit;
}

$results = [];

// Verificar tablas existentes
$tables_result = $conn->query("SHOW TABLES");
$tables = [];
if ($tables_result) {
    while($row = $tables_result->fetch_array()) {
        $tables[] = $row[0];
    }
}
$results['tables'] = $tables;

// Verificar tabla users (CRÍTICA para el sistema de roles)
if (in_array('users', $tables)) {
    $users_result = $conn->query("SELECT COUNT(*) as count FROM users");
    $users_count = $users_result->fetch_assoc()['count'];
    $results['users_count'] = $users_count;

    // Verificar estructura de users
    $columns_result = $conn->query("DESCRIBE users");
    $columns = [];
    if ($columns_result) {
        while($row = $columns_result->fetch_assoc()) {
            $columns[] = $row;
        }
    }
    $results['users_columns'] = $columns;
} else {
    $results['users_error'] = 'Tabla users no existe - SISTEMA DE ROLES NO FUNCIONARÁ';
}

// Verificar tabla user_sessions
if (in_array('user_sessions', $tables)) {
    $sessions_result = $conn->query("SELECT COUNT(*) as count FROM user_sessions");
    $sessions_count = $sessions_result->fetch_assoc()['count'];
    $results['sessions_count'] = $sessions_count;
} else {
    $results['sessions_error'] = 'Tabla user_sessions no existe - LOGIN NO FUNCIONARÁ';
}

// Verificar otras tablas necesarias para los dashboards
$required_tables = ['ordenes', 'inventario', 'clientes'];
foreach ($required_tables as $table) {
    if (!in_array($table, $tables)) {
        $results['missing_tables'][] = $table;
    } else {
        // Verificar si tienen datos
        $count_result = $conn->query("SELECT COUNT(*) as count FROM $table");
        if ($count_result) {
            $count = $count_result->fetch_assoc()['count'];
            $results["{$table}_count"] = $count;
        }
    }
}

// Verificar PHP y configuración
$results['php_version'] = phpversion();
$results['server_software'] = $_SERVER['SERVER_SOFTWARE'] ?? 'Unknown';

$results['status'] = 'success';
$results['timestamp'] = date('Y-m-d H:i:s');

echo json_encode($results, JSON_PRETTY_PRINT);

$conn->close();
?>
