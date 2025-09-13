<?php
// update_factura.php - API para actualizar una factura
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, PUT, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
header('Access-Control-Allow-Credentials: true');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST' && $_SERVER['REQUEST_METHOD'] !== 'PUT') {
    http_response_code(405);
    echo json_encode(['error' => 'Método no permitido']);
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

$data = json_decode(file_get_contents('php://input'), true);

$id = intval($data['id'] ?? 0);
if (!$id) {
    http_response_code(400);
    echo json_encode(['error' => 'ID de la factura requerido']);
    exit;
}

$fecha_emision = $conn->real_escape_string($data['fecha_emision'] ?? '');
$fecha_vencimiento = $conn->real_escape_string($data['fecha_vencimiento'] ?? '');
$numero_factura = $conn->real_escape_string($data['numero_factura'] ?? '');
$ncf = $conn->real_escape_string($data['ncf'] ?? '');
$cliente_id = intval($data['cliente_id'] ?? 0);
$nota = $conn->real_escape_string($data['nota'] ?? '');
$terminos = $conn->real_escape_string($data['terminos'] ?? '');
$metodo_pago = $conn->real_escape_string($data['metodo_pago'] ?? '');
$registrado_pago = intval($data['registrado_pago'] ?? 0);
$lineas = $data['lineas'] ?? [];

if (empty($fecha_emision) || empty($numero_factura)) {
    http_response_code(400);
    echo json_encode(['error' => 'Fecha de emisión y número de factura son requeridos']);
    exit;
}

$total = 0;
foreach ($lineas as $linea) {
    $qty = intval($linea['qty'] ?? 1);
    $precio_unitario = floatval($linea['precio_unitario'] ?? 0);
    $total += $qty * $precio_unitario;
}

// Iniciar transacción
$conn->begin_transaction();

try {
    // Actualizar factura
    $sql_factura = "UPDATE facturas SET 
                    fecha_emision = '$fecha_emision', 
                    fecha_vencimiento = '$fecha_vencimiento', 
                    numero_factura = '$numero_factura', 
                    ncf = '$ncf', 
                    cliente_id = $cliente_id, 
                    nota = '$nota', 
                    terminos = '$terminos', 
                    total = $total, 
                    metodo_pago = '$metodo_pago', 
                    registrado_pago = $registrado_pago 
                    WHERE id = $id";

    if (!$conn->query($sql_factura)) {
        throw new Exception('Error actualizando factura: ' . $conn->error);
    }

    // Eliminar líneas existentes sólo si la tabla existe
    if (tableExists($conn, 'factura_lineas')) {
        $sql_delete_lineas = "DELETE FROM factura_lineas WHERE factura_id = $id";
        if (!$conn->query($sql_delete_lineas)) {
            throw new Exception('Error eliminando líneas: ' . $conn->error);
        }
    }

    // Insertar nuevas líneas sólo si la tabla existe
    if (tableExists($conn, 'factura_lineas')) {
        foreach ($lineas as $linea) {
            $product = $conn->real_escape_string($linea['product'] ?? '');
            $description = $conn->real_escape_string($linea['description'] ?? '');
            $qty = intval($linea['qty'] ?? 1);
            $precio_unitario = floatval($linea['precio_unitario'] ?? 0);
            $subtotal = $qty * $precio_unitario;

            $sql_linea = "INSERT INTO factura_lineas (factura_id, product, description, qty, precio_unitario, subtotal) 
                          VALUES ($id, '$product', '$description', $qty, $precio_unitario, $subtotal)";

            if (!$conn->query($sql_linea)) {
                throw new Exception('Error creando línea: ' . $conn->error);
            }
        }
    }

    $conn->commit();
    echo json_encode(['success' => true, 'message' => 'Factura actualizada exitosamente']);

} catch (Exception $e) {
    $conn->rollback();
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}

$conn->close();
?>
