<?php
try {
    $pdo = new PDO('mysql:host=localhost;dbname=chacabanas2025E', 'root', '');

    // Verificar tablas
    $tables = ['users', 'user_sessions', 'ordenes', 'orden_productos', 'orden_pagos', 'clientes', 'facturas', 'factura_lineas', 'factura_pagos'];
    echo "Verificando tablas en 'chacabanas2025E':\n\n";

    foreach ($tables as $table) {
        $stmt = $pdo->query("SHOW TABLES LIKE '$table'");
        if ($stmt->rowCount() > 0) {
            echo "✅ Tabla '$table' existe\n";

            // Mostrar estructura
            $stmt = $pdo->query("DESCRIBE $table");
            $columns = $stmt->fetchAll(PDO::FETCH_ASSOC);
            echo "   Columnas: " . implode(', ', array_column($columns, 'Field')) . "\n";

            // Contar registros
            $countStmt = $pdo->query("SELECT COUNT(*) as count FROM $table");
            $count = $countStmt->fetch(PDO::FETCH_ASSOC);
            echo "   Registros: {$count['count']}\n";

            // Mostrar algunos registros de ejemplo para tablas de pagos
            if (in_array($table, ['orden_pagos', 'factura_pagos']) && $count['count'] > 0) {
                $sampleStmt = $pdo->query("SELECT * FROM $table LIMIT 3");
                $samples = $sampleStmt->fetchAll(PDO::FETCH_ASSOC);
                echo "   Ejemplos:\n";
                foreach ($samples as $sample) {
                    echo "     " . json_encode($sample) . "\n";
                }
            }

            echo "\n";
        } else {
            echo "❌ Tabla '$table' NO existe\n\n";
        }
    }

} catch(Exception $e) {
    echo "❌ Error de conexión: " . $e->getMessage() . "\n";
}
?>
