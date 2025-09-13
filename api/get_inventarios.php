<?php
// get_inventarios.php - API para obtener lista de productos en inventario

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
header('Access-Control-Allow-Credentials: true');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    header('Access-Control-Max-Age: 86400');
    http_response_code(200);
    exit(0);
}

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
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
    echo json_encode(['error' => 'Conexión a la base de datos fallida', 'details' => $conn->connect_error]);
    exit;
}

require_once __DIR__ . '/auth_check.php';
$authUser = auth_require_valid_session($conn);

try {
    // Verificar si existe el campo price en la tabla
    $columns_result = $conn->query("SHOW COLUMNS FROM inventario LIKE 'price'");
    $has_price = $columns_result && $columns_result->num_rows > 0;

    // Construir la consulta SQL dinámicamente
    $fields = "id, name, sku, stock, created_at";
    if ($has_price) {
        $fields .= ", price";
    }

    $sql = "SELECT $fields FROM inventario ORDER BY created_at DESC";
    $result = $conn->query($sql);

    $productos = [];
    if ($result && $result->num_rows > 0) {
        while($row = $result->fetch_assoc()) {
            // Asegurar que todos los campos estén presentes
            $producto = [
                'id' => intval($row['id']),
                'name' => $row['name'] ?? '',
                'sku' => $row['sku'] ?? '',
                'stock' => intval($row['stock'] ?? 0),
                'created_at' => $row['created_at'] ?? null
            ];

            // Agregar price si existe en la tabla
            if ($has_price) {
                $producto['price'] = floatval($row['price'] ?? 0);
            }

            $productos[] = $producto;
        }
    }

    echo json_encode($productos);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Error obteniendo inventario: ' . $e->getMessage()]);
}

$conn->close();
?>
