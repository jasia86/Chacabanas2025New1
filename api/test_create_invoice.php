<?php
// Script para probar la creación de factura con copia de pagos
// Acceder desde el navegador: http://localhost/Web%20Chacabana%202/api/test_create_invoice.php?order_id=X

$servername = "localhost";
$username = "root";
$password = "";
$dbname = "chacabanas2025E";

$order_id = $_GET['order_id'] ?? null;

echo "<h1>Prueba de creación de factura con copia de pagos</h1>";

if (!$order_id) {
    echo "<p style='color: red;'>❌ No se especificó order_id</p>";
    echo "<p><a href='test_payment_copy.php'>← Volver</a></p>";
    exit;
}

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    die("<p style='color: red;'>Connection failed: " . $conn->connect_error . "</p>");
}

echo "<p style='color: green;'>✅ Conectado a la base de datos</p>";

// Verificar que la orden existe y tiene pagos
$result = $conn->query("SELECT * FROM ordenes WHERE id = $order_id");
if ($result->num_rows == 0) {
    echo "<p style='color: red;'>❌ Orden no encontrada</p>";
    $conn->close();
    exit;
}

$orden = $result->fetch_assoc();
echo "<h2>Orden encontrada:</h2>";
echo "<p>ID: {$orden['id']}, Número: {$orden['orderNumber']}, Código: {$orden['orderCode']}</p>";

// Verificar pagos de la orden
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

// Simular creación de factura
echo "<h2>Simulando creación de factura...</h2>";

// Insertar factura de prueba
$numero_factura = "TEST-" . date('Ymd-His');
$sql_factura = "INSERT INTO facturas (fecha_emision, fecha_vencimiento, numero_factura, cliente_id, orden_id, orden_code, total, metodo_pago)
                VALUES (CURDATE(), DATE_ADD(CURDATE(), INTERVAL 30 DAY), '$numero_factura', {$orden['clientId']}, {$orden['id']}, '{$orden['orderCode']}', 100.00, 'efectivo')";

if ($conn->query($sql_factura)) {
    $factura_id = $conn->insert_id;
    echo "<p style='color: green;'>✅ Factura creada con ID: $factura_id</p>";

    // Copiar pagos de la orden a la factura
    if (!empty($pagos_orden)) {
        echo "<h3>Copiando pagos...</h3>";
        $copiados = 0;
        foreach ($pagos_orden as $pago) {
            $sql_copy = "INSERT INTO factura_pagos (factura_id, orden_pago_id, amount, method, paymentDate, note)
                        VALUES ($factura_id, {$pago['id']}, {$pago['amount']}, '{$pago['paymentMethod']}', '{$pago['paymentDate']}', '{$pago['notes']}')";

            if ($conn->query($sql_copy)) {
                $copiados++;
                echo "<p style='color: green;'>✅ Pago copiado: {$pago['amount']} ({$pago['paymentMethod']})</p>";
            } else {
                echo "<p style='color: red;'>❌ Error copiando pago: " . $conn->error . "</p>";
            }
        }
        echo "<p><strong>Total pagos copiados: $copiados</strong></p>";
    }

    // Verificar pagos en la factura
    $result = $conn->query("SELECT * FROM factura_pagos WHERE factura_id = $factura_id");
    if ($result->num_rows > 0) {
        echo "<h3>Pagos en la factura creada:</h3>";
        echo "<table border='1'><tr><th>ID</th><th>Factura ID</th><th>Orden Pago ID</th><th>Monto</th><th>Método</th><th>Fecha</th></tr>";
        while($row = $result->fetch_assoc()) {
            echo "<tr><td>{$row['id']}</td><td>{$row['factura_id']}</td><td>{$row['orden_pago_id']}</td><td>{$row['amount']}</td><td>{$row['method']}</td><td>{$row['paymentDate']}</td></tr>";
        }
        echo "</table>";
    }

} else {
    echo "<p style='color: red;'>❌ Error creando factura: " . $conn->error . "</p>";
}

$conn->close();

echo "<hr>";
echo "<p><a href='test_payment_copy.php'>← Volver a la lista</a></p>";
echo "<p><a href='http://localhost/Web%20Chacabana%202/'>← Ir al inicio</a></p>";
?>
