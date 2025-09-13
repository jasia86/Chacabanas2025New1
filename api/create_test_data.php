<?php
// Script para crear datos de prueba
// Acceder desde el navegador: http://localhost/Web%20Chacabana%202/api/create_test_data.php

$servername = "localhost";
$username = "root";
$password = "";
$dbname = "chacabanas2025E";

echo "<h1>Crear Datos de Prueba</h1>";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    die("<p style='color: red;'>Connection failed: " . $conn->connect_error . "</p>");
}

echo "<p style='color: green;'>✅ Conectado a la base de datos</p>";

// Iniciar transacción
$conn->begin_transaction();

try {
    // 1. Crear cliente de prueba si no existe
    echo "<h2>1. Creando cliente de prueba...</h2>";
    $result = $conn->query("SELECT id FROM clientes WHERE name = 'Cliente de Prueba'");
    if ($result->num_rows == 0) {
        $sql = "INSERT INTO clientes (name, email, phone, address) VALUES ('Cliente de Prueba', 'cliente@test.com', '809-123-4567', 'Dirección de prueba')";
        if ($conn->query($sql)) {
            $cliente_id = $conn->insert_id;
            echo "<p style='color: green;'>✅ Cliente creado con ID: $cliente_id</p>";
        } else {
            throw new Exception('Error creando cliente: ' . $conn->error);
        }
    } else {
        $cliente_id = $result->fetch_assoc()['id'];
        echo "<p style='color: blue;'>ℹ️ Cliente ya existe con ID: $cliente_id</p>";
    }

    // 2. Crear orden de prueba
    echo "<h2>2. Creando orden de prueba...</h2>";
    $order_code = 'ORD-' . date('Ymd-His');
    $sql = "INSERT INTO ordenes (orderNumber, orderCode, clientId, clientName, total, status) VALUES ('$order_code', '$order_code', $cliente_id, 'Cliente de Prueba', 250.00, 'Pendiente')";
    if ($conn->query($sql)) {
        $orden_id = $conn->insert_id;
        echo "<p style='color: green;'>✅ Orden creada con ID: $orden_id, Código: $order_code</p>";
    } else {
        throw new Exception('Error creando orden: ' . $conn->error);
    }

    // 3. Crear productos para la orden
    echo "<h2>3. Creando productos para la orden...</h2>";
    $productos = [
        ['productType' => 'Camisa Blanca', 'description' => 'Camisa de algodón blanca talla M', 'qty' => 2, 'unitPrice' => 50.00],
        ['productType' => 'Pantalón Negro', 'description' => 'Pantalón de tela negra talla 32', 'qty' => 1, 'unitPrice' => 80.00],
        ['productType' => 'Chaqueta Azul', 'description' => 'Chaqueta de mezclilla azul talla L', 'qty' => 1, 'unitPrice' => 120.00]
    ];

    foreach ($productos as $producto) {
        $sql = "INSERT INTO orden_productos (orden_id, productType, description, qty, unitPrice) VALUES ($orden_id, '{$producto['productType']}', '{$producto['description']}', {$producto['qty']}, {$producto['unitPrice']})";
        if (!$conn->query($sql)) {
            throw new Exception('Error creando producto: ' . $conn->error);
        }
    }
    echo "<p style='color: green;'>✅ Productos creados para la orden</p>";

    // 4. Crear pagos para la orden
    echo "<h2>4. Creando pagos para la orden...</h2>";
    $pagos = [
        ['amount' => 100.00, 'paymentMethod' => 'efectivo', 'paymentDate' => date('Y-m-d H:i:s'), 'notes' => 'Pago inicial'],
        ['amount' => 75.00, 'paymentMethod' => 'transferencia', 'paymentDate' => date('Y-m-d H:i:s', strtotime('-2 days')), 'notes' => 'Segundo pago'],
        ['amount' => 50.00, 'paymentMethod' => 'tarjeta', 'paymentDate' => date('Y-m-d H:i:s', strtotime('-5 days')), 'notes' => 'Pago final']
    ];

    foreach ($pagos as $pago) {
        $sql = "INSERT INTO orden_pagos (orden_id, amount, paymentMethod, paymentDate, notes) VALUES ($orden_id, {$pago['amount']}, '{$pago['paymentMethod']}', '{$pago['paymentDate']}', '{$pago['notes']}')";
        if (!$conn->query($sql)) {
            throw new Exception('Error creando pago: ' . $conn->error);
        }
    }
    echo "<p style='color: green;'>✅ Pagos creados para la orden (Total: $225.00)</p>";

    // 5. Crear factura desde la orden
    echo "<h2>5. Creando factura desde la orden...</h2>";
    $numero_factura = 'INV-' . date('Ymd-His');
    $sql_factura = "INSERT INTO facturas (fecha_emision, fecha_vencimiento, numero_factura, cliente_id, orden_id, orden_code, total, metodo_pago, registrado_pago)
                    VALUES ('" . date('Y-m-d') . "', '" . date('Y-m-d', strtotime('+30 days')) . "', '$numero_factura', $cliente_id, $orden_id, '$order_code', 250.00, 'efectivo', 0)";

    if (!$conn->query($sql_factura)) {
        throw new Exception('Error creando factura: ' . $conn->error);
    }

    $factura_id = $conn->insert_id;
    echo "<p style='color: green;'>✅ Factura creada con ID: $factura_id, Número: $numero_factura</p>";

    // 6. Crear líneas de factura
    echo "<h2>6. Creando líneas de factura...</h2>";
    foreach ($productos as $producto) {
        $subtotal = $producto['qty'] * $producto['unitPrice'];
        $sql_linea = "INSERT INTO factura_lineas (factura_id, product, description, qty, precio_unitario, subtotal)
                     VALUES ($factura_id, '{$producto['productType']}', '{$producto['description']}', {$producto['qty']}, {$producto['unitPrice']}, $subtotal)";
        if (!$conn->query($sql_linea)) {
            throw new Exception('Error creando línea: ' . $conn->error);
        }
    }
    echo "<p style='color: green;'>✅ Líneas de factura creadas</p>";

    // 7. Copiar pagos de la orden a la factura
    echo "<h2>7. Copiando pagos de la orden a la factura...</h2>";
    $result = $conn->query("SELECT * FROM orden_pagos WHERE orden_id = $orden_id");
    $pagos_copiados = 0;

    while ($pago = $result->fetch_assoc()) {
        $sql_copy = "INSERT INTO factura_pagos (factura_id, orden_pago_id, amount, method, paymentDate, note)
                    VALUES ($factura_id, {$pago['id']}, {$pago['amount']}, '{$pago['paymentMethod']}', '{$pago['paymentDate']}', '{$pago['notes']}')";

        if (!$conn->query($sql_copy)) {
            throw new Exception('Error copiando pago: ' . $conn->error);
        }
        $pagos_copiados++;
    }
    echo "<p style='color: green;'>✅ $pagos_copiados pagos copiados de la orden a la factura</p>";

    $conn->commit();

    echo "<h2>✅ ¡Datos de prueba creados exitosamente!</h2>";
    echo "<p><strong>Resumen:</strong></p>";
    echo "<ul>";
    echo "<li>Cliente ID: $cliente_id</li>";
    echo "<li>Orden ID: $orden_id, Código: $order_code</li>";
    echo "<li>Factura ID: $factura_id, Número: $numero_factura</li>";
    echo "<li>Productos: " . count($productos) . "</li>";
    echo "<li>Pagos en orden: " . count($pagos) . " (Total: $225.00)</li>";
    echo "<li>Pagos copiados a factura: $pagos_copiados</li>";
    echo "</ul>";

    // Enlaces para verificar
    echo "<p><a href='http://localhost/Web%20Chacabana%202/invoices/view?id=$numero_factura' target='_blank'>👁️ Ver Factura en la aplicación</a></p>";
    echo "<p><a href='check_invoices.php'>📊 Ver todas las facturas</a></p>";
    echo "<p><a href='test_payment_copy.php'>💰 Ver órdenes con pagos</a></p>";

} catch (Exception $e) {
    $conn->rollback();
    echo "<p style='color: red;'>❌ Error: " . $e->getMessage() . "</p>";
}

$conn->close();

echo "<hr>";
echo "<p><a href='http://localhost/Web%20Chacabana%202/'>← Volver al inicio</a></p>";
?>
