<?php
$servername = "localhost";
$username = "root";
$password = "";
$dbname = "chacabanas2025E";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    die('Connection failed: ' . $conn->connect_error);
}

echo "=== ÚLTIMAS FACTURAS CREADAS ===\n\n";

$result = $conn->query('SELECT id, numero_factura, fecha_emision, total, cliente_id FROM facturas ORDER BY id DESC LIMIT 5');
if ($result) {
    while($row = $result->fetch_assoc()) {
        echo 'ID: ' . $row['id'] . ' | Número: ' . $row['numero_factura'] . ' | Fecha: ' . $row['fecha_emision'] . ' | Total: ' . $row['total'] . ' | Cliente: ' . $row['cliente_id'] . "\n";
    }
}

echo "\n\n=== LÍNEAS DE LA FACTURA ID 17 ===\n\n";

$result2 = $conn->query('SELECT * FROM factura_lineas WHERE factura_id = 17');
if ($result2) {
    while($row = $result2->fetch_assoc()) {
        echo 'Producto: ' . $row['product'] . ' | Cantidad: ' . $row['qty'] . ' | Precio: ' . $row['precio_unitario'] . ' | Subtotal: ' . $row['subtotal'] . "\n";
    }
}

$conn->close();
?>
