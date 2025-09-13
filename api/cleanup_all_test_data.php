<?php
// cleanup_all_test_data.php - Limpiar todos los datos de prueba

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

$servername = "localhost";
$username = "root";
$password = "";
$dbname = "chacabanas2025E";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    die(json_encode(['error' => 'Conexión a la base de datos fallida: ' . $conn->connect_error]));
}

echo "=== LIMPIANDO TODOS LOS DATOS DE PRUEBA ===\n\n";

$deleted_invoices = 0;
$deleted_orders = 0;
$errors = [];

// 1. Eliminar facturas de prueba (TEST-* y números bajos)
echo "1. Eliminando facturas de prueba...\n";

$sql_test_invoices = "SELECT id, numero_factura FROM facturas
                     WHERE numero_factura LIKE 'TEST-%'
                     OR numero_factura LIKE 'INV-000%'
                     OR numero_factura REGEXP '^INV-00[0-9][0-9]$'
                     ORDER BY id";

$result = $conn->query($sql_test_invoices);

if ($result && $result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        $factura_id = $row['id'];
        $numero_factura = $row['numero_factura'];

        // Iniciar transacción
        $conn->begin_transaction();

        try {
            // Eliminar pagos relacionados
            $conn->query("DELETE FROM factura_pagos WHERE factura_id = $factura_id");

            // Eliminar líneas
            $conn->query("DELETE FROM factura_lineas WHERE factura_id = $factura_id");

            // Eliminar factura
            $conn->query("DELETE FROM facturas WHERE id = $factura_id");

            $conn->commit();
            $deleted_invoices++;
            echo "   ✅ Eliminada: $numero_factura (ID: $factura_id)\n";

        } catch (Exception $e) {
            $conn->rollback();
            $errors[] = "Error eliminando factura $numero_factura: " . $e->getMessage();
        }
    }
} else {
    echo "   ℹ️  No se encontraron facturas de prueba\n";
}

// 2. Eliminar órdenes de prueba
echo "\n2. Eliminando órdenes de prueba...\n";

$sql_test_orders = "SELECT id, orderCode FROM ordenes
                   WHERE orderCode LIKE 'TEST-%'
                   OR orderCode LIKE 'ORD-TEST%'
                   ORDER BY id";

$result = $conn->query($sql_test_orders);

if ($result && $result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        $orden_id = $row['id'];
        $order_code = $row['orderCode'];

        // Iniciar transacción
        $conn->begin_transaction();

        try {
            // Eliminar pagos relacionados
            $conn->query("DELETE FROM orden_pagos WHERE orden_id = $orden_id");

            // Eliminar orden
            $conn->query("DELETE FROM ordenes WHERE id = $orden_id");

            $conn->commit();
            $deleted_orders++;
            echo "   ✅ Eliminada orden: $order_code (ID: $orden_id)\n";

        } catch (Exception $e) {
            $conn->rollback();
            $errors[] = "Error eliminando orden $order_code: " . $e->getMessage();
        }
    }
} else {
    echo "   ℹ️  No se encontraron órdenes de prueba\n";
}

// 3. Verificación final
echo "\n=== VERIFICACIÓN FINAL ===\n";

$sql_count_facturas = "SELECT COUNT(*) as total FROM facturas";
$result = $conn->query($sql_count_facturas);
$total_facturas = $result ? $result->fetch_assoc()['total'] : 0;
echo "Total de facturas en BD: $total_facturas\n";

$sql_count_ordenes = "SELECT COUNT(*) as total FROM ordenes";
$result = $conn->query($sql_count_ordenes);
$total_ordenes = $result ? $result->fetch_assoc()['total'] : 0;
echo "Total de órdenes en BD: $total_ordenes\n";

$sql_count_pagos_factura = "SELECT COUNT(*) as total FROM factura_pagos";
$result = $conn->query($sql_count_pagos_factura);
$total_pagos_factura = $result ? $result->fetch_assoc()['total'] : 0;
echo "Total de pagos de factura: $total_pagos_factura\n";

$sql_count_pagos_orden = "SELECT COUNT(*) as total FROM orden_pagos";
$result = $conn->query($sql_count_pagos_orden);
$total_pagos_orden = $result ? $result->fetch_assoc()['total'] : 0;
echo "Total de pagos de orden: $total_pagos_orden\n";

// Resumen
echo "\n=== RESUMEN DE LIMPIEZA ===\n";
echo "Facturas eliminadas: $deleted_invoices\n";
echo "Órdenes eliminadas: $deleted_orders\n";
echo "Errores: " . count($errors) . "\n";

if (count($errors) > 0) {
    echo "\nErrores detallados:\n";
    foreach ($errors as $error) {
        echo "- $error\n";
    }
}

if ($deleted_invoices > 0 || $deleted_orders > 0) {
    echo "\n✅ Limpieza completada exitosamente\n";
    echo "💡 Recuerda también limpiar localStorage del navegador usando:\n";
    echo "   http://localhost/Web%20Chacabana%202/api/clear_localstorage_facturas.php\n";
} else {
    echo "\nℹ️  No se encontraron datos de prueba para eliminar\n";
}

$conn->close();
?>
