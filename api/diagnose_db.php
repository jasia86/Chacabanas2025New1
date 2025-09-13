<?php
header('Content-Type: application/json');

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
    // Obtener todas las tablas
    $result = $conn->query("SHOW TABLES");
    $tables = [];

    if ($result) {
        while ($row = $result->fetch_array()) {
            $tables[] = $row[0];
        }
    }

    // Verificar tablas específicas que necesitamos
    $needed_tables = ['facturas', 'clientes', 'ordenes', 'pagos', 'orden_pagos'];
    $available_tables = [];

    foreach ($needed_tables as $table) {
        if (in_array($table, $tables)) {
            $available_tables[] = $table;

            // Obtener información de la tabla
            $count_result = $conn->query("SELECT COUNT(*) as count FROM $table");
            $count = $count_result ? $count_result->fetch_assoc()['count'] : 0;

            // Obtener estructura
            $structure_result = $conn->query("DESCRIBE $table");
            $columns = [];
            if ($structure_result) {
                while ($col = $structure_result->fetch_assoc()) {
                    $columns[] = $col['Field'];
                }
            }

            $table_info[$table] = [
                'exists' => true,
                'count' => $count,
                'columns' => $columns
            ];
        } else {
            $table_info[$table] = [
                'exists' => false,
                'count' => 0,
                'columns' => []
            ];
        }
    }

    echo json_encode([
        'status' => 'success',
        'database' => $dbname,
        'all_tables' => $tables,
        'needed_tables' => $table_info
    ]);

} catch (Exception $e) {
    echo json_encode([
        'status' => 'error',
        'message' => $e->getMessage()
    ]);
}

$conn->close();
?>
