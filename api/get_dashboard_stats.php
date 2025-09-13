<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

// Configuración de la base de datos
$servername = "localhost";
$username = "root";
$password = "";
$dbname = "chacabanas2025E";

// Crear conexión
$conn = new mysqli($servername, $username, $password, $dbname);

// Verificar conexión
if ($conn->connect_error) {
    die(json_encode(['error' => 'Connection failed: ' . $conn->connect_error]));
}

// Función para obtener estadísticas del dashboard
function getDashboardStats($conn) {
    $stats = [];

    try {
        // 1. Facturas pendientes de pago (usando registrado_pago)
        $sql_invoices = "SELECT
            COUNT(*) as total_invoices,
            COALESCE(SUM(total), 0) as total_amount,
            COALESCE(SUM(CASE WHEN registrado_pago = 0 THEN total ELSE 0 END), 0) as pending_amount,
            ROUND((SUM(CASE WHEN registrado_pago = 0 THEN total ELSE 0 END) / NULLIF(SUM(total), 0)) * 100, 1) as pending_percentage
        FROM facturas";

        $result_invoices = $conn->query($sql_invoices);
        $invoices_data = $result_invoices->fetch_assoc();

        $stats['invoices_awaiting'] = [
            'count' => $invoices_data['total_invoices'] ?? 0,
            'amount' => '$' . number_format($invoices_data['pending_amount'] ?? 0, 0),
            'percentage' => $invoices_data['pending_percentage'] ?? 0
        ];

        // 2. Clientes totales (no hay columna status, así que usamos todos los clientes)
        $sql_clients = "SELECT COUNT(*) as total_clients FROM clientes";

        $result_clients = $conn->query($sql_clients);
        $clients_data = $result_clients->fetch_assoc();

        // Para "convertidos", usaremos clientes que tienen facturas (clientes activos)
        $sql_active_clients = "SELECT COUNT(DISTINCT cliente_id) as active_clients FROM facturas WHERE cliente_id IS NOT NULL";

        $result_active = $conn->query($sql_active_clients);
        $active_data = $result_active->fetch_assoc();

        $stats['converted_leads'] = [
            'count' => $clients_data['total_clients'] ?? 0,
            'completed' => $active_data['active_clients'] ?? 0,
            'percentage' => $clients_data['total_clients'] > 0 ?
                round(($active_data['active_clients'] ?? 0) / $clients_data['total_clients'] * 100, 1) : 0
        ];

        // 3. Órdenes/Proyectos (usando status de ordenes)
        $sql_projects = "SELECT
            COUNT(*) as total_orders,
            COUNT(CASE WHEN status = 'Pendiente' THEN 1 END) as pending,
            COUNT(CASE WHEN status = 'Completada' THEN 1 END) as completed,
            ROUND((COUNT(CASE WHEN status = 'Completada' THEN 1 END) / NULLIF(COUNT(*), 0)) * 100, 1) as completion_rate
        FROM ordenes";

        $result_projects = $conn->query($sql_projects);
        $projects_data = $result_projects->fetch_assoc();

        $stats['projects_progress'] = [
            'count' => $projects_data['total_orders'] ?? 0,
            'in_progress' => $projects_data['pending'] ?? 0,
            'completed' => $projects_data['completed'] ?? 0,
            'percentage' => $projects_data['completion_rate'] ?? 0
        ];

        // 4. Pagos totales (usando orden_pagos)
        $sql_payments = "SELECT
            COUNT(*) as total_payments,
            COALESCE(SUM(amount), 0) as total_amount
        FROM orden_pagos";

        $result_payments = $conn->query($sql_payments);
        $payments_data = $result_payments->fetch_assoc();

        // Para conversion rate, usaremos órdenes completadas vs total
        $conversion_rate = $projects_data['total_orders'] > 0 ?
            round(($projects_data['completed'] ?? 0) / $projects_data['total_orders'] * 100, 1) : 0;

        $stats['conversion_rate'] = [
            'count' => $payments_data['total_payments'] ?? 0,
            'amount' => '$' . number_format($payments_data['total_amount'] ?? 0, 0),
            'percentage' => $conversion_rate
        ];

        return $stats;

    } catch (Exception $e) {
        return ['error' => 'Error fetching dashboard stats: ' . $e->getMessage()];
    }
}

// Manejar la solicitud
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $stats = getDashboardStats($conn);
    echo json_encode($stats);
} else {
    echo json_encode(['error' => 'Method not allowed']);
}

$conn->close();
?>
