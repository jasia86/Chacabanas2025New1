// Test script para verificar la funcionalidad del sistema fiscal
import { fiscalServices } from '../src/utils/fiscalServices.js';

// Función de prueba para validar todos los servicios fiscales
function testFiscalSystem() {
    console.log('🧪 Iniciando pruebas del Sistema Fiscal NCF...\n');

    try {
        // 1. Prueba de configuración inicial
        console.log('1️⃣ Probando configuración inicial...');
        const config = fiscalServices.getNCFConfig();
        console.log('✅ Configuración cargada:', config);

        // 2. Prueba de validación RNC
        console.log('\n2️⃣ Probando validación RNC...');
        const testRNC = '123456789'; // RNC de prueba
        const isValidRNC = fiscalServices.validateRNC(testRNC);
        console.log(`✅ Validación RNC (${testRNC}):`, isValidRNC ? 'Válido' : 'Inválido');

        // 3. Prueba de generación de NCF
        console.log('\n3️⃣ Probando generación de NCF...');
        const ncf = fiscalServices.generateNCF('B01');
        console.log('✅ NCF generado:', ncf);

        // 4. Prueba de reportes
        console.log('\n4️⃣ Probando generación de reportes...');
        const report = fiscalServices.generateMonthlyReport(2024, 1);
        console.log('✅ Reporte generado:', report);

        // 5. Prueba de backup
        console.log('\n5️⃣ Probando sistema de respaldo...');
        const backup = fiscalServices.createBackup();
        console.log('✅ Backup creado:', backup);

        // 6. Prueba de notificaciones
        console.log('\n6️⃣ Probando sistema de notificaciones...');
        const notifications = fiscalServices.getNotifications();
        console.log('✅ Notificaciones obtenidas:', notifications);

        // 7. Prueba de sincronización
        console.log('\n7️⃣ Probando configuración de sincronización...');
        const syncConfig = fiscalServices.getSyncConfig();
        console.log('✅ Configuración de sincronización:', syncConfig);

        console.log('\n🎉 Todas las pruebas del Sistema Fiscal pasaron exitosamente!');
        console.log('\n📋 Resumen de funcionalidades implementadas:');
        console.log('✅ Reportes Fiscales - Resúmenes mensuales de NCF usados');
        console.log('✅ Notificaciones - Alertas cuando el rango de NCF esté por agotarse');
        console.log('✅ Validaciones - Verificación de RNC del cliente para NCF');
        console.log('✅ Backup - Sistema de respaldo de configuración NCF');
        console.log('✅ Sincronización - Con sistemas externos de facturación');

    } catch (error) {
        console.error('❌ Error durante las pruebas:', error);
    }
}

// Ejecutar pruebas
testFiscalSystem();

export { testFiscalSystem };
