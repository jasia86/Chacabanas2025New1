<?php
// test-db.php - Verificar conexión y datos de la base de datos

header('Content-Type: text/html; charset=utf-8');

echo "<h1>Test Base de Datos - Chacabana</h1>";

// Configuración de la base de datos
$servername = "localhost";
$username = "root";
$password = "";
$dbname = "chacabanas2025E";

echo "<h2>1. Conexión a la base de datos</h2>";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    echo "<div style='color: red; padding: 10px; border: 1px solid red; margin: 10px 0;'>";
    echo "<strong>❌ Error de conexión:</strong> " . $conn->connect_error;
    echo "</div>";
    exit;
}

echo "<div style='color: green; padding: 10px; border: 1px solid green; margin: 10px 0;'>";
echo "<strong>✅ Conexión exitosa</strong> a la base de datos '$dbname'";
echo "</div>";

// Verificar tablas
echo "<h2>2. Verificación de tablas</h2>";

$tables = ['ordenes', 'orden_pagos', 'clientes'];
foreach ($tables as $table) {
    $result = $conn->query("SHOW TABLES LIKE '$table'");
    if ($result->num_rows > 0) {
        echo "<div style='color: green; margin: 5px 0;'>✅ Tabla '$table' existe</div>";
    } else {
        echo "<div style='color: red; margin: 5px 0;'>❌ Tabla '$table' NO existe</div>";
    }
}

// Verificar datos en ordenes
echo "<h2>3. Datos en tabla 'ordenes'</h2>";

$result = $conn->query("SELECT COUNT(*) as total FROM ordenes");
if ($result) {
    $row = $result->fetch_assoc();
    $total_ordenes = $row['total'];
    echo "<div style='background: #f0f0f0; padding: 10px; margin: 10px 0;'>";
    echo "<strong>Total de órdenes:</strong> $total_ordenes";
    echo "</div>";

    if ($total_ordenes > 0) {
        // Mostrar algunas órdenes
        echo "<h3>Primeras 3 órdenes:</h3>";
        $result = $conn->query("SELECT id, orderCode, clientName, total, status, created_at FROM ordenes LIMIT 3");

        echo "<table border='1' style='border-collapse: collapse; margin: 10px 0;'>";
        echo "<tr style='background: #ddd;'><th>ID</th><th>Código</th><th>Cliente</th><th>Total</th><th>Estado</th><th>Fecha</th></tr>";

        while ($row = $result->fetch_assoc()) {
            echo "<tr>";
            echo "<td>" . $row['id'] . "</td>";
            echo "<td>" . $row['orderCode'] . "</td>";
            echo "<td>" . $row['clientName'] . "</td>";
            echo "<td>$" . number_format($row['total'], 2) . "</td>";
            echo "<td>" . $row['status'] . "</td>";
            echo "<td>" . $row['created_at'] . "</td>";
            echo "</tr>";
        }
        echo "</table>";
    }
} else {
    echo "<div style='color: red; padding: 10px; border: 1px solid red; margin: 10px 0;'>";
    echo "<strong>❌ Error al consultar órdenes:</strong> " . $conn->error;
    echo "</div>";
}

// Verificar datos en orden_pagos
echo "<h2>4. Datos en tabla 'orden_pagos'</h2>";

$result = $conn->query("SELECT COUNT(*) as total FROM orden_pagos");
if ($result) {
    $row = $result->fetch_assoc();
    $total_pagos = $row['total'];
    echo "<div style='background: #f0f0f0; padding: 10px; margin: 10px 0;'>";
    echo "<strong>Total de pagos:</strong> $total_pagos";
    echo "</div>";

    if ($total_pagos > 0) {
        // Mostrar algunos pagos
        echo "<h3>Primeros 3 pagos:</h3>";
        $result = $conn->query("SELECT id, orden_id, amount, paymentDate, status FROM orden_pagos LIMIT 3");

        echo "<table border='1' style='border-collapse: collapse; margin: 10px 0;'>";
        echo "<tr style='background: #ddd;'><th>ID</th><th>Orden ID</th><th>Monto</th><th>Fecha</th><th>Estado</th></tr>";

        while ($row = $result->fetch_assoc()) {
            echo "<tr>";
            echo "<td>" . $row['id'] . "</td>";
            echo "<td>" . $row['orden_id'] . "</td>";
            echo "<td>$" . number_format($row['amount'], 2) . "</td>";
            echo "<td>" . $row['paymentDate'] . "</td>";
            echo "<td>" . $row['status'] . "</td>";
            echo "</tr>";
        }
        echo "</table>";
    }
} else {
    echo "<div style='color: red; padding: 10px; border: 1px solid red; margin: 10px 0;'>";
    echo "<strong>❌ Error al consultar pagos:</strong> " . $conn->error;
    echo "</div>";
}

$conn->close();

echo "<hr>";
echo "<p><strong>URLs de prueba:</strong></p>";
echo "<ul>";
echo "<li><a href='http://localhost/Web%20Chacabana%202/api/get_ordenes.php' target='_blank'>API get_ordenes.php</a></li>";
echo "<li><a href='http://localhost/Web%20Chacabana%202/test-api.html' target='_blank'>Test API (JavaScript)</a></li>";
echo "<li><a href='http://localhost:5174/' target='_blank'>Aplicación React (puerto 5174)</a></li>";
echo "</ul>";
?>
