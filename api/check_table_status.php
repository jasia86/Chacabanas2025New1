<?php
// Script para verificar la tabla factura_pagos
// Acceder desde el navegador: http://localhost/Web%20Chacabana%202/api/check_table_status.php

$servername = "localhost";
$username = "root";
$password = "";
$dbname = "chacabanas2025E";

echo "<h1>Estado de la tabla factura_pagos</h1>";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    die("<p style='color: red;'>Connection failed: " . $conn->connect_error . "</p>");
}

echo "<p style='color: green;'>✅ Conectado a la base de datos</p>";

// Verificar si existe la tabla factura_pagos
$result = $conn->query("SHOW TABLES LIKE 'factura_pagos'");
if ($result->num_rows > 0) {
    echo "<p style='color: green;'>✅ Tabla 'factura_pagos' existe</p>";

    // Mostrar estructura
    $result = $conn->query("DESCRIBE factura_pagos");
    echo "<h3>Estructura:</h3><table border='1'><tr><th>Campo</th><th>Tipo</th><th>Null</th><th>Key</th><th>Default</th><th>Extra</th></tr>";
    while($row = $result->fetch_assoc()) {
        echo "<tr><td>{$row['Field']}</td><td>{$row['Type']}</td><td>{$row['Null']}</td><td>{$row['Key']}</td><td>{$row['Default']}</td><td>{$row['Extra']}</td></tr>";
    }
    echo "</table>";

    // Contar registros
    $result = $conn->query("SELECT COUNT(*) as count FROM factura_pagos");
    $row = $result->fetch_assoc();
    echo "<p>Registros en factura_pagos: <strong>{$row['count']}</strong></p>";

    // Mostrar algunos registros si existen
    if ($row['count'] > 0) {
        $result = $conn->query("SELECT * FROM factura_pagos LIMIT 5");
        echo "<h3>Primeros 5 registros:</h3><table border='1'><tr><th>ID</th><th>Factura ID</th><th>Orden Pago ID</th><th>Monto</th><th>Método</th><th>Fecha</th><th>Nota</th></tr>";
        while($row = $result->fetch_assoc()) {
            echo "<tr><td>{$row['id']}</td><td>{$row['factura_id']}</td><td>{$row['orden_pago_id']}</td><td>{$row['amount']}</td><td>{$row['method']}</td><td>{$row['paymentDate']}</td><td>{$row['note']}</td></tr>";
        }
        echo "</table>";
    }

} else {
    echo "<p style='color: red;'>❌ Tabla 'factura_pagos' NO existe</p>";
}

// Verificar también la tabla orden_pagos
$result = $conn->query("SHOW TABLES LIKE 'orden_pagos'");
if ($result->num_rows > 0) {
    $result = $conn->query("SELECT COUNT(*) as count FROM orden_pagos");
    $row = $result->fetch_assoc();
    echo "<p>Registros en orden_pagos: <strong>{$row['count']}</strong></p>";
} else {
    echo "<p style='color: red;'>❌ Tabla 'orden_pagos' NO existe</p>";
}

$conn->close();

echo "<hr>";
echo "<p><a href='http://localhost/Web%20Chacabana%202/'>← Volver al inicio</a></p>";
?>
