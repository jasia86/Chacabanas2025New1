<?php
// cors_handler.php - Dedicated CORS handler for React app

// Prevent any output before headers
ob_start();
error_reporting(0);
ini_set('display_errors', 0);

// Set comprehensive CORS headers
header('Access-Control-Allow-Origin: http://localhost:5183');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS, PATCH');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With, Accept, Origin');
header('Access-Control-Allow-Credentials: true');
header('Access-Control-Max-Age: 86400');

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    ob_end_clean();
    exit(0);
}

// Get the target endpoint from query parameter
$target = $_GET['target'] ?? '';
if (empty($target)) {
    header('Content-Type: application/json');
    http_response_code(400);
    ob_end_clean();
    echo json_encode(['error' => 'Target endpoint required']);
    exit;
}

// Map target to actual file
$endpoints = [
    'create_factura' => __DIR__ . '/create_factura.php',
    'get_orden' => __DIR__ . '/get_orden.php',
    'create_pago' => __DIR__ . '/create_pago.php',
    'update_orden' => __DIR__ . '/update_orden.php'
];

if (!isset($endpoints[$target])) {
    header('Content-Type: application/json');
    http_response_code(404);
    ob_end_clean();
    echo json_encode(['error' => 'Endpoint not found']);
    exit;
}

$targetFile = $endpoints[$target];

// Forward the request to the target file
$method = $_SERVER['REQUEST_METHOD'];
$input = file_get_contents('php://input');

// Set up environment for the target script
$_SERVER['REQUEST_METHOD'] = $method;
if ($method === 'POST' || $method === 'PUT' || $method === 'PATCH') {
    // Restore input for the target script
    $GLOBALS['HTTP_RAW_POST_DATA'] = $input;
}

// Clear current output buffer and start fresh
ob_end_clean();
ob_start();

// Include the target file
include $targetFile;

// Get the output and send it
$output = ob_get_contents();
ob_end_clean();

// Make sure content type is set
if (!headers_sent()) {
    header('Content-Type: application/json');
}

echo $output;
?>
