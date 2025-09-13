<?php
// verify_tables.php - Verificar y crear tablas necesarias para el nuevo módulo
header('Content-Type: application/json');
// Allow local dev ports (5182, 5183) and no-port localhost
// Robust CORS: allow local dev origins and echo Origin when safe
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (preg_match('#^https?://localhost(:518[23])?$#', $origin)) {
    header("Access-Control-Allow-Origin: $origin");
} else {
    header('Access-Control-Allow-Origin: *');
}
header('Access-Control-Allow-Methods: GET, OPTIONS');

try {
    $conn = new mysqli("localhost", "root", "", "chacabanas2025E");
    
    if ($conn->connect_error) {
        throw new Exception("Error de conexión: " . $conn->connect_error);
    }

    $results = [];

    // Verificar tabla facturas
    $result = $conn->query("SHOW TABLES LIKE 'facturas'");
    $results['facturas_exists'] = $result->num_rows > 0;

    // Verificar tabla factura_lineas
    $result = $conn->query("SHOW TABLES LIKE 'factura_lineas'");
    $results['factura_lineas_exists'] = $result->num_rows > 0;

    // Si no existe factura_lineas, crearla
    if (!$results['factura_lineas_exists']) {
        $create_sql = "
        CREATE TABLE factura_lineas (
            id INT AUTO_INCREMENT PRIMARY KEY,
            factura_id INT NOT NULL,
            producto VARCHAR(255) NOT NULL,
            descripcion TEXT,
            cantidad DECIMAL(10,2) NOT NULL DEFAULT 0,
            precio_unitario DECIMAL(10,2) NOT NULL DEFAULT 0,
            subtotal_linea DECIMAL(10,2) NOT NULL DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (factura_id) REFERENCES facturas(id) ON DELETE CASCADE
        )";
        
        if ($conn->query($create_sql)) {
            $results['factura_lineas_created'] = true;
            $results['factura_lineas_exists'] = true;
        } else {
            $results['factura_lineas_error'] = $conn->error;
        }
    }

    // Verificar tabla factura_pagos
    $result = $conn->query("SHOW TABLES LIKE 'factura_pagos'");
    $results['factura_pagos_exists'] = $result->num_rows > 0;

    // Verificar estructura de tabla facturas
    if ($results['facturas_exists']) {
        $columns = $conn->query("DESCRIBE facturas");
        $facturas_columns = [];
        while ($row = $columns->fetch_assoc()) {
            $facturas_columns[] = $row['Field'];
        }
        $results['facturas_columns'] = $facturas_columns;
    }

    $results['success'] = true;
    echo json_encode($results);

} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage()
    ]);
} finally {
    if (isset($conn)) {
        $conn->close();
    }
}
?>
