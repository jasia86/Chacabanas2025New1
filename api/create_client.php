<?php
// create_client.php - API para crear un nuevo cliente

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

    // Verificar si existe el campo status
    $check_status = $conn->query("SHOW COLUMNS FROM clientes LIKE 'status'");
    $has_status = $check_status->num_rows > 0;

    // Check if email already exists
    $check_stmt = $conn->prepare("SELECT id FROM clientes WHERE email = ?");
    if (!$check_stmt) {
        throw new Exception('Error preparando verificación de email: ' . $conn->error);
    }
    $check_stmt->bind_param('s', $email);
    $check_stmt->execute();
    $result = $check_stmt->get_result();
    if ($result->num_rows > 0) {
        $check_stmt->close();
        $conn->rollback();
        http_response_code(409);
        echo json_encode(['error' => 'El email ya existe']);
        exit;
    }
    $check_stmt->close();

    // Insert new client
    if ($has_status) {
        $status = $data['status'] ?? 'active';
        $sql = "INSERT INTO clientes (name, email, phone, company, rnc, address, description, status)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)";
        $stmt = $conn->prepare($sql);
        $stmt->bind_param('ssssssss', $name, $email, $phone, $company, $rnc, $address, $description, $status);
    } else {
        $sql = "INSERT INTO clientes (name, email, phone, company, rnc, address, description)
                VALUES (?, ?, ?, ?, ?, ?, ?)";
        $stmt = $conn->prepare($sql);
        $stmt->bind_param('sssssss', $name, $email, $phone, $company, $rnc, $address, $description);
    }

    if (!$stmt) {
        throw new Exception('Error preparando inserción: ' . $conn->error);
    }

    if (!$stmt->execute()) {
        throw new Exception('Error ejecutando inserción: ' . $stmt->error);
    }

    $new_id = $conn->insert_id;
    $stmt->close();

    $conn->commit();

    $response_data = [
        'id' => $new_id,
        'name' => $name,
        'email' => $email,
        'phone' => $phone,
        'company' => $company,
        'rnc' => $rnc,
        'address' => $address,
        'description' => $description
    ];

    if ($has_status) {
        $response_data['status'] = $status;
    }

    echo json_encode([
        'success' => true,
        'id' => $new_id,
        'message' => 'Cliente creado exitosamente',
        'data' => $response_data
    ]);

} catch (Exception $e) {
    if ($conn->in_transaction) {
        $conn->rollback();
    }
    http_response_code(500);
    echo json_encode(['error' => 'Error creando cliente: ' . $e->getMessage()]);
}

$conn->close();
?>
