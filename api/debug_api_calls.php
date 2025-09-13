<?php
// debug_api_calls.php - Script para capturar y debuggear llamadas a la API

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
header('Access-Control-Allow-Credentials: true');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

// Log de la solicitud
$logFile = __DIR__ . '/api_debug.log';
$timestamp = date('Y-m-d H:i:s');
$method = $_SERVER['REQUEST_METHOD'];
$uri = $_SERVER['REQUEST_URI'];

$logEntry = "[$timestamp] $method $uri\n";
$logEntry .= "Headers:\n";
foreach (getallheaders() as $name => $value) {
    $logEntry .= "  $name: $value\n";
}

if ($method === 'POST') {
    $rawInput = file_get_contents('php://input');
    $logEntry .= "Raw POST data:\n$rawInput\n";

    $jsonData = json_decode($rawInput, true);
    if (json_last_error() === JSON_ERROR_NONE) {
        $logEntry .= "Parsed JSON data:\n" . json_encode($jsonData, JSON_PRETTY_PRINT) . "\n";
    } else {
        $logEntry .= "JSON parse error: " . json_last_error_msg() . "\n";
    }
}

$logEntry .= str_repeat("-", 50) . "\n";

// Guardar el log
file_put_contents($logFile, $logEntry, FILE_APPEND);

// Responder como si fuera la API real
$servername = "localhost";
$username = "root";
$password = "";
$dbname = "chacabanas2025E";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    echo json_encode(['error' => 'Conexión a la base de datos fallida: ' . $conn->connect_error]);
    exit;
}

if ($method === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);

    if (!$data) {
        echo json_encode(['error' => 'Datos inválidos', 'debug' => 'No se pudo parsear JSON']);
        exit;
    }

    // Procesar como la API real pero con más debug
    $fecha_emision = $conn->real_escape_string($data['fecha_emision'] ?? '');
    $numero_factura = $conn->real_escape_string($data['numero_factura'] ?? '');
    $cliente_id = intval($data['cliente_id'] ?? 0);

    $debug = [
        'received_data' => $data,
        'processed_values' => [
            'fecha_emision' => $fecha_emision,
            'numero_factura' => $numero_factura,
            'cliente_id' => $cliente_id,
            'lineas_count' => count($data['lineas'] ?? [])
        ]
    ];

    // Validaciones básicas
    if (empty($fecha_emision) || empty($numero_factura)) {
        echo json_encode([
            'error' => 'Fecha de emisión y número de factura son requeridos',
            'debug' => $debug
        ]);
        exit;
    }

    // Verificar cliente
    if ($cliente_id > 0) {
        $check_client = $conn->query("SELECT id FROM clientes WHERE id = $cliente_id");
        if ($check_client->num_rows == 0) {
            echo json_encode([
                'error' => 'Cliente no encontrado',
                'debug' => $debug
            ]);
            exit;
        }
    }

    // Simular creación exitosa
    echo json_encode([
        'success' => true,
        'id' => rand(1000, 9999),
        'message' => 'Factura creada exitosamente (DEBUG MODE)',
        'debug' => $debug
    ]);

} else {
    echo json_encode([
        'error' => 'Método no permitido',
        'method' => $method,
        'timestamp' => $timestamp
    ]);
}

$conn->close();
?>
