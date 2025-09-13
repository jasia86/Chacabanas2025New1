<?php
// test-payments-data.php - Verificar datos de pagos y fechas

header('Content-Type: text/html; charset=utf-8');

echo "<h1>Test Datos de Pagos - Chacabana</h1>";

// Configuración de la base de datos
$servername = "localhost";
$username = "root";
$password = "";
$dbname = "chacabanas2025E";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    echo "<div style='color: red; padding: 10px; border: 1px solid red; margin: 10px 0;'>";
    echo "<strong>❌ Error de conexión:</strong> " . $conn->connect_error;
    echo "</div>";
    exit;
}

echo "<div style='background: #e6ffe6; padding: 10px; border: 1px solid green; margin: 10px 0;'>";
echo "<strong>✅ Conexión exitosa</strong> a la base de datos";
echo "</div>";

// Verificar pagos con fechas
echo "<h2>1. Pagos con fechas</h2>";

$result = $conn->query("SELECT COUNT(*) as total FROM orden_pagos WHERE paymentDate IS NOT NULL AND paymentDate != ''");
if ($result) {
    $row = $result->fetch_assoc();
    $total_pagos_con_fecha = $row['total'];
    echo "<div style='background: #f0f0f0; padding: 10px; margin: 10px 0;'>";
    echo "<strong>Pagos con fecha:</strong> $total_pagos_con_fecha";
    echo "</div>";
}

$result = $conn->query("SELECT COUNT(*) as total FROM orden_pagos WHERE paymentDate IS NULL OR paymentDate = ''");
if ($result) {
    $row = $result->fetch_assoc();
    $total_pagos_sin_fecha = $row['total'];
    echo "<div style='background: #fff0f0; padding: 10px; margin: 10px 0;'>";
    echo "<strong>Pagos sin fecha:</strong> $total_pagos_sin_fecha";
    echo "</div>";
}

// Mostrar algunos pagos con fechas
echo "<h3>Primeros 5 pagos con fecha:</h3>";

$result = $conn->query("SELECT p.id, p.orden_id, p.amount, p.paymentDate, p.created_at, o.orderCode
                       FROM orden_pagos p
                       LEFT JOIN ordenes o ON p.orden_id = o.id
                       WHERE p.paymentDate IS NOT NULL AND p.paymentDate != ''
                       ORDER BY p.paymentDate DESC
                       LIMIT 5");

if ($result && $result->num_rows > 0) {
    echo "<table border='1' style='border-collapse: collapse; margin: 10px 0;'>";
    echo "<tr style='background: #ddd;'><th>ID</th><th>Orden</th><th>Monto</th><th>Fecha Pago</th><th>Fecha Creación</th></tr>";

    while ($row = $result->fetch_assoc()) {
        echo "<tr>";
        echo "<td>" . $row['id'] . "</td>";
        echo "<td>" . ($row['orderCode'] ?: 'N/A') . "</td>";
        echo "<td>$" . number_format($row['amount'], 2) . "</td>";
        echo "<td>" . $row['paymentDate'] . "</td>";
        echo "<td>" . $row['created_at'] . "</td>";
        echo "</tr>";
    }
    echo "</table>";
} else {
    echo "<div style='color: orange; padding: 10px; border: 1px solid orange; margin: 10px 0;'>";
    echo "<strong>⚠️ No hay pagos con fechas válidas</strong>";
    echo "</div>";
}

// Verificar fechas del mes actual
echo "<h2>2. Pagos del mes actual</h2>";

$currentMonth = date('Y-m');
$currentYear = date('Y');
$currentMonthNum = date('m');

echo "<div style='background: #f0f8ff; padding: 10px; margin: 10px 0;'>";
echo "<strong>Mes actual:</strong> $currentMonth (Año: $currentYear, Mes: $currentMonthNum)";
echo "</div>";

$query = "SELECT COUNT(*) as total FROM orden_pagos
          WHERE (paymentDate LIKE '$currentMonth%' OR DATE(created_at) LIKE '$currentYear-$currentMonthNum%')
          AND amount > 0";

$result = $conn->query($query);
if ($result) {
    $row = $result->fetch_assoc();
    $pagos_mes_actual = $row['total'];
    echo "<div style='background: #e6f3ff; padding: 10px; margin: 10px 0;'>";
    echo "<strong>Pagos en el mes actual:</strong> $pagos_mes_actual";
    echo "</div>";
}

// Mostrar pagos del mes actual
$result = $conn->query("SELECT p.id, p.orden_id, p.amount, p.paymentDate, p.created_at, o.orderCode
                       FROM orden_pagos p
                       LEFT JOIN ordenes o ON p.orden_id = o.id
                       WHERE (p.paymentDate LIKE '$currentMonth%' OR DATE(p.created_at) LIKE '$currentYear-$currentMonthNum%')
                       AND p.amount > 0
                       ORDER BY COALESCE(p.paymentDate, p.created_at) DESC
                       LIMIT 10");

if ($result && $result->num_rows > 0) {
    echo "<h3>Pagos del mes actual:</h3>";
    echo "<table border='1' style='border-collapse: collapse; margin: 10px 0;'>";
    echo "<tr style='background: #ddd;'><th>ID</th><th>Orden</th><th>Monto</th><th>Fecha Pago</th><th>Fecha Creación</th></tr>";

    while ($row = $result->fetch_assoc()) {
        echo "<tr>";
        echo "<td>" . $row['id'] . "</td>";
        echo "<td>" . ($row['orderCode'] ?: 'N/A') . "</td>";
        echo "<td>$" . number_format($row['amount'], 2) . "</td>";
        echo "<td>" . $row['paymentDate'] . "</td>";
        echo "<td>" . $row['created_at'] . "</td>";
        echo "</tr>";
    }
    echo "</table>";
} else {
    echo "<div style='color: red; padding: 10px; border: 1px solid red; margin: 10px 0;'>";
    echo "<strong>❌ No hay pagos en el mes actual</strong>";
    echo "</div>";
}

// Verificar si hay órdenes sin pagos
echo "<h2>3. Órdenes sin pagos</h2>";

$result = $conn->query("SELECT COUNT(*) as total FROM ordenes o
                       WHERE NOT EXISTS (SELECT 1 FROM orden_pagos p WHERE p.orden_id = o.id)");

if ($result) {
    $row = $result->fetch_assoc();
    $ordenes_sin_pagos = $row['total'];
    echo "<div style='background: #fff0f0; padding: 10px; margin: 10px 0;'>";
    echo "<strong>Órdenes sin pagos:</strong> $ordenes_sin_pagos";
    echo "</div>";
}

$conn->close();

echo "<hr>";
echo "<p><strong>URLs de diagnóstico:</strong></p>";
echo "<ul>";
echo "<li><a href='http://localhost/Web%20Chacabana%202/test-db.php' target='_blank'>Test Base de Datos</a></li>";
echo "<li><a href='http://localhost/Web%20Chacabana%202/test-api.html' target='_blank'>Test API</a></li>";
echo "<li><a href='http://localhost/Web%20Chacabana%202/test-chart-function.html' target='_blank'>Test Función Gráfico</a></li>";
echo "<li><a href='http://localhost:5174/' target='_blank'>Aplicación React</a></li>";
echo "</ul>";

echo "<hr>";
echo "<h3>Posibles problemas identificados:</h3>";
echo "<ul>";
echo "<li>❌ <strong>Pagos sin fechas:</strong> Si hay muchos pagos sin paymentDate, el gráfico no podrá agruparlos por día</li>";
echo "<li>❌ <strong>Fechas en formato incorrecto:</strong> Las fechas deben estar en formato YYYY-MM-DD o ISO</li>";
echo "<li>❌ <strong>Pagos con amount = 0:</strong> Los pagos con monto 0 no se muestran en el gráfico</li>";
echo "<li>❌ <strong>Problemas de zona horaria:</strong> Las fechas pueden no coincidir con el mes actual</li>";
echo "</ul>";
?>
