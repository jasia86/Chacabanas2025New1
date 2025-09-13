<?php
// delete_test_invoices.php - Eliminar facturas de prueba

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

// Lista de números de factura a eliminar
$invoice_numbers = [
    'INV-00001', 'INV-00002', 'INV-00003', 'INV-00004', 'INV-00005',
    'INV-00006', 'INV-00007', 'INV-00008', 'INV-00009', 'INV-00010',
    'INV-00011', 'INV-00012', 'INV-00013', 'INV-00014', 'INV-00015',
    'INV-00016', 'INV-00017', 'INV-00018', 'INV-00019', 'INV-00020'
];

echo "=== ELIMINANDO FACTURAS DE PRUEBA ===\n\n";

$deleted_count = 0;
$errors = [];

foreach ($invoice_numbers as $invoice_number) {
    // Primero obtener el ID de la factura
    $sql_get_id = "SELECT id FROM facturas WHERE numero_factura = ?";
    $stmt_get = $conn->prepare($sql_get_id);

    if ($stmt_get) {
        $stmt_get->bind_param("s", $invoice_number);
        $stmt_get->execute();
        $result = $stmt_get->get_result();

        if ($result->num_rows > 0) {
            $row = $result->fetch_assoc();
            $factura_id = $row['id'];

            // Iniciar transacción para esta factura
            $conn->begin_transaction();

            try {
                // Eliminar pagos relacionados en factura_pagos
                $sql_delete_pagos = "DELETE FROM factura_pagos WHERE factura_id = ?";
                $stmt_pagos = $conn->prepare($sql_delete_pagos);
                $stmt_pagos->bind_param("i", $factura_id);
                $stmt_pagos->execute();
                $stmt_pagos->close();

                // Eliminar líneas de la factura
                $sql_delete_lineas = "DELETE FROM factura_lineas WHERE factura_id = ?";
                $stmt_lineas = $conn->prepare($sql_delete_lineas);
                $stmt_lineas->bind_param("i", $factura_id);
                $stmt_lineas->execute();
                $stmt_lineas->close();

                // Eliminar la factura
                $sql_delete_factura = "DELETE FROM facturas WHERE id = ?";
                $stmt_factura = $conn->prepare($sql_delete_factura);
                $stmt_factura->bind_param("i", $factura_id);
                $stmt_factura->execute();
                $stmt_factura->close();

                $conn->commit();
                $deleted_count++;
                echo "✅ Eliminada factura: $invoice_number (ID: $factura_id)\n";

            } catch (Exception $e) {
                $conn->rollback();
                $errors[] = "Error eliminando $invoice_number: " . $e->getMessage();
                echo "❌ Error eliminando $invoice_number: " . $e->getMessage() . "\n";
            }
        } else {
            echo "⚠️  Factura no encontrada: $invoice_number\n";
        }

        $stmt_get->close();
    } else {
        $errors[] = "Error preparando consulta para $invoice_number";
        echo "❌ Error preparando consulta para $invoice_number\n";
    }
}

echo "\n=== RESUMEN ===\n";
echo "Facturas eliminadas: $deleted_count\n";
echo "Errores: " . count($errors) . "\n";

if (count($errors) > 0) {
    echo "\nErrores detallados:\n";
    foreach ($errors as $error) {
        echo "- $error\n";
    }
}

echo "\n=== VERIFICACIÓN ===\n";

// Verificar que las facturas fueron eliminadas
$sql_verify = "SELECT COUNT(*) as remaining FROM facturas WHERE numero_factura IN ('" . implode("','", $invoice_numbers) . "')";
$result_verify = $conn->query($sql_verify);

if ($result_verify) {
    $remaining = $result_verify->fetch_assoc()['remaining'];
    echo "Facturas restantes en la lista: $remaining\n";

    if ($remaining == 0) {
        echo "✅ Todas las facturas de prueba fueron eliminadas correctamente\n";
    } else {
        echo "⚠️  Aún quedan $remaining facturas por eliminar\n";
    }
}

// Mostrar total de facturas restantes en la base de datos
$sql_total = "SELECT COUNT(*) as total FROM facturas";
$result_total = $conn->query($sql_total);

if ($result_total) {
    $total = $result_total->fetch_assoc()['total'];
    echo "Total de facturas en la base de datos: $total\n";
}

$conn->close();
?>
