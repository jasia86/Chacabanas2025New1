<?php
$servername = "localhost";
$username = "root";
$password = "";
$dbname = "chacabanas2025E";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    die('Connection failed: ' . $conn->connect_error);
}

// Verificar datos exactos de la factura
$sql = "SELECT f.id, f.total, f.registrado_pago FROM facturas WHERE numero_factura = 'INV-00001'";
$result = $conn->query($sql);

if ($result->num_rows > 0) {
    $factura = $result->fetch_assoc();
    echo "Factura ID: " . $factura['id'] . "\n";
    echo "Total: " . $factura['total'] . "\n";
    echo "Registrado pago: " . $factura['registrado_pago'] . "\n";

    // Verificar pagos exactos
    $sql_pagos = "SELECT amount FROM factura_pagos WHERE factura_id = " . $factura['id'];
    $result_pagos = $conn->query($sql_pagos);

    $total_pagos = 0;
    echo "Pagos individuales:\n";
    while ($pago = $result_pagos->fetch_assoc()) {
        echo "- " . $pago['amount'] . "\n";
        $total_pagos += floatval($pago['amount']);
    }

    echo "Total pagos: " . $total_pagos . "\n";
    echo "Diferencia: " . ($factura['total'] - $total_pagos) . "\n";
    echo "Es pagada (diferencia <= 0.01): " . (($factura['total'] - $total_pagos) <= 0.01 ? 'SÍ' : 'NO') . "\n";
    echo "Es pagada (diferencia == 0): " . (($factura['total'] - $total_pagos) == 0 ? 'SÍ' : 'NO') . "\n";
}

$conn->close();
?>
