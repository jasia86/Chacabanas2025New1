<?php
$conn = new mysqli('localhost', 'root', '', 'chacabanas2025E');
if ($conn->connect_error) {
    die('Error de conexión: ' . $conn->connect_error);
}

$result = $conn->query('DESCRIBE inventario');
if ($result) {
    echo "Estructura de la tabla inventario:\n";
    while ($row = $result->fetch_assoc()) {
        echo $row['Field'] . ' - ' . $row['Type'] . ' - ' . $row['Null'] . ' - ' . ($row['Default'] ?? 'NULL') . "\n";
    }
} else {
    echo 'Error obteniendo estructura: ' . $conn->error;
}

// Verificar si hay datos
$result = $conn->query('SELECT COUNT(*) as count FROM inventario');
if ($result) {
    $count = $result->fetch_assoc()['count'];
    echo "\nTotal de productos en inventario: $count\n";

    if ($count > 0) {
        echo "\nPrimeros 5 productos:\n";
        $result = $conn->query('SELECT * FROM inventario LIMIT 5');
        while ($row = $result->fetch_assoc()) {
            echo "ID: {$row['id']}, Name: {$row['name']}, SKU: {$row['sku']}, Stock: {$row['stock']}\n";
        }
    }
}

$conn->close();
?>
