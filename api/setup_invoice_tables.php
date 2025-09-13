<?php
// setup_invoice_tables.php - Configurar tablas específicas para el módulo de facturación
header('Content-Type: application/json');
// Allow local dev ports (5182, 5183) and no-port localhost
// Robust CORS: allow local dev origins and echo Origin when safe
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (preg_match('#^https?://localhost(:518[23])?$#', $origin)) {
    header("Access-Control-Allow-Origin: $origin");
} else {
    header('Access-Control-Allow-Origin: *');
}

try {
    // Conexión a la base de datos chacabanas2025E
    $conn = new mysqli("localhost", "root", "", "chacabanas2025E");
    
    if ($conn->connect_error) {
        throw new Exception("Error de conexión: " . $conn->connect_error);
    }

    $results = [];
    $results['database'] = 'chacabanas2025E';
    $results['actions'] = [];

    // Verificar si la tabla facturas existe y tiene las columnas necesarias
    $check_facturas = $conn->query("SHOW TABLES LIKE 'facturas'");
    if ($check_facturas->num_rows > 0) {
        $results['facturas_exists'] = true;
        
        // Verificar columnas de facturas
        $columns_result = $conn->query("DESCRIBE facturas");
        $existing_columns = [];
        while ($row = $columns_result->fetch_assoc()) {
            $existing_columns[] = $row['Field'];
        }
        $results['facturas_columns'] = $existing_columns;
        
        // Verificar si necesitamos agregar columnas nuevas
        $required_columns = [
            'cliente_nombre' => "VARCHAR(255)",
            'cliente_email' => "VARCHAR(255)",
            'cliente_telefono' => "VARCHAR(50)",
            'cliente_direccion' => "TEXT",
            'subtotal' => "DECIMAL(10,2) DEFAULT 0",
            'itbis' => "DECIMAL(10,2) DEFAULT 0"
        ];
        
        foreach ($required_columns as $column => $definition) {
            if (!in_array($column, $existing_columns)) {
                $alter_sql = "ALTER TABLE facturas ADD COLUMN $column $definition";
                if ($conn->query($alter_sql)) {
                    $results['actions'][] = "Columna '$column' agregada a facturas";
                } else {
                    $results['actions'][] = "Error agregando '$column': " . $conn->error;
                }
            }
        }
    } else {
        // Crear tabla facturas si no existe
        $create_facturas = "
        CREATE TABLE facturas (
            id INT AUTO_INCREMENT PRIMARY KEY,
            numero_factura VARCHAR(50) UNIQUE NOT NULL,
            fecha_emision DATE NOT NULL,
            fecha_vencimiento DATE,
            cliente_id INT,
            cliente_nombre VARCHAR(255) NOT NULL,
            cliente_email VARCHAR(255),
            cliente_telefono VARCHAR(50),
            cliente_direccion TEXT,
            orden_id INT,
            orden_code VARCHAR(50),
            subtotal DECIMAL(10,2) DEFAULT 0,
            itbis DECIMAL(10,2) DEFAULT 0,
            total DECIMAL(10,2) NOT NULL,
            metodo_pago VARCHAR(50) DEFAULT 'Efectivo',
            estado VARCHAR(50) DEFAULT 'Pendiente',
            nota TEXT,
            terminos TEXT,
            ncf VARCHAR(50),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        )";
        
        if ($conn->query($create_facturas)) {
            $results['facturas_created'] = true;
            $results['actions'][] = "Tabla 'facturas' creada exitosamente";
        } else {
            throw new Exception("Error creando tabla facturas: " . $conn->error);
        }
    }

    // Verificar tabla factura_lineas
    $check_lineas = $conn->query("SHOW TABLES LIKE 'factura_lineas'");
    if ($check_lineas->num_rows == 0) {
        $create_lineas = "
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
        
        if ($conn->query($create_lineas)) {
            $results['factura_lineas_created'] = true;
            $results['actions'][] = "Tabla 'factura_lineas' creada exitosamente";
        } else {
            throw new Exception("Error creando tabla factura_lineas: " . $conn->error);
        }
    } else {
        $results['factura_lineas_exists'] = true;
    }

    // Verificar tabla factura_pagos
    $check_pagos = $conn->query("SHOW TABLES LIKE 'factura_pagos'");
    if ($check_pagos->num_rows == 0) {
        $create_pagos = "
        CREATE TABLE factura_pagos (
            id INT AUTO_INCREMENT PRIMARY KEY,
            factura_id INT NOT NULL,
            monto DECIMAL(10,2) NOT NULL,
            metodo_pago VARCHAR(50) DEFAULT 'Efectivo',
            fecha_pago DATE NOT NULL,
            nota TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (factura_id) REFERENCES facturas(id) ON DELETE CASCADE
        )";
        
        if ($conn->query($create_pagos)) {
            $results['factura_pagos_created'] = true;
            $results['actions'][] = "Tabla 'factura_pagos' creada exitosamente";
        } else {
            throw new Exception("Error creando tabla factura_pagos: " . $conn->error);
        }
    } else {
        $results['factura_pagos_exists'] = true;
    }

    // Mostrar todas las tablas relacionadas con facturas
    $tables_result = $conn->query("SHOW TABLES LIKE '%factura%'");
    $related_tables = [];
    while ($row = $tables_result->fetch_row()) {
        $related_tables[] = $row[0];
    }
    $results['related_tables'] = $related_tables;

    // Test de inserción (solo para verificar que todo funciona)
    $test_insert = "INSERT INTO facturas (
        numero_factura, fecha_emision, cliente_nombre, subtotal, itbis, total, estado
    ) VALUES (
        'TEST-SETUP-" . time() . "', 
        '" . date('Y-m-d') . "', 
        'Cliente Test Setup', 
        100.00, 18.00, 118.00, 'Test'
    )";
    
    if ($conn->query($test_insert)) {
        $test_id = $conn->insert_id;
        $results['test_insert_success'] = true;
        $results['test_invoice_id'] = $test_id;
        
        // Limpiar el test
        $conn->query("DELETE FROM facturas WHERE id = $test_id");
        $results['actions'][] = "Test de inserción exitoso y limpiado";
    } else {
        $results['test_insert_error'] = $conn->error;
    }

    $results['success'] = true;
    $results['message'] = "Base de datos chacabanas2025E configurada correctamente para facturación";

    echo json_encode($results, JSON_PRETTY_PRINT);

} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage(),
        'database' => 'chacabanas2025E'
    ], JSON_PRETTY_PRINT);
} finally {
    if (isset($conn)) {
        $conn->close();
    }
}
?>
