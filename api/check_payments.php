<?php
$servername = "localhost";
$username = "root";
$password = "";
$dbname = "chacabanas2025E";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    die('Connection failed: ' . $conn->connect_error);
}

echo "=== ESTRUCTURA DE TABLAS DE PAGOS ===\n\n";

// Verificar tabla factura_pagos
echo "TABLA factura_pagos:\n";
$result = $conn->query('DESCRIBE factura_pagos');
if ($result) {
    while($row = $result->fetch_assoc()) {
        echo $row['Field'] . ' - ' . $row['Type'] . ' - ' . ($row['Null'] == 'YES' ? 'NULL' : 'NOT NULL') . "\n";
    }
}

echo "\n\nTABLA orden_pagos:\n";
$result2 = $conn->query('DESCRIBE orden_pagos');
if ($result2) {
    while($row = $result2->fetch_assoc()) {
        echo $row['Field'] . ' - ' . $row['Type'] . ' - ' . ($row['Null'] == 'YES' ? 'NULL' : 'NOT NULL') . "\n";
    }
}

echo "\n\n=== PAGOS DE LA FACTURA ID 17 ===\n";
$result3 = $conn->query('SELECT * FROM factura_pagos WHERE factura_id = 17');
if ($result3 && $result3->num_rows > 0) {
    while($row = $result3->fetch_assoc()) {
        echo 'ID: ' . $row['id'] . ' | Factura: ' . $row['factura_id'] . ' | Orden Pago: ' . $row['orden_pago_id'] . ' | Monto: ' . $row['amount'] . ' | Método: ' . $row['method'] . ' | Fecha: ' . $row['paymentDate'] . "\n";
    }
} else {
    echo "No hay pagos registrados para la factura ID 17\n";
}

echo "\n\n=== PAGOS DE LA ORDEN RELACIONADA ===\n";
$result4 = $conn->query('SELECT op.* FROM orden_pagos op INNER JOIN facturas f ON f.orden_id = op.orden_id WHERE f.id = 17');
if ($result4 && $result4->num_rows > 0) {
    while($row = $result4->fetch_assoc()) {
        echo 'ID: ' . $row['id'] . ' | Orden: ' . $row['orden_id'] . ' | Monto: ' . $row['amount'] . ' | Método: ' . $row['paymentMethod'] . ' | Fecha: ' . $row['paymentDate'] . "\n";
    }
} else {
    echo "No hay pagos de orden relacionados con la factura ID 17\n";
}

echo "\n\n=== DETALLES DE LA FACTURA ID 17 ===\n";
$result5 = $conn->query('SELECT * FROM facturas WHERE id = 17');
if ($result5 && $result5->num_rows > 0) {
    $row = $result5->fetch_assoc();
    echo 'ID: ' . $row['id'] . "\n";
    echo 'Número: ' . $row['numero_factura'] . "\n";
    echo 'Cliente ID: ' . $row['cliente_id'] . "\n";
    echo 'Orden ID: ' . $row['orden_id'] . "\n";
    echo 'Orden Code: ' . $row['orden_code'] . "\n";
    echo 'Total: ' . $row['total'] . "\n";
    echo 'Método de pago: ' . $row['metodo_pago'] . "\n";
    echo 'Registrado pago: ' . $row['registrado_pago'] . "\n";
}

$conn->close();
?>
