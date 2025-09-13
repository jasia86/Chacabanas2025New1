<?php
// get_clients_stats.php - API para obtener estadísticas de clientes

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

try {
    // Obtener estadísticas generales
    $stats_query = "SELECT
        COUNT(*) as total,
        SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active,
        SUM(CASE WHEN status = 'inactive' THEN 1 ELSE 0 END) as inactive
        FROM clientes";

    $stats_result = $conn->query($stats_query);
    if (!$stats_result) {
        throw new Exception('Error obteniendo estadísticas: ' . $conn->error);
    }

    $stats = $stats_result->fetch_assoc();

    // Calcular porcentajes
    $total = $stats['total'];
    $active_percentage = $total > 0 ? round(($stats['active'] / $total) * 100, 2) : 0;
    $inactive_percentage = $total > 0 ? round(($stats['inactive'] / $total) * 100, 2) : 0;

    // Obtener distribución por mes (últimos 12 meses)
    $monthly_query = "SELECT
        DATE_FORMAT(created_at, '%Y-%m') as month,
        COUNT(*) as count
        FROM clientes
        WHERE created_at >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
        GROUP BY DATE_FORMAT(created_at, '%Y-%m')
        ORDER BY month DESC";

    $monthly_result = $conn->query($monthly_query);
    $monthly_data = [];
    while ($row = $monthly_result->fetch_assoc()) {
        $monthly_data[] = $row;
    }

    // Obtener clientes recientes (últimos 10)
    $recent_query = "SELECT id, name, email, status, created_at
        FROM clientes
        ORDER BY created_at DESC
        LIMIT 10";

    $recent_result = $conn->query($recent_query);
    $recent_clients = [];
    while ($row = $recent_result->fetch_assoc()) {
        $recent_clients[] = $row;
    }

    $response = [
        'success' => true,
        'stats' => [
            'total' => (int)$stats['total'],
            'active' => (int)$stats['active'],
            'inactive' => (int)$stats['inactive'],
            'active_percentage' => $active_percentage,
            'inactive_percentage' => $inactive_percentage
        ],
        'monthly_growth' => $monthly_data,
        'recent_clients' => $recent_clients
    ];

    echo json_encode($response);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Error obteniendo estadísticas: ' . $e->getMessage()]);
}

$conn->close();
?>
