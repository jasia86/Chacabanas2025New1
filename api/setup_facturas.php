<?php
// setup_facturas.php - Configurar tablas de facturas
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

$servername = "localhost";
$username = "root";
$password = "";
$dbname = "chacabanas2025E";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode(['error' => 'Conexión a la base de datos fallida: ' . $conn->connect_error]);
    exit;
}

echo json_encode(['message' => 'Conectado a la base de datos exitosamente']);

// Leer y ejecutar el archivo SQL
$sql = file_get_contents('../setup_facturas.sql');

if ($sql === false) {
    http_response_code(500);
    echo json_encode(['error' => 'No se pudo leer el archivo SQL']);
    exit;
}

// Separar las consultas SQL
$queries = array_filter(array_map('trim', explode(';', $sql)));

$executed_queries = 0;
$errors = [];

foreach ($queries as $query) {
    if (!empty($query) && !preg_match('/^--/', $query)) {
        if ($conn->query($query) === TRUE) {
            $executed_queries++;
            echo json_encode(['message' => "Consulta ejecutada: " . substr($query, 0, 50) . '...']);
        } else {
            $errors[] = 'Error en consulta: ' . $conn->error . ' (Query: ' . substr($query, 0, 50) . '...)';
        }
    }
}

if (!empty($errors)) {
    http_response_code(500);
    echo json_encode([
        'error' => 'Errores al ejecutar consultas SQL',
        'errors' => $errors,
        'executed' => $executed_queries
    ]);
} else {
    echo json_encode([
        'success' => true,
        'message' => 'Tablas configuradas exitosamente',
        'executed_queries' => $executed_queries
    ]);
}

$conn->close();
?>
