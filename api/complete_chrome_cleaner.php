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
        }
        .container {
            background: white;
            border-radius: 15px;
            padding: 30px;
            box-shadow: 0 20px 40px rgba(0,0,0,0.1);
            max-width: 1000px;
            margin: 0 auto;
        }
        h1 {
            color: #333;
            text-align: center;
            margin-bottom: 30px;
            font-size: 2.5em;
        }
        .method-card {
            background: #f8f9fa;
            border-radius: 10px;
            padding: 20px;
            margin: 20px 0;
            border-left: 5px solid #007bff;
        }
        .method-card.visual { border-left-color: #28a745; }
        .method-card.console { border-left-color: #ffc107; }

        .code-block {
            background: #2d3748;
            color: #e2e8f0;
            padding: 20px;
            border-radius: 8px;
            font-family: 'Courier New', monospace;
            font-size: 14px;
            margin: 15px 0;
            overflow-x: auto;
            white-space: pre-wrap;
            word-wrap: break-word;
        }

        .copy-btn {
            background: #4a5568;
            color: white;
            border: none;
            padding: 8px 16px;
            border-radius: 4px;
            cursor: pointer;
            margin-top: 10px;
        }

        .copy-btn:hover {
            background: #2d3748;
        }

        .step {
            background: #e3f2fd;
            border-radius: 8px;
            padding: 15px;
            margin: 10px 0;
            border-left: 4px solid #2196f3;
        }

        .step-number {
            background: #2196f3;
            color: white;
            width: 24px;
            height: 24px;
            border-radius: 50%;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            font-weight: bold;
            margin-right: 10px;
        }

        .warning {
            background: #fff3cd;
            border: 1px solid #ffeaa7;
            border-radius: 8px;
            padding: 15px;
            margin: 20px 0;
        }

        .success {
            background: #d4edda;
            border: 1px solid #c3e6cb;
            border-radius: 8px;
            padding: 15px;
            margin: 20px 0;
        }

        .tabs {
            display: flex;
            margin: 20px 0;
        }

        .tab {
            background: #f8f9fa;
            border: none;
            padding: 12px 24px;
            cursor: pointer;
            border-radius: 8px 8px 0 0;
            margin-right: 5px;
        }

        .tab.active {
            background: white;
            border-bottom: 2px solid #007bff;
        }

        .tab-content {
            background: white;
            border-radius: 0 8px 8px 8px;
            padding: 20px;
            display: none;
        }

        .tab-content.active {
            display: block;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>🧹 Limpiar Facturas en Chrome</h1>

        <div class="warning">
            <strong>⚠️ Importante:</strong> Asegúrate de estar en el dominio correcto de tu aplicación Web Chacabana antes de ejecutar estas herramientas.
        </div>

        <div class="tabs">
            <button class="tab active" onclick="showTab('visual')">Herramienta Visual</button>
            <button class="tab" onclick="showTab('console')">Consola JavaScript</button>
            <button class="tab" onclick="showTab('manual')">Método Manual</button>
        </div>

        <div id="visual" class="tab-content active">
            <div class="method-card visual">
                <h3>🎨 Método 1: Herramienta Visual Interactiva</h3>
                <p>La forma más fácil y segura de limpiar las facturas.</p>

                <div class="step">
                    <span class="step-number">1</span>
                    <strong>Abre la herramienta:</strong> <a href="http://localhost/Web%20Chacabana%202/api/chrome_invoice_cleaner.php" target="_blank">Haz clic aquí para abrir la herramienta visual</a>
                </div>

                <div class="step">
                    <span class="step-number">2</span>
                    <strong>Sigue los pasos:</strong> La herramienta te guiará automáticamente
                </div>

                <div class="step">
                    <span class="step-number">3</span>
                    <strong>Verifica:</strong> Recarga la página de facturas para confirmar
                </div>
            </div>
        </div>

        <div id="console" class="tab-content">
            <div class="method-card console">
                <h3>💻 Método 2: Consola del Navegador</h3>
                <p>Para usuarios avanzados que prefieren usar la consola de desarrollo.</p>

                <div class="step">
                    <span class="step-number">1</span>
                    <strong>Abre la consola:</strong> Presiona <code>F12</code> → pestaña <strong>Console</strong>
                </div>

                <div class="step">
                    <span class="step-number">2</span>
                    <strong>Copia y pega el código:</strong> Copia todo el código siguiente y pégalo en la consola
                </div>

                <div class="code-block" id="consoleCode">// Script para limpiar facturas específicas de localStorage en Chrome
// Copia y pega este código en la consola del navegador (F12 > Console)

(function() {
    'use strict';

    const targetInvoices = [
        'INV-00001', 'INV-00002', 'INV-00003', 'INV-00004', 'INV-00005',
        'INV-00006', 'INV-00007', 'INV-00008', 'INV-00009', 'INV-00010',
        'INV-00011', 'INV-00012', 'INV-00013', 'INV-00014', 'INV-00015',
        'INV-00016', 'INV-00017', 'INV-00018', 'INV-00019', 'INV-00020'
    ];

    console.log('🧹 Iniciando limpieza de facturas en Chrome localStorage...');
    console.log('🎯 Facturas objetivo:', targetInvoices.length);

    let foundInvoices = [];
    let deletedCount = 0;

    // Función para buscar facturas
    function scanInvoices() {
        console.log('🔍 Escaneando localStorage...');

        // Buscar en facturas regulares
        const facturas = localStorage.getItem('facturas');
        if (facturas) {
            try {
                const facturasArray = JSON.parse(facturas);
                console.log(`📄 Encontradas ${facturasArray.length} facturas regulares`);

                targetInvoices.forEach(target => {
                    const found = facturasArray.find(f =>
                        f.invoiceNumber === target ||
                        f.numero_factura === target ||
                        f.id === target
                    );
                    if (found) {
                        foundInvoices.push({ type: 'facturas', invoice: target, data: found });
                        console.log(`✅ Encontrada: ${target} (facturas)`);
                    }
                });
            } catch (e) {
                console.error('❌ Error parseando facturas:', e.message);
            }
        }

        // Buscar en facturas fiscales
        const facturasFiscales = localStorage.getItem('facturasFiscales');
        if (facturasFiscales) {
            try {
                const fiscalesArray = JSON.parse(facturasFiscales);
                console.log(`📄 Encontradas ${fiscalesArray.length} facturas fiscales`);

                targetInvoices.forEach(target => {
                    const found = fiscalesArray.find(f =>
                        f.invoiceNumber === target ||
                        f.numero_factura === target ||
                        f.id === target
                    );
                    if (found) {
                        foundInvoices.push({ type: 'facturasFiscales', invoice: target, data: found });
                        console.log(`✅ Encontrada: ${target} (facturasFiscales)`);
                    }
                });
            } catch (e) {
                console.error('❌ Error parseando facturasFiscales:', e.message);
            }
        }

        console.log(`📊 Escaneo completado. Encontradas: ${foundInvoices.length} facturas objetivo`);
        return foundInvoices.length;
    }

    // Función para eliminar facturas
    function deleteInvoices() {
        if (foundInvoices.length === 0) {
            console.log('⚠️ No hay facturas para eliminar. Ejecuta scanInvoices() primero.');
            return 0;
        }

        console.log('🗑️ Eliminando facturas objetivo...');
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
            console.log(`Procesando clave: ${key} (${invoicesToDelete.length} facturas)`);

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
                        deletedCount += deletedInThisKey;

                        if (filtered.length > 0) {
                            localStorage.setItem(key, JSON.stringify(filtered));
                            console.log(`✅ Eliminadas ${deletedInThisKey} facturas de ${key}`);
                        } else {
                            localStorage.removeItem(key);
                            console.log(`✅ Eliminadas todas las facturas de ${key}, clave removida`);
                        }
                    }
                }
            } catch (e) {
                console.error(`❌ Error procesando ${key}:`, e.message);
            }
        });

        console.log(`✅ Eliminación completada: ${deletedCount} facturas eliminadas`);
        return deletedCount;
    }

    // Función para verificar limpieza
    function verifyCleanup() {
        console.log('🔍 Verificando limpieza...');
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
                                console.log(`⚠️ Aún existe: ${target} en ${key}`);
                            }
                        });
                    }
                } catch (e) {
                    // No es JSON, ignorar
                }
            }
        });

        if (remaining === 0) {
            console.log('✅ Verificación exitosa: No quedan facturas objetivo');
        } else {
            console.log(`⚠️ Verificación: Aún quedan ${remaining} facturas`);
        }

        return remaining;
    }

    // Función principal
    function main() {
        console.log('🚀 === LIMPIEZA DE FACTURAS EN CHROME ===');
        console.log('📋 Comandos disponibles:');
        console.log('  scanInvoices() - Buscar facturas objetivo');
        console.log('  deleteInvoices() - Eliminar facturas encontradas');
        console.log('  verifyCleanup() - Verificar que se eliminaron');
        console.log('');
        console.log('💡 Pasos recomendados:');
        console.log('  1. scanInvoices()');
        console.log('  2. deleteInvoices()');
        console.log('  3. verifyCleanup()');
        console.log('  4. Recargar la página de facturas');

        // Auto-ejecutar escaneo
        const found = scanInvoices();
        if (found > 0) {
            console.log('');
            console.log('🎯 Se encontraron facturas. Ejecuta deleteInvoices() para eliminarlas.');
        } else {
            console.log('');
            console.log('✅ No se encontraron facturas objetivo en localStorage.');
        }
    }

    // Exponer funciones globalmente
    window.scanInvoices = scanInvoices;
    window.deleteInvoices = deleteInvoices;
    window.verifyCleanup = verifyCleanup;

    // Ejecutar función principal
    main();

})();</div>

                <button class="copy-btn" onclick="copyConsoleCode()">📋 Copiar Código</button>

                <div class="step">
                    <span class="step-number">3</span>
                    <strong>Ejecuta los comandos:</strong> El script se ejecutará automáticamente y te dirá qué hacer
                </div>
            </div>
        </div>

        <div id="manual" class="tab-content">
            <div class="method-card">
                <h3>🔧 Método 3: Limpieza Manual</h3>
                <p>Para usuarios que prefieren hacer la limpieza manualmente.</p>

                <div class="step">
                    <span class="step-number">1</span>
                    <strong>Abre DevTools:</strong> Presiona <code>F12</code> en Chrome
                </div>

                <div class="step">
                    <span class="step-number">2</span>
                    <strong>Ve a Application:</strong> Pestaña <strong>Application</strong> → <strong>Local Storage</strong>
                </div>

                <div class="step">
                    <span class="step-number">3</span>
                    <strong>Busca las claves:</strong> Busca <code>facturas</code> y <code>facturasFiscales</code>
                </div>

                <div class="step">
                    <span class="step-number">4</span>
                    <strong>Inspecciona el contenido:</strong> Haz clic derecho en cada clave → <strong>View value</strong>
                </div>

                <div class="step">
                    <span class="step-number">5</span>
                    <strong>Busca las facturas:</strong> Busca INV-00001 a INV-00020 en el JSON
                </div>

                <div class="step">
                    <span class="step-number">6</span>
                    <strong>Elimina manualmente:</strong> Si encuentras las facturas, elimínalas del array JSON
                </div>

                <div class="warning">
                    <strong>⚠️ Precaución:</strong> La edición manual del JSON puede corromper los datos. Usa los métodos automatizados si es posible.
                </div>
            </div>
        </div>

        <div class="success">
            <h3>✅ ¿Qué hacer después de la limpieza?</h3>
            <ol>
                <li><strong>Recarga la página:</strong> Presiona <code>Ctrl+F5</code> para recargar forzadamente</li>
                <li><strong>Ve a la lista de facturas:</strong> Navega a <code>/invoices/list</code></li>
                <li><strong>Verifica:</strong> Las facturas INV-00001 a INV-00020 ya no deberían aparecer</li>
                <li><strong>Si aún aparecen:</strong> Puede ser cache del navegador, intenta en modo incógnito</li>
            </ol>
        </div>
    </div>

    <script>
        function showTab(tabName) {
            // Ocultar todos los tabs
            const tabs = document.querySelectorAll('.tab-content');
            tabs.forEach(tab => tab.classList.remove('active'));

            // Mostrar el tab seleccionado
            document.getElementById(tabName).classList.add('active');

            // Actualizar botones
            const tabButtons = document.querySelectorAll('.tab');
            tabButtons.forEach(btn => btn.classList.remove('active'));
            event.target.classList.add('active');
        }

        function copyConsoleCode() {
            const code = document.getElementById('consoleCode').textContent;
            navigator.clipboard.writeText(code).then(() => {
                alert('✅ Código copiado al portapapeles. Pégalo en la consola de Chrome (F12 > Console)');
            }).catch(() => {
                // Fallback para navegadores que no soportan clipboard API
                const textArea = document.createElement('textarea');
                textArea.value = code;
                document.body.appendChild(textArea);
                textArea.select();
                document.execCommand('copy');
                document.body.removeChild(textArea);
                alert('✅ Código copiado al portapapeles. Pégalo en la consola de Chrome (F12 > Console)');
            });
        }
    </script>
</body>
</html>
