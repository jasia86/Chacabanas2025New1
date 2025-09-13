<?php
// Script para crear una factura manual de prueba
// Acceder desde el navegador: http://localhost/Web%20Chacabana%202/api/create_manual_invoice.php

$servername = "localhost";
$username = "root";
$password = "";
$dbname = "chacabanas2025E";

echo "<h1>Crear Factura Manual de Prueba</h1>";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    die("<p style='color: red;'>Connection failed: " . $conn->connect_error . "</p>");
}

echo "<p style='color: green;'>✅ Conectado a la base de datos</p>";

// Procesar el formulario si se envió
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $cliente_id = intval($_POST['cliente_id']);
    $numero_factura = $conn->real_escape_string($_POST['numero_factura']);
    $orden_id = !empty($_POST['orden_id']) ? intval($_POST['orden_id']) : null;
    $orden_code = !empty($_POST['orden_code']) ? $conn->real_escape_string($_POST['orden_code']) : null;
    $total = floatval($_POST['total']);

    echo "<h2>Procesando creación de factura...</h2>";

    // Verificar que el cliente existe
    $result = $conn->query("SELECT * FROM clientes WHERE id = $cliente_id");
    if ($result->num_rows == 0) {
        echo "<p style='color: red;'>❌ Cliente no encontrado</p>";
    } else {
        $cliente = $result->fetch_assoc();
        echo "<p>Cliente encontrado: {$cliente['name']}</p>";

        // Iniciar transacción
        $conn->begin_transaction();

        try {
            // Insertar factura
            $fecha_emision = date('Y-m-d');
            $fecha_vencimiento = date('Y-m-d', strtotime('+30 days'));

            $sql_factura = "INSERT INTO facturas (fecha_emision, fecha_vencimiento, numero_factura, cliente_id, orden_id, orden_code, total, metodo_pago, registrado_pago)
                           VALUES ('$fecha_emision', '$fecha_vencimiento', '$numero_factura', $cliente_id, " . ($orden_id ? $orden_id : "NULL") . ", " . ($orden_code ? "'$orden_code'" : "NULL") . ", $total, 'efectivo', 0)";

            if (!$conn->query($sql_factura)) {
                throw new Exception('Error creando factura: ' . $conn->error);
            }

            $factura_id = $conn->insert_id;
            echo "<p style='color: green;'>✅ Factura creada con ID: $factura_id</p>";

            // Insertar una línea de prueba
            $sql_linea = "INSERT INTO factura_lineas (factura_id, product, description, qty, precio_unitario, subtotal)
                         VALUES ($factura_id, 'Producto de Prueba', 'Descripción de prueba', 1, $total, $total)";

            if (!$conn->query($sql_linea)) {
                throw new Exception('Error creando línea: ' . $conn->error);
            }

            // Copiar pagos si hay orden_id
            if ($orden_id) {
                $result = $conn->query("SELECT * FROM orden_pagos WHERE orden_id = $orden_id");
                if ($result->num_rows > 0) {
                    echo "<h3>Copiando pagos de la orden...</h3>";
                    $pagos_copiados = 0;

                    while($pago = $result->fetch_assoc()) {
                        $sql_copy = "INSERT INTO factura_pagos (factura_id, orden_pago_id, amount, method, paymentDate, note)
                                    VALUES ($factura_id, {$pago['id']}, {$pago['amount']}, '{$pago['paymentMethod']}', '{$pago['paymentDate']}', '{$pago['notes']}')";

                        if (!$conn->query($sql_copy)) {
                            throw new Exception('Error copiando pago: ' . $conn->error);
                        }
                        $pagos_copiados++;
                    }
                    echo "<p style='color: green;'>✅ $pagos_copiados pagos copiados</p>";
                }
            }

            $conn->commit();
            echo "<p style='color: green;'>✅ Factura creada exitosamente</p>";

            // Enlace para ver la factura
            echo "<p><a href='http://localhost/Web%20Chacabana%202/invoices/view?id=$numero_factura' target='_blank'>👁️ Ver Factura en la aplicación</a></p>";

        } catch (Exception $e) {
            $conn->rollback();
            echo "<p style='color: red;'>❌ Error: " . $e->getMessage() . "</p>";
        }
    }

    echo "<hr>";
}

// Mostrar formulario
echo "<h2>Crear Nueva Factura de Prueba:</h2>";
echo "<form method='POST'>";
echo "<label>Cliente ID: <input type='number' name='cliente_id' value='1' required></label><br>";
echo "<label>Número de Factura: <input type='text' name='numero_factura' value='TEST-" . date('Ymd-His') . "' required></label><br>";
echo "<label>Orden ID (opcional): <input type='number' name='orden_id'></label><br>";
echo "<label>Orden Code (opcional): <input type='text' name='orden_code'></label><br>";
echo "<label>Total: <input type='number' name='total' value='100.00' step='0.01' required></label><br>";
echo "<input type='submit' value='Crear Factura de Prueba'>";
echo "</form>";

// Mostrar clientes disponibles
echo "<h3>Clientes disponibles:</h3>";
$result = $conn->query("SELECT id, name FROM clientes LIMIT 10");
if ($result->num_rows > 0) {
    echo "<table border='1'><tr><th>ID</th><th>Nombre</th></tr>";
    while($row = $result->fetch_assoc()) {
        echo "<tr><td>{$row['id']}</td><td>{$row['name']}</td></tr>";
    }
    echo "</table>";
}

$conn->close();

echo "<hr>";
echo "<p><a href='check_invoices.php'>← Volver a la lista de facturas</a></p>";
echo "<p><a href='http://localhost/Web%20Chacabana%202/'>← Ir al inicio</a></p>";
?>
