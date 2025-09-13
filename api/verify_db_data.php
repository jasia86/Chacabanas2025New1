<?php
$servername = "localhost";
$username = "root";
$password = "";
$dbname = "chacabanas2025E";

$conn = new mysqli($servername, $username, $password, $dbname);
if ($conn->connect_error) {
    die('Connection failed: ' . $conn->connect_error);
}
echo 'Conectado a la base de datos\n';

// Verificar tablas
$tables = ['clientes', 'ordenes', 'orden_productos', 'facturas'];
foreach ($tables as $table) {
    $result = $conn->query("SHOW TABLES LIKE '$table'");
    if ($result && $result->num_rows > 0) {
        echo "✓ Tabla $table existe\n";
        $count_result = $conn->query("SELECT COUNT(*) as count FROM $table");
        if ($count_result) {
            $count = $count_result->fetch_assoc()['count'];
            echo "  - Registros: $count\n";
        }
    } else {
        echo "✗ Tabla $table NO existe\n";
    }
}

// Mostrar algunos datos de ejemplo
echo "\n--- Datos de ejemplo ---\n";

echo "\nClientes (últimos 3):\n";
$result = $conn->query("SELECT id, name, email, phone FROM clientes ORDER BY id DESC LIMIT 3");
if ($result && $result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        echo "  ID: {$row['id']}, Name: {$row['name']}, Email: {$row['email']}\n";
    }
}

echo "\nÓrdenes (últimas 3):\n";
$result = $conn->query("SELECT id, orderCode, clientId, clientName FROM ordenes ORDER BY id DESC LIMIT 3");
if ($result && $result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        echo "  ID: {$row['id']}, OrderCode: {$row['orderCode']}, ClientID: {$row['clientId']}, ClientName: {$row['clientName']}\n";
    }
}

echo "\nFacturas (últimas 3):\n";
$result = $conn->query("SELECT id, numero_factura, cliente_id, orden_id FROM facturas ORDER BY id DESC LIMIT 3");
if ($result && $result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        echo "  ID: {$row['id']}, Numero: {$row['numero_factura']}, ClientID: {$row['cliente_id']}, OrderID: {$row['orden_id']}\n";
    }
}

$conn->close();
?>
