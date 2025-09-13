<?php
// clear_localstorage_facturas.php - Limpiar facturas de localStorage

header('Content-Type: text/html');
header('Access-Control-Allow-Origin: *');

echo "<!DOCTYPE html>
<html>
<head>
    <title>Limpiar Facturas de Prueba</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        .container { max-width: 800px; margin: 0 auto; }
        .success { color: green; }
        .warning { color: orange; }
        .error { color: red; }
        button { padding: 10px 20px; background: #007bff; color: white; border: none; border-radius: 5px; cursor: pointer; }
        button:hover { background: #0056b3; }
    </style>
</head>
<body>
    <div class='container'>
        <h1>Limpiar Facturas de Prueba</h1>
        <p>Esta página limpiará todas las facturas almacenadas en localStorage del navegador.</p>

        <button onclick='clearFacturas()'>Limpiar Facturas de localStorage</button>

        <div id='result'></div>

        <script>
            function clearFacturas() {
                try {
                    // Limpiar facturas del localStorage
                    localStorage.removeItem('facturas');
                    localStorage.removeItem('facturasFiscales');

                    // Mostrar mensaje de éxito
                    document.getElementById('result').innerHTML =
                        '<p class=\"success\">✅ Facturas eliminadas de localStorage correctamente</p>' +
                        '<p>Recarga la página de facturas para ver los cambios.</p>';

                    console.log('Facturas eliminadas de localStorage');
                } catch (e) {
                    document.getElementById('result').innerHTML =
                        '<p class=\"error\">❌ Error al limpiar localStorage: ' + e.message + '</p>';
                    console.error('Error limpiando localStorage:', e);
                }
            }

            // Mostrar estado actual
            window.onload = function() {
                try {
                    const facturas = localStorage.getItem('facturas');
                    const facturasFiscales = localStorage.getItem('facturasFiscales');

                    let status = '<h3>Estado Actual:</h3>';

                    if (facturas) {
                        const facturasArray = JSON.parse(facturas);
                        status += '<p>📄 Facturas en localStorage: ' + facturasArray.length + '</p>';
                        if (facturasArray.length > 0) {
                            status += '<details><summary>Ver facturas</summary><pre>' +
                                JSON.stringify(facturasArray.slice(0, 5), null, 2) +
                                (facturasArray.length > 5 ? '\n... y ' + (facturasArray.length - 5) + ' más' : '') +
                                '</pre></details>';
                        }
                    } else {
                        status += '<p>📄 Facturas en localStorage: 0</p>';
                    }

                    if (facturasFiscales) {
                        const fiscalesArray = JSON.parse(facturasFiscales);
                        status += '<p>📄 Facturas Fiscales en localStorage: ' + fiscalesArray.length + '</p>';
                    } else {
                        status += '<p>📄 Facturas Fiscales en localStorage: 0</p>';
                    }

                    document.getElementById('result').innerHTML = status;
                } catch (e) {
                    document.getElementById('result').innerHTML =
                        '<p class=\"error\">Error al leer localStorage: ' + e.message + '</p>';
                }
            }
        </script>
    </div>
</body>
</html>";
?>
