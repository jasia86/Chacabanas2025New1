<?php
$conn = new mysqli('localhost', 'root', '', 'chacabanas2025E');
if ($conn->connect_error) {
    die('Error de conexión: ' . $conn->connect_error);
}

$result = $conn->query('SHOW COLUMNS FROM clientes LIKE "created_at"');
if ($result->num_rows == 0) {
    echo "Agregando campo created_at...\n";
    if ($conn->query('ALTER TABLE clientes ADD COLUMN created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP')) {
        echo "Campo created_at agregado exitosamente.\n";
    } else {
        echo "Error agregando campo: " . $conn->error . "\n";
    }
} else {
    echo "Campo created_at ya existe.\n";
}

$conn->close();
?>
