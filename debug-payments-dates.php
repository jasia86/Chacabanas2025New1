<?php
// debug-payments-dates.php - Depurar fechas de pagos

header('Content-Type: text/html; charset=utf-8');

echo "<h1>Debug Fechas de Pagos - Chacabana</h1>";

// Configuración de la base de datos
$servername = "localhost";
$username = "root";
$password = "";
$dbname = "chacabanas2025E";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    echo "<div style='color: red; padding: 10px; border: 1px solid red; margin: 10px 0;'>";
    echo "<strong>❌ Error de conexión:</strong> " . $conn->connect_error;
    echo "</div>";
    exit;
}

echo "<div style='background: #e6ffe6; padding: 10px; border: 1px solid green; margin: 10px 0;'>";
echo "<strong>✅ Conexión exitosa</strong>";
echo "</div>";

// Verificar todas las fechas de pagos
echo "<h2>1. Todas las fechas de pagos en la base de datos</h2>";

$result = $conn->query("SELECT id, orden_id, amount, paymentDate, created_at FROM orden_pagos ORDER BY id");

if ($result && $result->num_rows > 0) {
    echo "<table border='1' style='border-collapse: collapse; margin: 10px 0;'>";
    echo "<tr style='background: #ddd;'><th>ID</th><th>Orden ID</th><th>Monto</th><th>Payment Date</th><th>Created At</th><th>Formato Payment Date</th><th>Formato Created At</th></tr>";

    while ($row = $result->fetch_assoc()) {
        $paymentDate = $row['paymentDate'];
        $createdAt = $row['created_at'];

        // Verificar formatos de fecha
        $paymentDateFormat = '';
        $createdAtFormat = '';

        if ($paymentDate) {
            if (preg_match('/^\d{4}-\d{2}-\d{2}$/', $paymentDate)) {
                $paymentDateFormat = 'YYYY-MM-DD';
            } elseif (preg_match('/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/', $paymentDate)) {
                $paymentDateFormat = 'YYYY-MM-DD HH:MM:SS';
            } elseif (preg_match('/^\d{2}\/\d{2}\/\d{4}$/', $paymentDate)) {
                $paymentDateFormat = 'DD/MM/YYYY';
            } else {
                $paymentDateFormat = 'Otro formato';
            }
        }

        if ($createdAt) {
            if (preg_match('/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/', $createdAt)) {
                $createdAtFormat = 'YYYY-MM-DD HH:MM:SS';
            } elseif (preg_match('/^\d{4}-\d{2}-\d{2}$/', $createdAt)) {
                $createdAtFormat = 'YYYY-MM-DD';
            } else {
                $createdAtFormat = 'Otro formato';
            }
        }

        echo "<tr>";
        echo "<td>" . $row['id'] . "</td>";
        echo "<td>" . $row['orden_id'] . "</td>";
        echo "<td>$" . number_format($row['amount'], 2) . "</td>";
        echo "<td>" . ($paymentDate ?: '<em>NULL</em>') . "</td>";
        echo "<td>" . ($createdAt ?: '<em>NULL</em>') . "</td>";
        echo "<td>" . $paymentDateFormat . "</td>";
        echo "<td>" . $createdAtFormat . "</td>";
        echo "</tr>";
    }
    echo "</table>";
} else {
    echo "<div style='color: orange; padding: 10px; border: 1px solid orange; margin: 10px 0;'>";
    echo "<strong>⚠️ No hay pagos en la base de datos</strong>";
    echo "</div>";
}

// Verificar pagos del mes actual
echo "<h2>2. Pagos del mes actual (Septiembre 2025)</h2>";

$currentMonth = '2025-09';
$query = "SELECT id, orden_id, amount, paymentDate, created_at FROM orden_pagos
          WHERE (paymentDate LIKE '$currentMonth%' OR DATE(created_at) LIKE '$currentMonth%')
          AND amount > 0
          ORDER BY COALESCE(paymentDate, created_at) DESC";

$result = $conn->query($query);

if ($result && $result->num_rows > 0) {
    echo "<div style='background: #e6f3ff; padding: 10px; margin: 10px 0;'>";
    echo "<strong>Pagos encontrados en septiembre 2025:</strong> " . $result->num_rows;
    echo "</div>";

    echo "<table border='1' style='border-collapse: collapse; margin: 10px 0;'>";
    echo "<tr style='background: #ddd;'><th>ID</th><th>Orden ID</th><th>Monto</th><th>Fecha de Pago</th><th>Fecha de Creación</th><th>Día del Mes</th></tr>";

    while ($row = $result->fetch_assoc()) {
        $paymentDate = $row['paymentDate'];
        $createdAt = $row['created_at'];

        // Determinar qué fecha usar y extraer el día
        $dateToUse = $paymentDate ?: $createdAt;
        $dayOfMonth = '?';

        if ($dateToUse) {
            $dateObj = date_create($dateToUse);
            if ($dateObj) {
                $dayOfMonth = date_format($dateObj, 'd'); // Día del mes (01-31)
            }
        }

        echo "<tr>";
        echo "<td>" . $row['id'] . "</td>";
        echo "<td>" . $row['orden_id'] . "</td>";
        echo "<td>$" . number_format($row['amount'], 2) . "</td>";
        echo "<td>" . ($paymentDate ?: '<em>usando created_at</em>') . "</td>";
        echo "<td>" . ($createdAt ?: '<em>NULL</em>') . "</td>";
        echo "<td><strong>" . $dayOfMonth . "</strong></td>";
        echo "</tr>";
    }
    echo "</table>";
} else {
    echo "<div style='color: red; padding: 10px; border: 1px solid red; margin: 10px 0;'>";
    echo "<strong>❌ No hay pagos en septiembre 2025</strong>";
    echo "</div>";
}

// Verificar distribución por día
echo "<h2>3. Distribución de pagos por día (Septiembre 2025)</h2>";

$query = "SELECT
            DAY(COALESCE(paymentDate, created_at)) as dia,
            COUNT(*) as cantidad_pagos,
            SUM(amount) as total_monto
          FROM orden_pagos
          WHERE (paymentDate LIKE '2025-09%' OR DATE(created_at) LIKE '2025-09%')
          AND amount > 0
          GROUP BY DAY(COALESCE(paymentDate, created_at))
          ORDER BY dia";

$result = $conn->query($query);

if ($result && $result->num_rows > 0) {
    echo "<table border='1' style='border-collapse: collapse; margin: 10px 0;'>";
    echo "<tr style='background: #ddd;'><th>Día del Mes</th><th>Cantidad de Pagos</th><th>Total Monto</th></tr>";

    while ($row = $result->fetch_assoc()) {
        echo "<tr>";
        echo "<td>" . $row['dia'] . "</td>";
        echo "<td>" . $row['cantidad_pagos'] . "</td>";
        echo "<td>$" . number_format($row['total_monto'], 2) . "</td>";
        echo "</tr>";
    }
    echo "</table>";
} else {
    echo "<div style='color: orange; padding: 10px; border: 1px solid orange; margin: 10px 0;'>";
    echo "<strong>⚠️ No hay distribución de pagos por día</strong>";
    echo "</div>";
}

$conn->close();

echo "<hr>";
echo "<h3>Interpretación de resultados:</h3>";
echo "<ul>";
echo "<li><strong>Fechas NULL:</strong> Los pagos sin fecha no aparecerán en el gráfico</li>";
echo "<li><strong>Fechas válidas:</strong> Solo las fechas en formato YYYY-MM-DD o ISO se procesan correctamente</li>";
echo "<li><strong>Días del mes:</strong> El gráfico agrupa pagos por día del mes (1-31)</li>";
echo "<li><strong>Mes actual:</strong> Solo se muestran pagos del mes actual (septiembre 2025)</li>";
echo "</ul>";

echo "<hr>";
echo "<p><strong>Para que el gráfico funcione correctamente:</strong></p>";
echo "<ul>";
echo "<li>✅ Los pagos deben tener montos mayores a 0</li>";
echo "<li>✅ Los pagos deben tener fechas válidas (paymentDate o created_at)</li>";
echo "<li>✅ Las fechas deben estar en formato YYYY-MM-DD o similar</li>";
echo "<li>✅ Debe haber al menos un pago en el mes actual</li>";
echo "</ul>";
?>
