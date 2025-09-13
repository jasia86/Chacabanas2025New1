<?php
$conn = new mysqli('localhost', 'root', '', 'chacabanas2025E');
if ($conn->connect_error) die('Connection failed: ' . $conn->connect_error);

$result = $conn->query('DESCRIBE factura_lineas');
echo 'Estructura de factura_lineas:\n';
while ($row = $result->fetch_assoc()) {
    echo '- ' . $row['Field'] . ' (' . $row['Type'] . ')\n';
}

$result = $conn->query('SELECT COUNT(*) as total FROM factura_lineas');
$row = $result->fetch_assoc();
echo '\nTotal de registros en factura_lineas: ' . $row['total'] . '\n';

$result = $conn->query('SELECT * FROM factura_lineas LIMIT 3');
echo '\nEjemplos de factura_lineas:\n';
while ($row = $result->fetch_assoc()) {
    echo json_encode($row) . '\n';
}

$conn->close();
?>
