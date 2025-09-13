<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Limpiar Facturas Chrome - Web Chacabana</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            margin: 0;
            padding: 20px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            display: flex;
            justify-content: center;
            align-items: center;
        }
        .container {
            background: white;
            border-radius: 15px;
            padding: 30px;
            box-shadow: 0 20px 40px rgba(0,0,0,0.1);
            max-width: 800px;
            width: 100%;
        }
        h1 {
            color: #333;
            text-align: center;
            margin-bottom: 30px;
            font-size: 2.5em;
        }
        .status-card {
            background: #f8f9fa;
            border-radius: 10px;
            padding: 20px;
            margin: 20px 0;
            border-left: 5px solid #007bff;
        }
        .success { border-left-color: #28a745; background: #d4edda; }
        .warning { border-left-color: #ffc107; background: #fff3cd; }
        .error { border-left-color: #dc3545; background: #f8d7da; }
        .info { border-left-color: #17a2b8; background: #d1ecf1; }

        button {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            border: none;
            padding: 15px 30px;
            border-radius: 8px;
            font-size: 16px;
            cursor: pointer;
            margin: 10px;
            transition: all 0.3s ease;
            box-shadow: 0 4px 15px rgba(0,0,0,0.2);
        }
        button:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(0,0,0,0.3);
        }
        button:active {
            transform: translateY(0);
        }
        .btn-danger {
            background: linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%);
        }
        .btn-success {
            background: linear-gradient(135deg, #00d2d3 0%, #54a0ff 100%);
        }
        .btn-warning {
            background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
        }

        .invoice-list {
            background: #f8f9fa;
            border-radius: 8px;
            padding: 15px;
            margin: 20px 0;
            font-family: monospace;
            font-size: 14px;
            max-height: 200px;
            overflow-y: auto;
        }

        .result {
            margin: 20px 0;
            padding: 15px;
            border-radius: 8px;
            font-weight: bold;
        }

        .stats {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 15px;
            margin: 20px 0;
        }

        .stat-card {
            background: white;
            border-radius: 8px;
            padding: 15px;
            text-align: center;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }

        .stat-number {
            font-size: 2em;
            font-weight: bold;
            color: #667eea;
        }

        .stat-label {
            color: #666;
            font-size: 0.9em;
        }

        .progress-bar {
            background: #e9ecef;
            border-radius: 10px;
            height: 20px;
            margin: 10px 0;
            overflow: hidden;
        }

        .progress-fill {
            background: linear-gradient(90deg, #28a745, #20c997);
            height: 100%;
            width: 0%;
            transition: width 0.5s ease;
        }

        .console-output {
            background: #000;
            color: #0f0;
            font-family: 'Courier New', monospace;
            padding: 15px;
            border-radius: 8px;
            margin: 20px 0;
            max-height: 300px;
            overflow-y: auto;
            font-size: 12px;
        }

        .blink {
            animation: blink 1s infinite;
        }

        @keyframes blink {
            0%, 50% { opacity: 1; }
            51%, 100% { opacity: 0.3; }
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>🧹 Limpiar Facturas en Chrome</h1>

        <div class="status-card info">
            <h3>🎯 Objetivo: Eliminar facturas INV-00001 a INV-00020</h3>
            <p>Esta herramienta limpiará específicamente las facturas de prueba almacenadas en localStorage de Chrome.</p>
        </div>

        <div class="stats">
            <div class="stat-card">
                <div class="stat-number" id="totalFound">0</div>
                <div class="stat-label">Facturas Encontradas</div>
            </div>
            <div class="stat-card">
                <div class="stat-number" id="totalDeleted">0</div>
                <div class="stat-label">Facturas Eliminadas</div>
            </div>
            <div class="stat-card">
                <div class="stat-number" id="storageItems">0</div>
                <div class="stat-label">Items en Storage</div>
            </div>
        </div>

        <div class="invoice-list">
            <strong>Facturas objetivo:</strong><br>
            INV-00001, INV-00002, INV-00003, INV-00004, INV-00005,<br>
            INV-00006, INV-00007, INV-00008, INV-00009, INV-00010,<br>
            INV-00011, INV-00012, INV-00013, INV-00014, INV-00015,<br>
            INV-00016, INV-00017, INV-00018, INV-00019, INV-00020
        </div>

        <div style="text-align: center; margin: 30px 0;">
            <button onclick="scanInvoices()">🔍 Escanear Facturas</button>
            <button class="btn-danger" onclick="deleteTargetInvoices()">🗑️ Eliminar Facturas Objetivo</button>
            <button class="btn-warning" onclick="clearAllStorage()">⚠️ Limpiar TODO Storage</button>
            <button class="btn-success" onclick="verifyCleanup()">✅ Verificar Limpieza</button>
        </div>

        <div class="progress-bar">
            <div class="progress-fill" id="progressFill"></div>
        </div>

        <div id="result"></div>

        <div class="console-output" id="consoleOutput">
[CONSOLA] Herramienta de limpieza inicializada...<br>
[CONSOLA] Listo para escanear localStorage...<br>
        </div>
    </div>

    <script>
        const targetInvoices = [
            'INV-00001', 'INV-00002', 'INV-00003', 'INV-00004', 'INV-00005',
            'INV-00006', 'INV-00007', 'INV-00008', 'INV-00009', 'INV-00010',
            'INV-00011', 'INV-00012', 'INV-00013', 'INV-00014', 'INV-00015',
            'INV-00016', 'INV-00017', 'INV-00018', 'INV-00019', 'INV-00020'
        ];

        let foundInvoices = [];
        let consoleLines = [];

        function log(message) {
            console.log(message);
            consoleLines.push(`[${new Date().toLocaleTimeString()}] ${message}`);
            document.getElementById('consoleOutput').innerHTML = consoleLines.slice(-20).join('<br>');
            document.getElementById('consoleOutput').scrollTop = document.getElementById('consoleOutput').scrollHeight;
        }

        function updateProgress(percent) {
            document.getElementById('progressFill').style.width = percent + '%';
        }

        function updateStats(found = null, deleted = null, storage = null) {
            if (found !== null) document.getElementById('totalFound').textContent = found;
            if (deleted !== null) document.getElementById('totalDeleted').textContent = deleted;
            if (storage !== null) document.getElementById('storageItems').textContent = storage;
        }

        function scanInvoices() {
            log('🔍 Iniciando escaneo de localStorage...');
            updateProgress(0);

            try {
                foundInvoices = [];
                let totalItems = 0;

                // Escanear facturas regulares
                const facturas = localStorage.getItem('facturas');
                if (facturas) {
                    const facturasArray = JSON.parse(facturas);
                    totalItems += facturasArray.length;
                    log(`📄 Encontradas ${facturasArray.length} facturas regulares`);

                    targetInvoices.forEach(target => {
                        const found = facturasArray.find(f =>
                            f.invoiceNumber === target ||
                            f.numero_factura === target ||
                            f.id === target
                        );
                        if (found) {
                            foundInvoices.push({ type: 'regular', invoice: target, data: found });
                            log(`✅ Encontrada: ${target} (regular)`);
                        }
                    });
                } else {
                    log('📄 No hay facturas regulares en localStorage');
                }

                updateProgress(30);

                // Escanear facturas fiscales
                const facturasFiscales = localStorage.getItem('facturasFiscales');
                if (facturasFiscales) {
                    const fiscalesArray = JSON.parse(facturasFiscales);
                    totalItems += fiscalesArray.length;
                    log(`📄 Encontradas ${fiscalesArray.length} facturas fiscales`);

                    targetInvoices.forEach(target => {
                        const found = fiscalesArray.find(f =>
                            f.invoiceNumber === target ||
                            f.numero_factura === target ||
                            f.id === target
                        );
                        if (found) {
                            foundInvoices.push({ type: 'fiscal', invoice: target, data: found });
                            log(`✅ Encontrada: ${target} (fiscal)`);
                        }
                    });
                } else {
                    log('📄 No hay facturas fiscales en localStorage');
                }

                updateProgress(60);

                // Escanear otras claves que puedan contener facturas
                const allKeys = Object.keys(localStorage);
                log(`🔍 Revisando ${allKeys.length} claves en localStorage...`);

                allKeys.forEach(key => {
                    if (key.includes('factur') || key.includes('invoice')) {
                        try {
                            const data = JSON.parse(localStorage.getItem(key));
                            if (Array.isArray(data)) {
                                totalItems += data.length;
                                log(`📋 Clave adicional: ${key} (${data.length} items)`);

                                targetInvoices.forEach(target => {
                                    const found = data.find(f =>
                                        f.invoiceNumber === target ||
                                        f.numero_factura === target ||
                                        f.id === target
                                    );
                                    if (found) {
                                        foundInvoices.push({ type: key, invoice: target, data: found });
                                        log(`✅ Encontrada en ${key}: ${target}`);
                                    }
                                });
                            }
                        } catch (e) {
                            // No es JSON, ignorar
                        }
                    }
                });

                updateProgress(100);
                updateStats(foundInvoices.length, null, totalItems);

                let result = '<div class="result ';
                if (foundInvoices.length > 0) {
                    result += 'warning">';
                    result += `<h3>⚠️ Se encontraron ${foundInvoices.length} facturas objetivo</h3>`;
                    result += '<ul>';
                    foundInvoices.forEach(item => {
                        result += `<li><strong>${item.invoice}</strong> (en ${item.type})</li>`;
                    });
                    result += '</ul>';
                    result += '<p><strong>💡 Recomendación:</strong> Haz clic en "Eliminar Facturas Objetivo" para limpiarlas.</p>';
                } else {
                    result += 'success">';
                    result += '<h3>✅ No se encontraron las facturas objetivo</h3>';
                    result += '<p>Las facturas INV-00001 a INV-00020 no están en localStorage.</p>';
                    result += '<p>Si aún las ves en la aplicación, pueden estar en la base de datos o ser datos antiguos en cache.</p>';
                }
                result += '</div>';

                document.getElementById('result').innerHTML = result;
                log(`📊 Escaneo completado. Encontradas: ${foundInvoices.length}, Total items: ${totalItems}`);

            } catch (e) {
                log(`❌ Error durante el escaneo: ${e.message}`);
                document.getElementById('result').innerHTML =
                    '<div class="result error"><h3>❌ Error durante el escaneo</h3><p>' + e.message + '</p></div>';
            }
        }

        function deleteTargetInvoices() {
            if (foundInvoices.length === 0) {
                alert('Primero ejecuta "Escanear Facturas" para encontrar las facturas objetivo.');
                return;
            }

            if (!confirm(`¿Estás seguro de que quieres eliminar ${foundInvoices.length} facturas específicas?\n\nEsta acción no se puede deshacer.`)) {
                return;
            }

            log('🗑️ Iniciando eliminación de facturas objetivo...');
            updateProgress(0);

            try {
                let deleted = 0;
                const keysToUpdate = {};

                // Agrupar por tipo/clave
                foundInvoices.forEach(item => {
                    if (!keysToUpdate[item.type]) {
                        keysToUpdate[item.type] = [];
                    }
                    keysToUpdate[item.type].push(item.invoice);
                });

                // Procesar cada clave
                Object.keys(keysToUpdate).forEach(key => {
                    const invoicesToDelete = keysToUpdate[key];
                    log(`Procesando clave: ${key} (${invoicesToDelete.length} facturas)`);

                    try {
                        const data = JSON.parse(localStorage.getItem(key));
                        if (Array.isArray(data)) {
                            const originalLength = data.length;
                            const filtered = data.filter(f => {
                                const invoiceNum = f.invoiceNumber || f.numero_factura || f.id;
                                return !invoicesToDelete.includes(invoiceNum);
                            });

                            if (filtered.length < originalLength) {
                                const deletedInThisKey = originalLength - filtered.length;
                                deleted += deletedInThisKey;

                                if (filtered.length > 0) {
                                    localStorage.setItem(key, JSON.stringify(filtered));
                                    log(`✅ Eliminadas ${deletedInThisKey} facturas de ${key}`);
                                } else {
                                    localStorage.removeItem(key);
                                    log(`✅ Eliminadas todas las facturas de ${key}, clave removida`);
                                }
                            }
                        }
                    } catch (e) {
                        log(`❌ Error procesando ${key}: ${e.message}`);
                    }
                });

                updateProgress(100);
                updateStats(null, deleted);

                document.getElementById('result').innerHTML =
                    '<div class="result success">' +
                    '<h3>✅ Eliminación completada</h3>' +
                    `<p>Se eliminaron ${deleted} facturas objetivo de localStorage.</p>` +
                    '<p class="blink">💡 Recarga la página de facturas para ver los cambios.</p>' +
                    '</div>';

                log(`✅ Eliminación completada: ${deleted} facturas eliminadas`);
                foundInvoices = []; // Limpiar la lista de encontradas

            } catch (e) {
                log(`❌ Error durante la eliminación: ${e.message}`);
                document.getElementById('result').innerHTML =
                    '<div class="result error"><h3>❌ Error durante la eliminación</h3><p>' + e.message + '</p></div>';
            }
        }

        function clearAllStorage() {
            if (!confirm('¿Estás seguro de que quieres ELIMINAR TODOS los datos de localStorage?\n\nEsto eliminará:\n- Todas las facturas\n- Configuraciones\n- Datos de usuario\n\nEsta acción no se puede deshacer.')) {
                return;
            }

            log('⚠️ Iniciando limpieza TOTAL de localStorage...');

            try {
                const keysToRemove = [];
                for (let i = 0; i < localStorage.length; i++) {
                    const key = localStorage.key(i);
                    if (key && (key.includes('factur') || key.includes('invoice'))) {
                        keysToRemove.push(key);
                    }
                }

                keysToRemove.forEach(key => {
                    localStorage.removeItem(key);
                    log(`🗑️ Eliminada clave: ${key}`);
                });

                updateProgress(100);
                updateStats(0, keysToRemove.length, 0);

                document.getElementById('result').innerHTML =
                    '<div class="result success">' +
                    '<h3>✅ Limpieza total completada</h3>' +
                    `<p>Se eliminaron ${keysToRemove.length} claves relacionadas con facturas.</p>` +
                    '<p class="blink">💡 Recarga todas las páginas para ver los cambios.</p>' +
                    '</div>';

                log(`✅ Limpieza total completada: ${keysToRemove.length} claves eliminadas`);

            } catch (e) {
                log(`❌ Error durante la limpieza total: ${e.message}`);
                document.getElementById('result').innerHTML =
                    '<div class="result error"><h3>❌ Error durante la limpieza total</h3><p>' + e.message + '</p></div>';
            }
        }

        function verifyCleanup() {
            log('🔍 Verificando limpieza...');
            updateProgress(0);

            try {
                let remaining = 0;
                const allKeys = Object.keys(localStorage);

                allKeys.forEach(key => {
                    if (key.includes('factur') || key.includes('invoice')) {
                        try {
                            const data = JSON.parse(localStorage.getItem(key));
                            if (Array.isArray(data)) {
                                targetInvoices.forEach(target => {
                                    const found = data.find(f =>
                                        f.invoiceNumber === target ||
                                        f.numero_factura === target ||
                                        f.id === target
                                    );
                                    if (found) {
                                        remaining++;
                                        log(`⚠️ Aún existe: ${target} en ${key}`);
                                    }
                                });
                            }
                        } catch (e) {
                            // No es JSON, ignorar
                        }
                    }
                });

                updateProgress(100);

                if (remaining === 0) {
                    document.getElementById('result').innerHTML =
                        '<div class="result success">' +
                        '<h3>✅ Verificación exitosa</h3>' +
                        '<p>No se encontraron facturas objetivo en localStorage.</p>' +
                        '<p>🎉 Las facturas han sido completamente eliminadas.</p>' +
                        '</div>';
                    log('✅ Verificación exitosa: No quedan facturas objetivo');
                } else {
                    document.getElementById('result').innerHTML =
                        '<div class="result warning">' +
                        '<h3>⚠️ Aún quedan facturas</h3>' +
                        `<p>Se encontraron ${remaining} facturas objetivo que no se eliminaron.</p>` +
                        '<p>Ejecuta "Eliminar Facturas Objetivo" nuevamente.</p>' +
                        '</div>';
                    log(`⚠️ Verificación: Aún quedan ${remaining} facturas`);
                }

            } catch (e) {
                log(`❌ Error durante la verificación: ${e.message}`);
                document.getElementById('result').innerHTML =
                    '<div class="result error"><h3>❌ Error durante la verificación</h3><p>' + e.message + '</p></div>';
            }
        }

        // Inicialización
        window.onload = function() {
            log('🚀 Herramienta de limpieza de facturas inicializada');
            log('📋 Facturas objetivo: ' + targetInvoices.length);
            log('🔧 Listo para operar en Chrome localStorage');
        };
    </script>
</body>
</html>
