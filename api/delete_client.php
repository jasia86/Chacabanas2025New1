<?php
// delete_client.php - API para eliminar un cliente

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
header('Access-Control-Allow-Credentials: true');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    header('Access-Control-Max-Age: 86400');
    http_response_code(200);
    exit(0);
}

if ($_SERVER['REQUEST_METHOD'] !== 'DELETE') {
    http_response_code(405);
    echo json_encode(['error' => 'Método no permitido']);
    exit;
}

$id = $_GET['id'] ?? null;
if (!$id || !is_numeric($id)) {
    http_response_code(400);
    echo json_encode(['error' => 'ID del cliente requerido y debe ser numérico']);
    exit;
}

$id = intval($id);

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

try {
    $conn->begin_transaction();
    
    // Verificar si el cliente existe antes de eliminarlo
    $check_stmt = $conn->prepare("SELECT id FROM clientes WHERE id = ?");
    if (!$check_stmt) {
        throw new Exception('Error preparando verificación: ' . $conn->error);
    }
    $check_stmt->bind_param('i', $id);
    $check_stmt->execute();
    $check_result = $check_stmt->get_result();
    
    if ($check_result->num_rows === 0) {
        $check_stmt->close();
        $conn->rollback();
        http_response_code(404);
        echo json_encode(['error' => 'Cliente no encontrado']);
        exit;
    }
    $check_stmt->close();
    
    // Eliminar el cliente
    $delete_stmt = $conn->prepare("DELETE FROM clientes WHERE id = ?");
    if (!$delete_stmt) {
        throw new Exception('Error preparando eliminación: ' . $conn->error);
    }
    
    $delete_stmt->bind_param('i', $id);
    
    if (!$delete_stmt->execute()) {
        throw new Exception('Error ejecutando eliminación: ' . $stmt->error);
    }
    
    if ($delete_stmt->affected_rows > 0) {
        $conn->commit();
        echo json_encode([
            'success' => true, 
            'message' => 'Cliente eliminado exitosamente',
            'id' => $id
        ]);
    } else {
        $conn->rollback();
        http_response_code(404);
        echo json_encode(['error' => 'Cliente no encontrado']);
    }
    
    $delete_stmt->close();
    
} catch (Exception $e) {
    if ($conn->in_transaction) {
        $conn->rollback();
    }
    http_response_code(500);
    echo json_encode(['error' => 'Error eliminando cliente: ' . $e->getMessage()]);
}

$conn->close();
?>
