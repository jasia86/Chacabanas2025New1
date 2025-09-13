<?php
// create_inventario.php - API para crear un producto en inventario

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
header('Access-Control-Allow-Credentials: true');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    header('Access-Control-Max-Age: 86400');
    http_response_code(200);
    exit(0);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Método no permitido']);
    exit;
}

// Read JSON input
$raw = file_get_contents('php://input');
$data = json_decode($raw, true);
if (!is_array($data)) {
    http_response_code(400);
    echo json_encode(['error' => 'JSON inválido o no enviado']);
    exit;
}

$servername = "localhost";
$username = "root";
$password = "";
$dbname = "chacabanas2025E";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode(['error' => 'Conexión a la base de datos fallida', 'details' => $conn->connect_error]);
    exit;
}

// Extract and validate input fields
$name = trim($data['name'] ?? '');
$sku = trim($data['sku'] ?? '');
$stock = isset($data['stock']) ? intval($data['stock']) : 0;
$price = isset($data['price']) ? floatval($data['price']) : null;

if (empty($name)) {
    http_response_code(400);
    echo json_encode(['error' => 'El nombre del producto es requerido']);
    exit;
}

if ($stock < 0) {
    http_response_code(400);
    echo json_encode(['error' => 'El stock no puede ser negativo']);
    exit;
}

try {
    $conn->begin_transaction();

    // Check if SKU already exists (only if SKU is provided)
    if (!empty($sku)) {
        $check_stmt = $conn->prepare("SELECT id FROM inventario WHERE sku = ?");
        if (!$check_stmt) {
            throw new Exception('Error preparando verificación de SKU: ' . $conn->error);
        }
        $check_stmt->bind_param('s', $sku);
        $check_stmt->execute();
        $result = $check_stmt->get_result();
        if ($result->num_rows > 0) {
            $check_stmt->close();
            $conn->rollback();
            http_response_code(409);
            echo json_encode(['error' => 'El SKU ya existe']);
            exit;
        }
        $check_stmt->close();
    }

    // Check if price column exists
    $columns_result = $conn->query("SHOW COLUMNS FROM inventario LIKE 'price'");
    $has_price = $columns_result && $columns_result->num_rows > 0;

    // Build SQL query dynamically
    if ($has_price && $price !== null) {
        $sql = "INSERT INTO inventario (name, sku, stock, price, created_at) VALUES (?, ?, ?, ?, NOW())";
        $stmt = $conn->prepare($sql);
        if (!$stmt) {
            throw new Exception('Error preparando inserción con precio: ' . $conn->error);
        }
        $stmt->bind_param('ssid', $name, $sku, $stock, $price);
    } else {
        $sql = "INSERT INTO inventario (name, sku, stock, created_at) VALUES (?, ?, ?, NOW())";
        $stmt = $conn->prepare($sql);
        if (!$stmt) {
            throw new Exception('Error preparando inserción: ' . $conn->error);
        }
        $stmt->bind_param('ssi', $name, $sku, $stock);
    }

    if (!$stmt->execute()) {
        throw new Exception('Error ejecutando inserción: ' . $stmt->error);
    }

    $new_id = $conn->insert_id;
    $stmt->close();

    $conn->commit();

    $response = [
        'success' => true,
        'id' => $new_id,
        'message' => 'Producto creado exitosamente',
        'data' => [
            'id' => $new_id,
            'name' => $name,
            'sku' => $sku,
            'stock' => $stock
        ]
    ];

    if ($has_price && $price !== null) {
        $response['data']['price'] = $price;
    }

    echo json_encode($response);

} catch (Exception $e) {
    if ($conn->in_transaction) {
        $conn->rollback();
    }
    http_response_code(500);
    echo json_encode(['error' => 'Error creando producto: ' . $e->getMessage()]);
}

$conn->close();
?>
