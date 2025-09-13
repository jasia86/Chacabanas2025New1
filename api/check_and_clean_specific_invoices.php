<?php
// check_and_clean_specific_invoices.php - Verificar y limpiar facturas específicas de localStorage

header('Content-Type: text/html');
header('Access-Control-Allow-Origin: *');

$target_invoices = [
    'INV-00001', 'INV-00002', 'INV-00003', 'INV-00004', 'INV-00005',
    'INV-00006', 'INV-00007', 'INV-00008', 'INV-00009', 'INV-00010',
    'INV-00011', 'INV-00012', 'INV-00013', 'INV-00014', 'INV-00015',
    'INV-00016', 'INV-00017', 'INV-00018', 'INV-00019', 'INV-00020'
];

echo "<!DOCTYPE html>
<html>
<head>
    <title>Verificar y Limpiar Facturas Específicas</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; background: #f5f5f5; }
        .container { max-width: 1000px; margin: 0 auto; background: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .success { color: green; }
        .warning { color: orange; }
        .error { color: red; }
        .info { color: blue; }
        button { padding: 12px 24px; background: #dc3545; color: white; border: none; border-radius: 5px; cursor: pointer; font-size: 16px; }
        button:hover { background: #c82333; }
        .btn-clean { background: #28a745; }
        .btn-clean:hover { background: #218838; }
        .invoice-list { background: #f8f9fa; padding: 15px; border-radius: 5px; margin: 10px 0; }
        .found { background: #fff3cd; border-left: 4px solid #ffc107; }
        .not-found { background: #d4edda; border-left: 4px solid #28a745; }
        pre { background: #f8f9fa; padding: 10px; border-radius: 4px; overflow-x: auto; }
    </style>
</head>
<body>
    <div class='container'>
        <h1>🔍 Verificar y Limpiar Facturas Específicas</h1>
        <p>Esta herramienta buscará las siguientes facturas en localStorage y las eliminará:</p>

        <div class='invoice-list'>
            <strong>Facturas objetivo:</strong><br>
            " . implode(', ', $target_invoices) . "
        </div>

        <button onclick='checkInvoices()'>Buscar Facturas</button>
        <button class='btn-clean' onclick='cleanInvoices()'>Limpiar Facturas Encontradas</button>

        <div id='result'></div>

        <script>
            const targetInvoices = " . json_encode($target_invoices) . ";

            function checkInvoices() {
                try {
                    const facturas = localStorage.getItem('facturas');
                    const facturasFiscales = localStorage.getItem('facturasFiscales');

                    let result = '<h3>📊 Resultados de Búsqueda:</h3>';
                    let foundInvoices = [];
                    let foundInRegular = [];
                    let foundInFiscal = [];

                    // Buscar en facturas regulares
                    if (facturas) {
                        const facturasArray = JSON.parse(facturas);
                        result += '<p><strong>Facturas regulares en localStorage:</strong> ' + facturasArray.length + '</p>';

                        targetInvoices.forEach(target => {
                            const found = facturasArray.find(f => f.invoiceNumber === target || f.numero_factura === target);
                            if (found) {
                                foundInvoices.push(target);
                                foundInRegular.push({ invoice: target, data: found });
                            }
                        });
                    } else {
                        result += '<p class=\"info\">📄 No hay facturas regulares en localStorage</p>';
                    }

                    // Buscar en facturas fiscales
                    if (facturasFiscales) {
                        const fiscalesArray = JSON.parse(facturasFiscales);
                        result += '<p><strong>Facturas fiscales en localStorage:</strong> ' + fiscalesArray.length + '</p>';

                        targetInvoices.forEach(target => {
                            const found = fiscalesArray.find(f => f.invoiceNumber === target || f.numero_factura === target);
                            if (found) {
                                foundInvoices.push(target);
                                foundInFiscal.push({ invoice: target, data: found });
                            }
                        });
                    } else {
                        result += '<p class=\"info\">📄 No hay facturas fiscales en localStorage</p>';
                    }

                    // Mostrar resultados
                    if (foundInvoices.length > 0) {
                        result += '<div class=\"found\">';
                        result += '<p class=\"warning\">⚠️ Se encontraron ' + foundInvoices.length + ' facturas objetivo:</p>';
                        result += '<ul>';
                        foundInvoices.forEach(inv => {
                            result += '<li><strong>' + inv + '</strong></li>';
                        });
                        result += '</ul>';
                        result += '</div>';

                        // Mostrar detalles
                        if (foundInRegular.length > 0) {
                            result += '<details><summary>📄 Detalles en facturas regulares</summary>';
                            foundInRegular.forEach(item => {
                                result += '<h4>' + item.invoice + '</h4>';
                                result += '<pre>' + JSON.stringify(item.data, null, 2) + '</pre>';
                            });
                            result += '</details>';
                        }

                        if (foundInFiscal.length > 0) {
                            result += '<details><summary>📄 Detalles en facturas fiscales</summary>';
                            foundInFiscal.forEach(item => {
                                result += '<h4>' + item.invoice + '</h4>';
                                result += '<pre>' + JSON.stringify(item.data, null, 2) + '</pre>';
                            });
                            result += '</details>';
                        }

                        result += '<p><strong>💡 Recomendación:</strong> Haz clic en \"Limpiar Facturas Encontradas\" para eliminarlas.</p>';
                    } else {
                        result += '<div class=\"not-found\">';
                        result += '<p class=\"success\">✅ No se encontraron las facturas objetivo en localStorage</p>';
                        result += '<p>Las facturas que buscas no están almacenadas en el navegador.</p>';
                        result += '</div>';
                    }

                    document.getElementById('result').innerHTML = result;

                } catch (e) {
                    document.getElementById('result').innerHTML =
                        '<p class=\"error\">❌ Error al buscar facturas: ' + e.message + '</p>';
                    console.error('Error buscando facturas:', e);
                }
            }

            function cleanInvoices() {
                try {
                    const facturas = localStorage.getItem('facturas');
                    const facturasFiscales = localStorage.getItem('facturasFiscales');

                    let cleanedRegular = 0;
                    let cleanedFiscal = 0;

                    // Limpiar facturas regulares
                    if (facturas) {
                        let facturasArray = JSON.parse(facturas);
                        const originalCount = facturasArray.length;

                        facturasArray = facturasArray.filter(f =>
                            !targetInvoices.includes(f.invoiceNumber) &&
                            !targetInvoices.includes(f.numero_factura)
                        );

                        cleanedRegular = originalCount - facturasArray.length;

                        if (facturasArray.length > 0) {
                            localStorage.setItem('facturas', JSON.stringify(facturasArray));
                        } else {
                            localStorage.removeItem('facturas');
                        }
                    }

                    // Limpiar facturas fiscales
                    if (facturasFiscales) {
                        let fiscalesArray = JSON.parse(facturasFiscales);
                        const originalCount = fiscalesArray.length;

                        fiscalesArray = fiscalesArray.filter(f =>
                            !targetInvoices.includes(f.invoiceNumber) &&
                            !targetInvoices.includes(f.numero_factura)
                        );

                        cleanedFiscal = originalCount - fiscalesArray.length;

                        if (fiscalesArray.length > 0) {
                            localStorage.setItem('facturasFiscales', JSON.stringify(fiscalesArray));
                        } else {
                            localStorage.removeItem('facturasFiscales');
                        }
                    }

                    let result = '<h3>🧹 Resultados de Limpieza:</h3>';
                    result += '<div class=\"success\">';
                    result += '<p>✅ Limpieza completada:</p>';
                    result += '<ul>';
                    result += '<li>Facturas regulares eliminadas: ' + cleanedRegular + '</li>';
                    result += '<li>Facturas fiscales eliminadas: ' + cleanedFiscal + '</li>';
                    result += '<li><strong>Total eliminadas: ' + (cleanedRegular + cleanedFiscal) + '</strong></li>';
                    result += '</ul>';
                    result += '</div>';

                    if (cleanedRegular + cleanedFiscal > 0) {
                        result += '<p class=\"info\">💡 Recarga la página de facturas para ver los cambios.</p>';
                    } else {
                        result += '<p class=\"warning\">⚠️ No se encontraron facturas para eliminar.</p>';
                    }

                    document.getElementById('result').innerHTML = result;

                    // Actualizar estado después de limpiar
                    setTimeout(() => {
                        checkInvoices();
                    }, 1000);

                } catch (e) {
                    document.getElementById('result').innerHTML =
                        '<p class=\"error\">❌ Error al limpiar facturas: ' + e.message + '</p>';
                    console.error('Error limpiando facturas:', e);
                }
            }

            // Verificar automáticamente al cargar
            window.onload = function() {
                checkInvoices();
            }
        </script>
    </div>
</body>
</html>";
?>
