<?php
$servername = "localhost";
$username = "root";
$password = "";
$dbname = "chacabanas2025E";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

echo "Conectado a la base de datos\n";

// Verificar si existe la tabla factura_pagos
$result = $conn->query("SHOW TABLES LIKE 'factura_pagos'");
if ($result->num_rows > 0) {
    echo "✅ Tabla 'factura_pagos' ya existe\n";

    // Mostrar estructura
    $result = $conn->query("DESCRIBE factura_pagos");
    echo "Estructura actual:\n";
    while($row = $result->fetch_assoc()) {
        echo "  {$row['Field']} - {$row['Type']}\n";
    }

    // Contar registros
    $result = $conn->query("SELECT COUNT(*) as count FROM factura_pagos");
    $row = $result->fetch_assoc();
    echo "\nRegistros en factura_pagos: {$row['count']}\n";

} else {
    echo "❌ Tabla 'factura_pagos' NO existe, creando...\n";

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
        echo "✅ Tabla 'factura_pagos' creada exitosamente\n";
    } else {
        echo "❌ Error creando tabla: " . $conn->error . "\n";
    }
}

$conn->close();
?>
