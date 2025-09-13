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
    echo "✅ Tabla 'factura_pagos' existe\n";

    // Mostrar estructura
    $result = $conn->query("DESCRIBE factura_pagos");
    echo "Estructura:\n";
    while($row = $result->fetch_assoc()) {
        echo "  {$row['Field']} - {$row['Type']}\n";
    }

    // Contar registros
    $result = $conn->query("SELECT COUNT(*) as count FROM factura_pagos");
    $row = $result->fetch_assoc();
    echo "\nRegistros en factura_pagos: {$row['count']}\n";

} else {
    echo "❌ Tabla 'factura_pagos' NO existe\n";
}

// Verificar orden_pagos
$result = $conn->query("SHOW TABLES LIKE 'orden_pagos'");
if ($result->num_rows > 0) {
    echo "✅ Tabla 'orden_pagos' existe\n";

    $result = $conn->query("SELECT COUNT(*) as count FROM orden_pagos");
    $row = $result->fetch_assoc();
    echo "Registros en orden_pagos: {$row['count']}\n";

    if ($row['count'] > 0) {
        $result = $conn->query("SELECT id, orden_id, amount, paymentMethod FROM orden_pagos LIMIT 3");
        echo "Ejemplos de pagos:\n";
        while($row = $result->fetch_assoc()) {
            echo "  ID: {$row['id']}, Orden: {$row['orden_id']}, Monto: {$row['amount']}, Método: {$row['paymentMethod']}\n";
        }
    }
} else {
    echo "❌ Tabla 'orden_pagos' NO existe\n";
}

$conn->close();
?>
