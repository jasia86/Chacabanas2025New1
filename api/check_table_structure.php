<?php
$conn = new mysqli('localhost', 'root', '', 'chacabanas2025E');
if ($conn->connect_error) {
    die('Error de conexión: ' . $conn->connect_error);
}

$result = $conn->query('DESCRIBE clientes');
if ($result) {
    echo "Estructura de la tabla clientes:\n";
    while ($row = $result->fetch_assoc()) {
        echo $row['Field'] . ' - ' . $row['Type'] . ' - ' . $row['Null'] . ' - ' . ($row['Default'] ?? 'NULL') . "\n";
    }
} else {
    echo 'Error obteniendo estructura: ' . $conn->error;
}

$conn->close();
?>
