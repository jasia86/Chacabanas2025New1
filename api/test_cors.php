<?php
header('Content-Type: application/json');
// Allow local dev ports (5182, 5183) and no-port localhost
// Robust CORS: allow local dev origins and echo Origin when safe
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (preg_match('#^https?://localhost(:518[23])?$#', $origin)) {
    header("Access-Control-Allow-Origin: $origin");
} else {
    header('Access-Control-Allow-Origin: *');
}
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

echo json_encode(['success' => true, 'message' => 'API funcionando correctamente']);
?>
