<?php
// update_client.php - API para actualizar un cliente

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, PUT, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
header('Access-Control-Allow-Credentials: true');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    header('Access-Control-Max-Age: 86400');
    http_response_code(200);
    exit(0);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST' && $_SERVER['REQUEST_METHOD'] !== 'PUT') {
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

// Get client ID
$id = $_GET['id'] ?? $data['id'] ?? null;
if (!$id || !is_numeric($id)) {
    http_response_code(400);
    echo json_encode(['error' => 'ID del cliente requerido y debe ser numérico']);
    exit;
}

$id = intval($id);

// Extract and validate input fields
$name = trim($data['name'] ?? '');
$email = trim($data['email'] ?? '');
$phone = trim($data['phone'] ?? '');
$company = trim($data['company'] ?? '');
$rnc = trim($data['rnc'] ?? '');
$address = trim($data['address'] ?? '');
$description = trim($data['description'] ?? '');

// Validate required fields
if (empty($name)) {
    http_response_code(400);
    echo json_encode(['error' => 'El nombre es requerido']);
    exit;
}

if (empty($email)) {
    http_response_code(400);
    echo json_encode(['error' => 'El email es requerido']);
    exit;
}

// Validate email format
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(['error' => 'Formato de email inválido']);
    exit;
}

try {
    $conn->begin_transaction();

    // Check if email already exists in another client
    $check_stmt = $conn->prepare("SELECT id FROM clientes WHERE email = ? AND id != ?");
    if (!$check_stmt) {
        throw new Exception('Error preparando verificación de email: ' . $conn->error);
    }
    $check_stmt->bind_param('si', $email, $id);
    $check_stmt->execute();
    $result = $check_stmt->get_result();
    if ($result->num_rows > 0) {
        $check_stmt->close();
        $conn->rollback();
        http_response_code(409);
        echo json_encode(['error' => 'El email ya existe en otro cliente']);
        exit;
    }
    $check_stmt->close();

    // Update client
    $sql = "UPDATE clientes SET 
            name = ?, 
            email = ?, 
            phone = ?, 
            company = ?, 
            rnc = ?, 
            address = ?, 
            description = ? 
            WHERE id = ?";

    $stmt = $conn->prepare($sql);
    if (!$stmt) {
        throw new Exception('Error preparando actualización: ' . $conn->error);
    }

    $stmt->bind_param('sssssssi', $name, $email, $phone, $company, $rnc, $address, $description, $id);

    if (!$stmt->execute()) {
        throw new Exception('Error ejecutando actualización: ' . $stmt->error);
    }

    if ($stmt->affected_rows > 0) {
        $conn->commit();
        echo json_encode([
            'success' => true,
            'message' => 'Cliente actualizado exitosamente',
            'data' => [
                'id' => $id,
                'name' => $name,
                'email' => $email,
                'phone' => $phone,
                'company' => $company,
                'rnc' => $rnc,
                'address' => $address,
                'description' => $description
            ]
        ]);
    } else {
        $conn->rollback();
        http_response_code(404);
        echo json_encode(['error' => 'Cliente no encontrado o no se realizaron cambios']);
    }

    $stmt->close();

} catch (Exception $e) {
    if ($conn->in_transaction) {
        $conn->rollback();
    }
    http_response_code(500);
    echo json_encode(['error' => 'Error actualizando cliente: ' . $e->getMessage()]);
}

$conn->close();
?>
