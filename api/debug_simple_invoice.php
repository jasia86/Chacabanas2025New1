<?php
// debug_simple_invoice.php - Debug de la API de facturas
error_reporting(E_ALL);
ini_set('display_errors', 1);

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5183');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit(0);
}

try {
    // Log de inicio
    error_log("DEBUG: Iniciando API de facturas");
    
    // Verificar método
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        throw new Exception('Método no permitido: ' . $_SERVER['REQUEST_METHOD']);
    }
    
    // Leer datos de entrada
    $input = file_get_contents('php://input');
    error_log("DEBUG: Input recibido: " . $input);
    
    if (empty($input)) {
        throw new Exception('No se recibieron datos');
    }
    
    $data = json_decode($input, true);
    if (json_last_error() !== JSON_ERROR_NONE) {
        throw new Exception('Error al decodificar JSON: ' . json_last_error_msg());
    }
    
    error_log("DEBUG: Datos decodificados: " . print_r($data, true));
    
    // Verificar conexión a BD
    try {
        $pdo = new PDO('mysql:host=localhost;dbname=chacabanas2025E', 'root', '');
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        error_log("DEBUG: Conexión a BD exitosa");
    } catch (PDOException $e) {
        throw new Exception('Error de conexión BD: ' . $e->getMessage());
    }
    
    // Validaciones básicas
    if (empty($data['numero_factura'])) {
        throw new Exception('Número de factura requerido');
    }
    
    if (empty($data['cliente_nombre'])) {
        throw new Exception('Nombre de cliente requerido');
    }
    
    if (empty($data['items']) || !is_array($data['items'])) {
        throw new Exception('Items de factura requeridos');
    }
    
    // Calcular totales
    $subtotal = 0;
    foreach ($data['items'] as $item) {
        if (!isset($item['qty']) || !isset($item['price'])) {
            throw new Exception('Item inválido: qty y price requeridos');
        }
        $subtotal += floatval($item['qty']) * floatval($item['price']);
    }
    
    $itbis = isset($data['apply_itbis']) && $data['apply_itbis'] ? $subtotal * 0.18 : 0;
    $total = $subtotal + $itbis;
    
    error_log("DEBUG: Subtotal: $subtotal, ITBIS: $itbis, Total: $total");
    
    // Respuesta de éxito
    echo json_encode([
        'success' => true,
        'message' => 'API funcionando correctamente (modo debug)',
        'debug_info' => [
            'input_size' => strlen($input),
            'decoded_data' => $data,
            'calculated_totals' => [
                'subtotal' => $subtotal,
                'itbis' => $itbis,
                'total' => $total
            ],
            'server_info' => [
                'method' => $_SERVER['REQUEST_METHOD'],
                'content_type' => $_SERVER['CONTENT_TYPE'] ?? 'N/A',
                'php_version' => PHP_VERSION
            ]
        ]
    ]);
    
} catch (Exception $e) {
    error_log("DEBUG ERROR: " . $e->getMessage());
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage(),
        'debug_trace' => $e->getTraceAsString()
    ]);
}
?>
