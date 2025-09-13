<?php
// Script para crear una factura de prueba desde una orden
// Acceder desde el navegador: http://localhost/Web%20Chacabana%202/api/create_test_invoice.php?order_id=X

$servername = "localhost";
$username = "root";
$password = "";
$dbname = "chacabanas2025E";

$order_id = $_GET['order_id'] ?? null;

echo "<h1>Crear Factura de Prueba desde Orden</h1>";

if (!$order_id) {
    echo "<p style='color: red;'>❌ No se especificó order_id</p>";
    echo "<p><a href='check_invoices.php'>← Volver</a></p>";
    exit;
}

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    die("<p style='color: red;'>Connection failed: " . $conn->connect_error . "</p>");
}

echo "<p style='color: green;'>✅ Conectado a la base de datos</p>";

// Obtener datos de la orden
$result = $conn->query("SELECT * FROM ordenes WHERE id = $order_id");
if ($result->num_rows == 0) {
    echo "<p style='color: red;'>❌ Orden no encontrada</p>";
    $conn->close();
    exit;
}

$orden = $result->fetch_assoc();
echo "<h2>Datos de la Orden:</h2>";
echo "<p>ID: {$orden['id']}, Número: {$orden['orderNumber']}, Código: {$orden['orderCode']}, Cliente: {$orden['clientName']}</p>";

// Obtener productos de la orden
$result = $conn->query("SELECT * FROM orden_productos WHERE orden_id = $order_id");
$productos = [];
$total = 0;

if ($result->num_rows > 0) {
    echo "<h3>Productos en la orden:</h3>";
    echo "<table border='1'><tr><th>Producto</th><th>Cantidad</th><th>Precio</th><th>Subtotal</th></tr>";

    while($row = $result->fetch_assoc()) {
        $productos[] = $row;
        $subtotal = $row['qty'] * $row['unitPrice'];
        $total += $subtotal;
        echo "<tr><td>{$row['productType']}</td><td>{$row['qty']}</td><td>{$row['unitPrice']}</td><td>$subtotal</td></tr>";
    }
    echo "</table>";
    echo "<p><strong>Total calculado: $$total</strong></p>";
} else {
    echo "<p style='color: orange;'>⚠️ No hay productos en la orden</p>";
    $total = 100.00; // Valor por defecto
}

// Obtener pagos de la orden
$result = $conn->query("SELECT * FROM orden_pagos WHERE orden_id = $order_id");
$pagos_orden = [];

if ($result->num_rows > 0) {
    echo "<h3>Pagos en la orden:</h3>";
    echo "<table border='1'><tr><th>ID</th><th>Monto</th><th>Método</th><th>Fecha</th><th>Nota</th></tr>";

    while($row = $result->fetch_assoc()) {
        $pagos_orden[] = $row;
        echo "<tr><td>{$row['id']}</td><td>{$row['amount']}</td><td>{$row['paymentMethod']}</td><td>{$row['paymentDate']}</td><td>{$row['notes']}</td></tr>";
    }
    echo "</table>";
} else {
    echo "<p style='color: orange;'>⚠️ La orden no tiene pagos</p>";
}

// Crear la factura
echo "<h2>Creando Factura...</h2>";

$numero_factura = "TEST-" . date('Ymd-His');
$fecha_emision = date('Y-m-d');
$fecha_vencimiento = date('Y-m-d', strtotime('+30 days'));

// Iniciar transacción
$conn->begin_transaction();

try {
    // Insertar factura
    $sql_factura = "INSERT INTO facturas (fecha_emision, fecha_vencimiento, numero_factura, cliente_id, orden_id, orden_code, total, metodo_pago, registrado_pago)
                    VALUES ('$fecha_emision', '$fecha_vencimiento', '$numero_factura', {$orden['clientId']}, {$orden['id']}, '{$orden['orderCode']}', $total, 'efectivo', 0)";

    if (!$conn->query($sql_factura)) {
        throw new Exception('Error creando factura: ' . $conn->error);
    }

    $factura_id = $conn->insert_id;
    echo "<p style='color: green;'>✅ Factura creada con ID: $factura_id</p>";

    // Insertar líneas de factura
    if (!empty($productos)) {
        echo "<h3>Insertando líneas de factura...</h3>";
        foreach ($productos as $producto) {
            $subtotal = $producto['qty'] * $producto['unitPrice'];
            $sql_linea = "INSERT INTO factura_lineas (factura_id, product, description, qty, precio_unitario, subtotal)
                         VALUES ($factura_id, '{$producto['productType']}', '{$producto['description']}', {$producto['qty']}, {$producto['unitPrice']}, $subtotal)";

            if (!$conn->query($sql_linea)) {
                throw new Exception('Error creando línea: ' . $conn->error);
            }
        }
        echo "<p style='color: green;'>✅ Líneas de factura insertadas</p>";
    }

    // Copiar pagos de la orden
    if (!empty($pagos_orden)) {
        echo "<h3>Copiando pagos de la orden...</h3>";
        $pagos_copiados = 0;

        foreach ($pagos_orden as $pago) {
            $sql_copy = "INSERT INTO factura_pagos (factura_id, orden_pago_id, amount, method, paymentDate, note)
                        VALUES ($factura_id, {$pago['id']}, {$pago['amount']}, '{$pago['paymentMethod']}', '{$pago['paymentDate']}', '{$pago['notes']}')";

            if (!$conn->query($sql_copy)) {
                throw new Exception('Error copiando pago: ' . $conn->error);
            }
            $pagos_copiados++;
        }
        echo "<p style='color: green;'>✅ $pagos_copiados pagos copiados de la orden</p>";
    }

    $conn->commit();
    echo "<p style='color: green;'>✅ Transacción completada exitosamente</p>";

    // Verificar la factura creada
    echo "<h2>Factura creada:</h2>";
    $result = $conn->query("SELECT f.*, COUNT(fp.id) as pagos_count FROM facturas f LEFT JOIN factura_pagos fp ON f.id = fp.factura_id WHERE f.id = $factura_id GROUP BY f.id");
    $factura = $result->fetch_assoc();

    echo "<table border='1'>";
    echo "<tr><th>ID</th><th>Número</th><th>Fecha Emisión</th><th>Total</th><th>Orden ID</th><th>Pagos</th></tr>";
    echo "<tr>";
    echo "<td>{$factura['id']}</td>";
    echo "<td>{$factura['numero_factura']}</td>";
    echo "<td>{$factura['fecha_emision']}</td>";
    echo "<td>{$factura['total']}</td>";
    echo "<td>{$factura['orden_id']}</td>";
    echo "<td>{$factura['pagos_count']}</td>";
    echo "</tr>";
    echo "</table>";

    // Enlace para ver la factura
    echo "<p><a href='http://localhost/Web%20Chacabana%202/invoices/view?id={$factura['numero_factura']}' target='_blank'>👁️ Ver Factura en la aplicación</a></p>";

} catch (Exception $e) {
    $conn->rollback();
    echo "<p style='color: red;'>❌ Error: " . $e->getMessage() . "</p>";
}

$conn->close();

echo "<hr>";
echo "<p><a href='check_invoices.php'>← Volver a la lista de facturas</a></p>";
echo "<p><a href='http://localhost/Web%20Chacabana%202/'>← Ir al inicio</a></p>";
?>
