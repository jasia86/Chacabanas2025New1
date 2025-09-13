<?php
// get_total_products_sold.php - API para obtener el total de productos vendidos

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
header('Access-Control-Allow-Credentials: true');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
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
    echo json_encode(['error' => 'Conexión a la base de datos fallida']);
    exit;
}

// Calcular el total de productos vendidos (suma de todas las cantidades en orden_productos)
$sql = "SELECT SUM(qty) as total_products_sold FROM orden_productos";

$result = $conn->query($sql);

$total = 0;
if ($result->num_rows > 0) {
    $row = $result->fetch_assoc();
    $total = (int)($row['total_products_sold'] ?? 0);
}

// Obtener productos más vendidos
$top_products_sql = "SELECT
    productType,
    SUM(qty) as total_qty,
    COUNT(DISTINCT orden_id) as orders_count,
    SUM(qty * unitPrice) as total_revenue,
    AVG(unitPrice) as avg_price
    FROM orden_productos
    GROUP BY productType
    ORDER BY total_qty DESC
    LIMIT 5";

$top_products_result = $conn->query($top_products_sql);
$top_products = [];
if ($top_products_result->num_rows > 0) {
    while($product = $top_products_result->fetch_assoc()) {
        $top_products[] = [
            'name' => $product['productType'],
            'sold' => (int)$product['total_qty'],
            'orders_count' => (int)$product['orders_count'],
            'total_revenue' => (float)$product['total_revenue'],
            'avg_price' => round((float)$product['avg_price'], 2)
        ];
    }
}

// Formatear el total con separadores de miles
$formatted_total = number_format($total, 0, ',', '.');

$response = [
    'total_products_sold' => $total,
    'formatted_total' => $formatted_total,
    'top_products' => $top_products,
    'stats' => [
        'total_orders_with_products' => (int)($stats['total_orders_with_products'] ?? 0),
        'total_product_lines' => (int)($stats['total_product_lines'] ?? 0),
        'total_revenue' => (float)($stats['total_revenue'] ?? 0)
    ],
    'last_updated' => date('Y-m-d H:i:s')
];

echo json_encode($response);

$conn->close();
?>
