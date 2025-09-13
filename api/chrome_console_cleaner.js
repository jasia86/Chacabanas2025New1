// Script para limpiar facturas específicas de localStorage en Chrome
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

        // Buscar en otras claves
        const allKeys = Object.keys(localStorage);
        console.log(`🔍 Revisando ${allKeys.length} claves totales...`);

        allKeys.forEach(key => {
            if (key.includes('factur') || key.includes('invoice')) {
                try {
                    const data = JSON.parse(localStorage.getItem(key));
                    if (Array.isArray(data)) {
                        console.log(`📋 Revisando clave: ${key} (${data.length} items)`);

                        targetInvoices.forEach(target => {
                            const found = data.find(f =>
                                f.invoiceNumber === target ||
                                f.numero_factura === target ||
                                f.id === target
                            );
                            if (found) {
                                foundInvoices.push({ type: key, invoice: target, data: found });
                                console.log(`✅ Encontrada en ${key}: ${target}`);
                            }
                        });
                    }
                } catch (e) {
                    // No es JSON, ignorar
                }
            }
        });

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

    // Función para limpiar TODO localStorage
    function clearAllStorage() {
        console.log('⚠️ Iniciando limpieza TOTAL de localStorage...');

        const keysToRemove = [];
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && (key.includes('factur') || key.includes('invoice'))) {
                keysToRemove.push(key);
            }
        }

        keysToRemove.forEach(key => {
            localStorage.removeItem(key);
            console.log(`🗑️ Eliminada clave: ${key}`);
        });

        console.log(`✅ Limpieza total completada: ${keysToRemove.length} claves eliminadas`);
        return keysToRemove.length;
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
        console.log('  clearAllStorage() - Limpiar TODO localStorage');
        console.log('  verifyCleanup() - Verificar que se eliminaron');
        console.log('');
        console.log('💡 Pasos recomendados:');
        console.log('  1. scanInvoices()');
        console.log('  2. deleteInvoices()');
        console.log('  3. verifyCleanup()');
        console.log('  4. Recargar la página de facturas');
        console.log('');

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
    window.clearAllStorage = clearAllStorage;
    window.verifyCleanup = verifyCleanup;

    // Ejecutar función principal
    main();

})();
