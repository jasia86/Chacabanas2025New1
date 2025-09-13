<?php
// delete_factura.php - API para eliminar una factura

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: DELETE, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
header('Access-Control-Allow-Credentials: true');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

if ($_SERVER['REQUEST_METHOD'] !== 'DELETE') {
    http_response_code(405);
    echo json_encode(['error' => 'Método no permitido']);
    exit;
}

$id = $_GET['id'] ?? null;
if (!$id) {
    http_response_code(400);
    echo json_encode(['error' => 'ID de la factura requerido']);
    exit;
}

$servername = "localhost";
$username = "root";
$password = "";
$dbname = "chacabanas2025E";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode(['error' => 'Conexión a la base de datos fallida']);
    exit;
}

// Helper para comprobar existencia de tablas
function tableExists($conn, $tableName) {
    $tbl = $conn->real_escape_string($tableName);
    $res = $conn->query("SHOW TABLES LIKE '" . $tbl . "'");
    return ($res && $res->num_rows > 0);
}

// Iniciar transacción
$conn->begin_transaction();

try {
    // Eliminar líneas primero (por la FK) sólo si la tabla existe
    if (tableExists($conn, 'factura_lineas')) {
        $sql_delete_lineas = "DELETE FROM factura_lineas WHERE factura_id = $id";
        if (!$conn->query($sql_delete_lineas)) {
            throw new Exception('Error eliminando líneas: ' . $conn->error);
        }
    }

    // Eliminar factura
    $sql_delete_factura = "DELETE FROM facturas WHERE id = $id";
    if (!$conn->query($sql_delete_factura)) {
        throw new Exception('Error eliminando factura: ' . $conn->error);
    }

    if ($conn->affected_rows == 0) {
        throw new Exception('Factura no encontrada');
    }

    $conn->commit();
    echo json_encode(['success' => true, 'message' => 'Factura eliminada exitosamente']);

} catch (Exception $e) {
    $conn->rollback();
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}

$conn->close();
?>
