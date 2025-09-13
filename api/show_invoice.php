<?php
$servername = "localhost";
$username = "root";
$password = "";
$dbname = "chacabanas2025E";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    die('Connection failed: ' . $conn->connect_error);
}

function tableExists($conn, $tableName) {
    $tbl = $conn->real_escape_string($tableName);
    $res = $conn->query("SHOW TABLES LIKE '" . $tbl . "'");
    return ($res && $res->num_rows > 0);
}

// Obtener datos de la factura
$sql = "SELECT f.*, c.name as cliente_name, c.phone as cliente_phone, c.email as cliente_email
        FROM facturas f
        LEFT JOIN clientes c ON f.cliente_id = c.id
        WHERE f.numero_factura = 'INV-00001'";
$result = $conn->query($sql);

if ($result->num_rows > 0) {
    $factura = $result->fetch_assoc();

    // Obtener líneas de la factura (si la tabla existe)
    $result_lineas = null;
    if (tableExists($conn, 'factura_lineas')) {
        $sql_lineas = "SELECT * FROM factura_lineas WHERE factura_id = " . $factura['id'];
        $result_lineas = $conn->query($sql_lineas);
    }

    // Obtener pagos - consultar la tabla correcta según si hay orden asociada y si factura_pagos existe
    $total_pagos = 0.00;
    if ($factura['orden_id'] > 0) {
        $orden_id = intval($factura['orden_id']);
        // Sumar pagos de factura_pagos (si existe) y orden_pagos no duplicados
        if (tableExists($conn, 'factura_pagos')) {
            $sql_pagos = "SELECT COALESCE(SUM(amount),0) as total_pagos FROM (
                                                SELECT amount FROM factura_pagos WHERE factura_id = " . $factura['id'] . "
                                                UNION ALL
                                                SELECT op.amount as amount FROM orden_pagos op WHERE op.orden_id = " . $orden_id . " AND op.id NOT IN (SELECT orden_pago_id FROM factura_pagos WHERE factura_id = " . $factura['id'] . ")
                                            ) as todos_pagos";
        } else {
            // Si no existe factura_pagos, sumar sólo orden_pagos
            $sql_pagos = "SELECT COALESCE(SUM(amount),0) as total_pagos FROM orden_pagos WHERE orden_id = " . $orden_id;
        }
    } else {
        // Sin orden: si existe factura_pagos, sumar desde ahí; si no, total 0
        if (tableExists($conn, 'factura_pagos')) {
            $sql_pagos = "SELECT COALESCE(SUM(amount),0) as total_pagos FROM factura_pagos WHERE factura_id = " . $factura['id'];
        } else {
            $sql_pagos = null;
        }
    }

    if ($sql_pagos) {
        $result_pagos = $conn->query($sql_pagos);
        if ($result_pagos && $result_pagos->num_rows > 0) {
            $pago_data = $result_pagos->fetch_assoc();
            $total_pagos = floatval($pago_data['total_pagos'] ?? 0);
        }
    }

    // Usar bcmath para cálculos precisos con decimales
    $factura_total = number_format($factura['total'], 2, '.', '');
    $pagos_total = number_format($total_pagos, 2, '.', '');
    
    // Calcular pendiente con precisión
    $pendiente = bcsub($factura_total, $pagos_total, 2);
    
    // Determinar estado con comparación precisa
    $estado_pago = (bccomp($pendiente, '0.00', 2) <= 0) ? 'Pagada' : 'Pendiente';

    echo "=====================================\n";
    echo "         CHACABANASRD\n";
    echo "=====================================\n\n";

    echo "Orden de Producción\n";
    echo "Factura: " . $factura['numero_factura'] . "\n";
    echo "Fecha de vencimiento: " . date('d/m/Y', strtotime($factura['fecha_vencimiento'])) . "\n";
    echo "Fecha de emisión: " . date('d/m/Y', strtotime($factura['fecha_emision'])) . "\n\n";

    echo "Facturado a:\n";
    echo $factura['cliente_name'] . "\n";
    echo "Tel: " . $factura['cliente_phone'] . "\n\n";

    echo "Detalles de pago:\n";
    echo "Avance (pagos registrados): RD$" . number_format($total_pagos, 2) . "\n";
    echo "Restante: RD$" . number_format(floatval($pendiente), 2) . "\n";
    echo "Total pendiente: RD$" . number_format(floatval($pendiente), 2) . "\n";
    echo "Estado del pago: " . $estado_pago . "\n";
    echo "Titular: " . $factura['cliente_name'] . "\n";
    echo "Método de pago: " . $factura['metodo_pago'] . "\n\n";

    echo "Service                    Rate       QTY     Amount\n";
    echo "--------------------------------------------------\n";

    while ($linea = $result_lineas->fetch_assoc()) {
        $product = str_pad($linea['product'], 25);
        $rate = str_pad('RD$' . number_format($linea['precio_unitario'], 2), 10);
        $qty = str_pad($linea['qty'], 7);
        $amount = 'RD$' . number_format($linea['subtotal'], 2);

        echo $product . $rate . $qty . $amount . "\n";
        if (!empty($linea['description'])) {
            echo $linea['description'] . "\n";
        }
    }

    echo "\n";
    echo "Subtotal                  + RD$" . number_format($factura['total'], 2) . "\n";
    echo "ITBS estimado (18%)       + RD$0.00\n";
    echo "TOTAL                     = RD$" . number_format($factura['total'], 2) . "\n";
    echo "Pagado                    - RD$" . number_format($total_pagos, 2) . "\n";
    echo "Total pendiente           = RD$" . number_format(floatval($pendiente), 2) . "\n\n";

    echo "Información de Pago\n";
    echo "Pagos, cheques o transferencias a nombre de HMLS Chacabanas Rd,\n";
    echo "Cuenta Ahorro Banco de Reservas No. 9601999461.\n\n";

    echo "Detalles Bancarios\n";
    echo "Banco de Reservas\n";
    echo "Cuenta Ahorros RD $\n";
    echo "No. 9601999461\n\n";
    echo "Banco Santa Cruz\n";
    echo "Cuenta Ahorros RD $\n";
    echo "No. 11082000026639\n\n";

    echo "Chacabanas | Camisas | Uniformes\n";
    echo "Tel. 809-726-3081 | 809-726-3082 | L-V 8am - 5pm S-9am - 2pm\n";
    echo "Dirección: Av. México\n";

} else {
    echo "Factura INV-00001 no encontrada.\n";
}

$conn->close();
?>
