<?php
// create_factura_pagos_table.php - Crear tabla para pagos de facturas

$servername = "localhost";
$username = "root";
$password = "";
$dbname = "chacabanas2025E";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    die("Conexión fallida: " . $conn->connect_error);
}

// Crear tabla factura_pagos
$sql = "CREATE TABLE IF NOT EXISTS factura_pagos (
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

if ($conn->query($sql) === TRUE) {
    echo "Tabla factura_pagos creada exitosamente\n";
} else {
    echo "Error creando tabla: " . $conn->error . "\n";
}

$conn->close();
?>
