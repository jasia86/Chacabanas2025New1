<?php
$conn = new mysqli('localhost', 'root', '', 'chacabanas2025E');
if ($conn->connect_error) die('Connection failed: ' . $conn->connect_error);

$result = $conn->query('SHOW TABLES');
echo 'Tablas en la base de datos:\n';
while ($row = $result->fetch_array()) {
    echo '- ' . $row[0] . '\n';
}

$result = $conn->query('DESCRIBE factura_lineas');
echo '\n\nEstructura de factura_lineas:\n';
while ($row = $result->fetch_assoc()) {
    echo '- ' . $row['Field'] . ' (' . $row['Type'] . ')\n';
}

$result = $conn->query('DESCRIBE orden_pagos');
echo '\n\nEstructura de orden_pagos:\n';
while ($row = $result->fetch_assoc()) {
    echo '- ' . $row['Field'] . ' (' . $row['Type'] . ')\n';
}

// Verificar si hay datos en factura_lineas
$result = $conn->query('SELECT COUNT(*) as total FROM factura_lineas');
$row = $result->fetch_assoc();
echo '\n\nTotal de registros en factura_lineas: ' . $row['total'] . '\n';

// Verificar si hay datos en orden_pagos
$result = $conn->query('SELECT COUNT(*) as total FROM orden_pagos');
$row = $result->fetch_assoc();
echo 'Total de registros en orden_pagos: ' . $row['total'] . '\n';

// Mostrar algunos registros de ejemplo
$result = $conn->query('SELECT * FROM factura_lineas LIMIT 5');
echo '\n\nEjemplos de factura_lineas:\n';
while ($row = $result->fetch_assoc()) {
    echo json_encode($row) . '\n';
}

$result = $conn->query('SELECT * FROM orden_pagos LIMIT 5');
echo '\n\nEjemplos de orden_pagos:\n';
while ($row = $result->fetch_assoc()) {
    echo json_encode($row) . '\n';
}

$conn->close();
?>
