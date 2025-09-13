<?php
// Script simple para crear la tabla factura_pagos
// Acceder desde el navegador: http://localhost/Web%20Chacabana%202/api/create_table_simple.php

$servername = "localhost";
$username = "root";
$password = "";
$dbname = "chacabanas2025E";

echo "<h1>Creando tabla factura_pagos</h1>";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    die("<p style='color: red;'>Connection failed: " . $conn->connect_error . "</p>");
}

echo "<p style='color: green;'>✅ Conectado a la base de datos</p>";

// Verificar si existe la tabla factura_pagos
$result = $conn->query("SHOW TABLES LIKE 'factura_pagos'");
if ($result->num_rows > 0) {
    echo "<p style='color: blue;'>✅ Tabla 'factura_pagos' ya existe</p>";

    // Mostrar estructura
    $result = $conn->query("DESCRIBE factura_pagos");
    echo "<h3>Estructura actual:</h3><ul>";
    while($row = $result->fetch_assoc()) {
        echo "<li>{$row['Field']} - {$row['Type']}</li>";
    }
    echo "</ul>";

    // Contar registros
    $result = $conn->query("SELECT COUNT(*) as count FROM factura_pagos");
    $row = $result->fetch_assoc();
    echo "<p>Registros en factura_pagos: <strong>{$row['count']}</strong></p>";

} else {
    echo "<p style='color: orange;'>❌ Tabla 'factura_pagos' NO existe, creando...</p>";

    // Crear tabla factura_pagos
    $sql = "CREATE TABLE factura_pagos (
        id INT AUTO_INCREMENT PRIMARY KEY,
        factura_id INT NOT NULL,
        orden_pago_id INT NULL,
        amount DECIMAL(10,2) NOT NULL,
        method VARCHAR(50),
        paymentDate DATETIME,
        note TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (factura_id) REFERENCES facturas(id) ON DELETE CASCADE,
        FOREIGN KEY (orden_pago_id) REFERENCES orden_pagos(id) ON DELETE SET NULL
    )";

    if ($conn->query($sql) === TRUE) {
        echo "<p style='color: green;'>✅ Tabla 'factura_pagos' creada exitosamente</p>";
    } else {
        echo "<p style='color: red;'>❌ Error creando tabla: " . $conn->error . "</p>";
    }
}

$conn->close();

echo "<hr>";
echo "<p><a href='http://localhost/Web%20Chacabana%202/'>← Volver al inicio</a></p>";
?>
