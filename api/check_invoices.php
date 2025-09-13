<?php
// Script para verificar facturas existentes y crear una de prueba
// Acceder desde el navegador: http://localhost/Web%20Chacabana%202/api/check_invoices.php

$servername = "localhost";
$username = "root";
$password = "";
$dbname = "chacabanas2025E";

echo "<h1>Verificación de Facturas</h1>";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    die("<p style='color: red;'>Connection failed: " . $conn->connect_error . "</p>");
}

echo "<p style='color: green;'>✅ Conectado a la base de datos</p>";

// Verificar facturas existentes
echo "<h2>Facturas existentes:</h2>";
$result = $conn->query("SELECT COUNT(*) as count FROM facturas");
$row = $result->fetch_assoc();
echo "<p>Total de facturas: <strong>{$row['count']}</strong></p>";

if ($row['count'] > 0) {
    $result = $conn->query("SELECT f.id, f.numero_factura, f.fecha_emision, f.total, f.orden_id, f.orden_code, COUNT(fp.id) as pagos_count FROM facturas f LEFT JOIN factura_pagos fp ON f.id = fp.factura_id GROUP BY f.id, f.numero_factura, f.fecha_emision, f.total, f.orden_id, f.orden_code ORDER BY f.id DESC LIMIT 10");

    echo "<table border='1'>";
    echo "<tr><th>ID</th><th>Número</th><th>Fecha</th><th>Total</th><th>Orden ID</th><th>Orden Code</th><th>Pagos</th><th>Acción</th></tr>";

    while($row = $result->fetch_assoc()) {
        echo "<tr>";
        echo "<td>{$row['id']}</td>";
        echo "<td>{$row['numero_factura']}</td>";
        echo "<td>{$row['fecha_emision']}</td>";
        echo "<td>{$row['total']}</td>";
        echo "<td>{$row['orden_id']}</td>";
        echo "<td>{$row['orden_code']}</td>";
        echo "<td>{$row['pagos_count']}</td>";
        echo "<td><a href='http://localhost/Web%20Chacabana%202/invoices/view?id={$row['numero_factura']}' target='_blank'>Ver</a></td>";
        echo "</tr>";
    }
    echo "</table>";
} else {
    echo "<p style='color: orange;'>⚠️ No hay facturas en la base de datos</p>";
}

    // Verificar órdenes disponibles para crear facturas
    echo "<h2>Órdenes disponibles para crear facturas:</h2>";
    $result = $conn->query("SELECT o.id, o.orderNumber, o.orderCode, o.clientName, COUNT(op.id) as pagos_count, SUM(op.amount) as total_pagos FROM ordenes o LEFT JOIN orden_pagos op ON o.id = op.orden_id GROUP BY o.id, o.orderNumber, o.orderCode, o.clientName HAVING pagos_count > 0 ORDER BY o.id DESC LIMIT 10");

    if ($result->num_rows > 0) {
        echo "<table border='1'>";
        echo "<tr><th>ID</th><th>Número</th><th>Código</th><th>Cliente</th><th>Pagos</th><th>Total Pagos</th><th>Acción</th></tr>";

        while($row = $result->fetch_assoc()) {
            echo "<tr>";
            echo "<td>{$row['id']}</td>";
            echo "<td>{$row['orderNumber']}</td>";
            echo "<td>{$row['orderCode']}</td>";
            echo "<td>{$row['clientName']}</td>";
            echo "<td>{$row['pagos_count']}</td>";
            echo "<td>\${$row['total_pagos']}</td>";
            echo "<td><a href='create_test_invoice.php?order_id={$row['id']}' target='_blank'>Crear Factura</a></td>";
            echo "</tr>";
        }
        echo "</table>";
    } else {
        echo "<p style='color: orange;'>⚠️ No hay órdenes con pagos para crear facturas</p>";
        echo "<p><a href='create_multiple_test_orders.php'>➕ Crear órdenes de prueba</a></p>";
    }// Opción para crear una factura de prueba manual
echo "<h2>Crear Factura de Prueba Manual:</h2>";
echo "<form method='POST' action='create_manual_invoice.php'>";
echo "<label>Cliente ID: <input type='number' name='cliente_id' value='1' required></label><br>";
echo "<label>Número de Factura: <input type='text' name='numero_factura' value='TEST-" . date('Ymd-His') . "' required></label><br>";
echo "<label>Orden ID (opcional): <input type='number' name='orden_id'></label><br>";
echo "<label>Orden Code (opcional): <input type='text' name='orden_code'></label><br>";
echo "<label>Total: <input type='number' name='total' value='100.00' step='0.01' required></label><br>";
echo "<input type='submit' value='Crear Factura de Prueba'>";
echo "</form>";

$conn->close();

echo "<hr>";
echo "<h3>🔧 Herramientas de Diagnóstico:</h3>";
echo "<p><a href='diagnose_database.php'>🔍 Diagnosticar Base de Datos</a> - Verifica conexión y tablas</p>";
echo "<p><a href='test_invoice_form.html'>� Formulario de Prueba</a> - Crea facturas directamente</p>";
echo "<p><a href='view_debug_create_factura.php'>� Ver Log de Datos</a> - Datos que recibe la API</p>";
echo "<p><a href='view_error_log.php'>❌ Ver Log de Errores</a> - Errores detallados</p>";
echo "<p><a href='test_frontend_exact.php'>⚡ Simulación Frontend</a> - Prueba completa</p>";
echo "<p><a href='http://localhost/Web%20Chacabana%202/invoices/create'>🏠 Crear Factura (Frontend)</a> - Interfaz normal</p>";
echo "<p><a href='http://localhost/Web%20Chacabana%202/'>🏠 Volver al inicio</a></p>";
?>
