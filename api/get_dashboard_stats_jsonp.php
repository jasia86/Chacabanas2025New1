<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
header('Access-Control-Allow-Credentials: true');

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

try {
    // Datos de prueba simples para verificar que la API funciona
    $stats = [
        'invoices_awaiting' => [
            'count' => 1,
            'amount' => '$4000',
            'percentage' => 100
        ],
        'converted_leads' => [
            'count' => 1,
            'completed' => 1,
            'percentage' => 100
        ],
        'projects_progress' => [
            'count' => 0,
            'in_progress' => 0,
            'completed' => 0,
            'percentage' => 0
        ],
        'conversion_rate' => [
            'count' => 0,
            'amount' => '$0',
            'percentage' => 0
        ]
    ];

    // Intentar obtener datos reales, pero con manejo de errores individual
    try {
        // 1. Facturas
        $result = $conn->query("SELECT COUNT(*) as count FROM facturas");
        if ($result) {
            $stats['invoices_awaiting']['count'] = $result->fetch_assoc()['count'];
        }
    } catch (Exception $e) {
        // Mantener valores por defecto
    }

    try {
        // 2. Clientes
        $result = $conn->query("SELECT COUNT(*) as count FROM clientes");
        if ($result) {
            $stats['converted_leads']['count'] = $result->fetch_assoc()['count'];
        }
    } catch (Exception $e) {
        // Mantener valores por defecto
    }

    try {
        // 3. Órdenes
        $result = $conn->query("SELECT COUNT(*) as count FROM ordenes");
        if ($result) {
            $stats['projects_progress']['count'] = $result->fetch_assoc()['count'];
        }
    } catch (Exception $e) {
        // Mantener valores por defecto
    }

    try {
        // 4. Pagos
        $result = $conn->query("SELECT COUNT(*) as count FROM orden_pagos");
        if ($result) {
            $stats['conversion_rate']['count'] = $result->fetch_assoc()['count'];
        }
    } catch (Exception $e) {
        // Mantener valores por defecto
    }

    // Si se solicita JSONP, devolver con callback
    if (isset($_GET['callback'])) {
        echo $_GET['callback'] . '(' . json_encode($stats) . ')';
    } else {
        echo json_encode($stats);
    }

} catch (Exception $e) {
    $error_data = [
        'error' => 'General error: ' . $e->getMessage(),
        'invoices_awaiting' => ['count' => 0, 'amount' => '$0', 'percentage' => 0],
        'converted_leads' => ['count' => 0, 'completed' => 0, 'percentage' => 0],
        'projects_progress' => ['count' => 0, 'in_progress' => 0, 'completed' => 0, 'percentage' => 0],
        'conversion_rate' => ['count' => 0, 'amount' => '$0', 'percentage' => 0]
    ];

    if (isset($_GET['callback'])) {
        echo $_GET['callback'] . '(' . json_encode($error_data) . ')';
    } else {
        echo json_encode($error_data);
    }
}

$conn->close();
?>
