<?php
// Script de prueba para verificar la copia de pagos
// Acceder desde el navegador: http://localhost/Web%20Chacabana%202/api/test_payment_copy.php

$servername = "localhost";
$username = "root";
$password = "";
$dbname = "chacabanas2025E";

echo "<h1>Prueba de copia de pagos</h1>";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    die("<p style='color: red;'>Connection failed: " . $conn->connect_error . "</p>");
}

echo "<p style='color: green;'>✅ Conectado a la base de datos</p>";

// Buscar órdenes con pagos
echo "<h2>Órdenes con pagos:</h2>";
$result = $conn->query("
    SELECT o.id, o.orderNumber, o.orderCode, COUNT(op.id) as pagos_count, SUM(op.amount) as total_pagos
    FROM ordenes o
    LEFT JOIN orden_pagos op ON o.id = op.orden_id
    GROUP BY o.id, o.orderNumber, o.orderCode
    HAVING pagos_count > 0
    LIMIT 5
");

if ($result->num_rows > 0) {
    echo "<table border='1'><tr><th>ID</th><th>Número</th><th>Código</th><th>Pagos</th><th>Total</th><th>Acción</th></tr>";
    while($row = $result->fetch_assoc()) {
        echo "<tr>";
        echo "<td>{$row['id']}</td>";
        echo "<td>{$row['orderNumber']}</td>";
        echo "<td>{$row['orderCode']}</td>";
        echo "<td>{$row['pagos_count']}</td>";
        echo "<td>{$row['total_pagos']}</td>";
        echo "<td><a href='test_create_invoice.php?order_id={$row['id']}'>Crear Factura de Prueba</a></td>";
        echo "</tr>";
    }
    echo "</table>";
} else {
    echo "<p style='color: orange;'>No se encontraron órdenes con pagos</p>";
}

// Mostrar facturas existentes con pagos
echo "<h2>Facturas con pagos copiados:</h2>";
$result = $conn->query("
    SELECT f.id, f.numero_factura, f.orden_id, COUNT(fp.id) as pagos_count, SUM(fp.amount) as total_pagos
    FROM facturas f
    LEFT JOIN factura_pagos fp ON f.id = fp.factura_id
    GROUP BY f.id, f.numero_factura, f.orden_id
    HAVING pagos_count > 0
    LIMIT 5
");

if ($result->num_rows > 0) {
    echo "<table border='1'><tr><th>ID</th><th>Número Factura</th><th>Orden ID</th><th>Pagos</th><th>Total</th></tr>";
    while($row = $result->fetch_assoc()) {
        echo "<tr>";
        echo "<td>{$row['id']}</td>";
        echo "<td>{$row['numero_factura']}</td>";
        echo "<td>{$row['orden_id']}</td>";
        echo "<td>{$row['pagos_count']}</td>";
        echo "<td>{$row['total_pagos']}</td>";
        echo "</tr>";
    }
    echo "</table>";
} else {
    echo "<p>No se encontraron facturas con pagos copiados</p>";
}

$conn->close();

echo "<hr>";
echo "<p><a href='http://localhost/Web%20Chacabana%202/'>← Volver al inicio</a></p>";
?>
