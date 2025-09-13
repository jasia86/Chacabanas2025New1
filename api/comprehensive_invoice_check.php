<?php
// comprehensive_invoice_check.php - Verificación completa de facturas

header('Content-Type: text/html');
header('Access-Control-Allow-Origin: *');

$target_invoices = [
    'INV-00001', 'INV-00002', 'INV-00003', 'INV-00004', 'INV-00005',
    'INV-00006', 'INV-00007', 'INV-00008', 'INV-00009', 'INV-00010',
    'INV-00011', 'INV-00012', 'INV-00013', 'INV-00014', 'INV-00015',
    'INV-00016', 'INV-00017', 'INV-00018', 'INV-00019', 'INV-00020'
];

$servername = "localhost";
$username = "root";
$password = "";
$dbname = "chacabanas2025E";

$conn = new mysqli($servername, $username, $password, $dbname);

$database_results = [];
if (!$conn->connect_error) {
    // Verificar en facturas
    $in_clause = "'" . implode("','", $target_invoices) . "'";
    $sql = "SELECT numero_factura, cliente_id, fecha_emision FROM facturas WHERE numero_factura IN ($in_clause) ORDER BY numero_factura";
    $result = $conn->query($sql);

    if ($result && $result->num_rows > 0) {
        while ($row = $result->fetch_assoc()) {
            $database_results[] = $row;
        }
    }

    // Contar facturas similares
    $sql_count = "SELECT COUNT(*) as total FROM facturas WHERE numero_factura LIKE 'INV-000%'";
    $result_count = $conn->query($sql_count);
    $total_similar = 0;
    if ($result_count) {
        $total_similar = $result_count->fetch_assoc()['total'];
    }

    $conn->close();
} else {
    $database_error = $conn->connect_error;
}

echo "<!DOCTYPE html>
<html>
<head>
    <title>Verificación Completa de Facturas</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; background: #f5f5f5; }
        .container { max-width: 1200px; margin: 0 auto; background: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .section { margin: 20px 0; padding: 15px; border-radius: 5px; }
        .database { background: #e3f2fd; border-left: 4px solid #2196f3; }
        .localstorage { background: #f3e5f5; border-left: 4px solid #9c27b0; }
        .actions { background: #fff3e0; border-left: 4px solid #ff9800; }
        .success { color: green; }
        .warning { color: orange; }
        .error { color: red; }
        .info { color: blue; }
        button { padding: 10px 20px; margin: 5px; border: none; border-radius: 5px; cursor: pointer; font-size: 14px; }
        .btn-primary { background: #007bff; color: white; }
        .btn-danger { background: #dc3545; color: white; }
        .btn-success { background: #28a745; color: white; }
        table { width: 100%; border-collapse: collapse; margin: 10px 0; }
        th, td { padding: 8px; text-align: left; border-bottom: 1px solid #ddd; }
        th { background: #f8f9fa; }
        .found { background: #fff3cd; }
        .not-found { background: #d4edda; }
    </style>
</head>
<body>
    <div class='container'>
        <h1>🔍 Verificación Completa de Facturas</h1>
        <p>Buscando las siguientes facturas: <strong>" . implode(', ', $target_invoices) . "</strong></p>

        <div class='section database'>
            <h3>📊 1. Base de Datos MySQL</h3>";

if (isset($database_error)) {
    echo "<p class='error'>❌ Error de conexión: $database_error</p>";
} else {
    echo "<p><strong>Total de facturas similares (INV-000xx):</strong> $total_similar</p>";

    if (empty($database_results)) {
        echo "<div class='not-found'>";
        echo "<p class='success'>✅ No se encontraron las facturas objetivo en la base de datos</p>";
        echo "<p>Las facturas INV-00001 a INV-00020 no existen en la tabla 'facturas'</p>";
        echo "</div>";
    } else {
        echo "<div class='found'>";
        echo "<p class='warning'>⚠️ Se encontraron " . count($database_results) . " facturas en la base de datos:</p>";
        echo "<table><thead><tr><th>Número</th><th>Cliente ID</th><th>Fecha</th></tr></thead><tbody>";
        foreach ($database_results as $invoice) {
            echo "<tr><td>{$invoice['numero_factura']}</td><td>{$invoice['cliente_id']}</td><td>{$invoice['fecha_emision']}</td></tr>";
        }
        echo "</tbody></table></div>";
    }
}

echo "        </div>

        <div class='section localstorage'>
            <h3>🌐 2. LocalStorage del Navegador</h3>
            <button onclick='checkLocalStorage()'>Buscar en LocalStorage</button>
            <button class='btn-danger' onclick='clearLocalStorage()'>Limpiar Todo LocalStorage</button>
            <div id='localStorageResult'></div>
        </div>

        <div class='section actions'>
            <h3>🛠️ 3. Acciones Recomendadas</h3>
            <div id='recommendations'>
                <p class='info'>💡 Haz clic en los botones para verificar cada ubicación</p>
                <ul>
                    <li>Si encuentras las facturas en LocalStorage, usa 'Limpiar Todo LocalStorage'</li>
                    <li>Si no encuentras las facturas en ningún lugar, es posible que ya hayan sido eliminadas</li>
                    <li>Recarga la página de facturas después de limpiar para ver los cambios</li>
                </ul>
            </div>
        </div>

        <div id='summary'></div>
    </div>

    <script>
        const targetInvoices = " . json_encode($target_invoices) . ";

        function checkLocalStorage() {
            try {
                const facturas = localStorage.getItem('facturas');
                const facturasFiscales = localStorage.getItem('facturasFiscales');

                let result = '<h4>Resultados de LocalStorage:</h4>';
                let foundInvoices = [];
                let totalRegular = 0;
                let totalFiscal = 0;

                // Revisar facturas regulares
                if (facturas) {
                    const facturasArray = JSON.parse(facturas);
                    totalRegular = facturasArray.length;
                    result += '<p><strong>Facturas regulares:</strong> ' + totalRegular + ' items</p>';

                    targetInvoices.forEach(target => {
                        const found = facturasArray.find(f => f.invoiceNumber === target || f.numero_factura === target);
                        if (found) {
                            foundInvoices.push({ type: 'regular', invoice: target, data: found });
                        }
                    });
                } else {
                    result += '<p class=\"info\">📄 No hay facturas regulares en localStorage</p>';
                }

                // Revisar facturas fiscales
                if (facturasFiscales) {
                    const fiscalesArray = JSON.parse(facturasFiscales);
                    totalFiscal = fiscalesArray.length;
                    result += '<p><strong>Facturas fiscales:</strong> ' + totalFiscal + ' items</p>';

                    targetInvoices.forEach(target => {
                        const found = fiscalesArray.find(f => f.invoiceNumber === target || f.numero_factura === target);
                        if (found) {
                            foundInvoices.push({ type: 'fiscal', invoice: target, data: found });
                        }
                    });
                } else {
                    result += '<p class=\"info\">📄 No hay facturas fiscales en localStorage</p>';
                }

                if (foundInvoices.length > 0) {
                    result += '<div class=\"found\" style=\"margin-top: 15px;\">'
                    result += '<p class=\"warning\">⚠️ Se encontraron ' + foundInvoices.length + ' facturas objetivo en localStorage:</p>';
                    result += '<ul>';
                    foundInvoices.forEach(item => {
                        result += '<li><strong>' + item.invoice + '</strong> (en ' + item.type + ')</li>';
                    });
                    result += '</ul>';
                    result += '<p><strong>💡 Recomendación:</strong> Haz clic en \"Limpiar Todo LocalStorage\" para eliminarlas.</p>';
                    result += '</div>';
                } else {
                    result += '<div class=\"not-found\" style=\"margin-top: 15px;\">'
                    result += '<p class=\"success\">✅ No se encontraron las facturas objetivo en localStorage</p>';
                    result += '<p>Total items en localStorage: ' + (totalRegular + totalFiscal) + '</p>';
                    result += '</div>';
                }

                document.getElementById('localStorageResult').innerHTML = result;
                updateSummary(foundInvoices.length, " . count($database_results) . ");

            } catch (e) {
                document.getElementById('localStorageResult').innerHTML =
                    '<p class=\"error\">❌ Error al revisar localStorage: ' + e.message + '</p>';
            }
        }

        function clearLocalStorage() {
            if (confirm('¿Estás seguro de que quieres limpiar TODO el localStorage? Esto eliminará todas las facturas almacenadas localmente.')) {
                try {
                    localStorage.removeItem('facturas');
                    localStorage.removeItem('facturasFiscales');

                    document.getElementById('localStorageResult').innerHTML =
                        '<div class=\"success\" style=\"margin-top: 15px;\">' +
                        '<p>✅ LocalStorage limpiado completamente</p>' +
                        '<p>Se eliminaron las claves: facturas, facturasFiscales</p>' +
                        '<p class=\"info\">💡 Recarga la página para ver los cambios</p>' +
                        '</div>';

                    updateSummary(0, " . count($database_results) . ");
                } catch (e) {
                    document.getElementById('localStorageResult').innerHTML =
                        '<p class=\"error\">❌ Error al limpiar localStorage: ' + e.message + '</p>';
                }
            }
        }

        function updateSummary(localStorageCount, databaseCount) {
            let summary = '<div class=\"section\" style=\"background: #e8f5e8; border-left: 4px solid #4caf50; margin-top: 20px;\">';
            summary += '<h3>📋 Resumen Final</h3>';

            if (databaseCount === 0 && localStorageCount === 0) {
                summary += '<p class=\"success\">✅ EXCELENTE: Las facturas objetivo no se encontraron en ningún lugar</p>';
                summary += '<p>Las facturas INV-00001 a INV-00020 han sido completamente eliminadas del sistema.</p>';
            } else {
                summary += '<p class=\"warning\">⚠️ Aún se encontraron algunas facturas:</p>';
                summary += '<ul>';
                if (databaseCount > 0) {
                    summary += '<li>Base de datos: ' + databaseCount + ' facturas</li>';
                }
                if (localStorageCount > 0) {
                    summary += '<li>LocalStorage: ' + localStorageCount + ' facturas</li>';
                }
                summary += '</ul>';
            }

            summary += '<p class=\"info\"><strong>Próximos pasos:</strong></p>';
            summary += '<ol>';
            summary += '<li>Si encontraste facturas en localStorage, haz clic en \"Limpiar Todo LocalStorage\"</li>';
            summary += '<li>Recarga la página de facturas (/invoices/list)</li>';
            summary += '<li>Verifica que la lista esté limpia</li>';
            summary += '</ol>';

            summary += '</div>';
            document.getElementById('summary').innerHTML = summary;
        }

        // Verificar automáticamente al cargar
        window.onload = function() {
            checkLocalStorage();
        }
    </script>
</body>
</html>";
?>
