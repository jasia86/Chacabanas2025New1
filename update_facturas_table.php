<?php
// update_facturas_table.php - Agregar campos para relacionar facturas con órdenes

$servername = "localhost";
$username = "root";
$password = "";
$dbname = "chacabanas2025E";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    die("Conexión fallida: " . $conn->connect_error);
}

// Agregar campos para relacionar con la orden
$sql = "ALTER TABLE facturas
        ADD COLUMN orden_id INT(11) NULL AFTER cliente_id,
        ADD COLUMN orden_code VARCHAR(50) NULL AFTER orden_id,
        ADD FOREIGN KEY (orden_id) REFERENCES ordenes(id) ON DELETE SET NULL";

if ($conn->query($sql) === TRUE) {
    echo "Campos agregados exitosamente a la tabla facturas\n";
} else {
    echo "Error agregando campos: " . $conn->error . "\n";
}

// Crear tabla para pagos de facturas (si no existe)
$sql2 = "CREATE TABLE IF NOT EXISTS factura_pagos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    factura_id INT NOT NULL,
    orden_pago_id INT NULL,
    amount DECIMAL(10,2) NOT NULL,
    method VARCHAR(50) DEFAULT 'efectivo',
    paymentDate DATE DEFAULT CURRENT_DATE,
    note TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (factura_id) REFERENCES facturas(id) ON DELETE CASCADE,
    FOREIGN KEY (orden_pago_id) REFERENCES orden_pagos(id) ON DELETE SET NULL
)";

if ($conn->query($sql2) === TRUE) {
    echo "Tabla factura_pagos creada/verificada exitosamente\n";
} else {
    echo "Error creando tabla factura_pagos: " . $conn->error . "\n";
}

$conn->close();
?>
