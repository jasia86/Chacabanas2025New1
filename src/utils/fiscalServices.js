// Sistema de reportes fiscales para NCF
// Incluye resúmenes mensuales, estadísticas y exportación

export const fiscalReportsService = {
  // Generar resumen mensual de NCF usados
  generateMonthlyReport: (year, month) => {
    try {
      const invoices = JSON.parse(localStorage.getItem('facturas') || '[]');
      const ncfConfig = JSON.parse(localStorage.getItem('ncfConfig') || '{}');

      // Filtrar facturas del mes especificado
      const monthlyInvoices = invoices.filter(invoice => {
        if (!invoice.ncf || !invoice.issueDate) return false;
        const invoiceDate = new Date(invoice.issueDate);
        return invoiceDate.getFullYear() === year && invoiceDate.getMonth() === month;
      });

      // Calcular estadísticas
      const totalInvoices = monthlyInvoices.length;
      const totalAmount = monthlyInvoices.reduce((sum, inv) => sum + (inv.total || 0), 0);
      const totalTax = monthlyInvoices.reduce((sum, inv) => sum + (inv.tax || 0), 0);

      // Rango de NCF usado en el mes
      const ncfNumbers = monthlyInvoices
        .map(inv => inv.ncf)
        .filter(ncf => ncf)
        .sort();

      const firstNCF = ncfNumbers.length > 0 ? ncfNumbers[0] : null;
      const lastNCF = ncfNumbers.length > 0 ? ncfNumbers[ncfNumbers.length - 1] : null;

      return {
        year,
        month: month + 1, // JavaScript months are 0-indexed
        monthName: new Date(year, month).toLocaleString('es', { month: 'long' }),
        totalInvoices,
        totalAmount: Number(totalAmount.toFixed(2)),
        totalTax: Number(totalTax.toFixed(2)),
        ncfRange: firstNCF && lastNCF ? `${firstNCF} - ${lastNCF}` : 'N/A',
        ncfUsed: ncfNumbers.length,
        availableNCF: ncfConfig.endRange ? calculateAvailableNCF(ncfConfig) : 0,
        invoices: monthlyInvoices
      };
    } catch (error) {
      console.error('Error generating monthly report:', error);
      return null;
    }
  },

  // Generar reporte anual
  generateAnnualReport: (year) => {
    const monthlyReports = [];
    for (let month = 0; month < 12; month++) {
      const report = fiscalReportsService.generateMonthlyReport(year, month);
      if (report) monthlyReports.push(report);
    }

    const totalInvoices = monthlyReports.reduce((sum, report) => sum + report.totalInvoices, 0);
    const totalAmount = monthlyReports.reduce((sum, report) => sum + report.totalAmount, 0);
    const totalTax = monthlyReports.reduce((sum, report) => sum + report.totalTax, 0);

    return {
      year,
      monthlyReports,
      summary: {
        totalInvoices,
        totalAmount: Number(totalAmount.toFixed(2)),
        totalTax: Number(totalTax.toFixed(2)),
        averageMonthly: Number((totalAmount / 12).toFixed(2))
      }
    };
  },

  // Exportar reporte a diferentes formatos
  exportReport: (report, format = 'json') => {
    const timestamp = new Date().toISOString().split('T')[0];

    switch (format) {
      case 'json':
        return {
          data: JSON.stringify(report, null, 2),
          filename: `reporte-fiscal-${timestamp}.json`,
          mimeType: 'application/json'
        };

      case 'csv':
        let csv = 'Mes,Año,Facturas Totales,Monto Total,ITBS Total,NCF Usados,Rango NCF\n';
        if (report.monthlyReports) {
          report.monthlyReports.forEach(month => {
            csv += `${month.monthName},${month.year},${month.totalInvoices},${month.totalAmount},${month.totalTax},${month.ncfUsed},"${month.ncfRange}"\n`;
          });
        } else {
          csv += `${report.monthName},${report.year},${report.totalInvoices},${report.totalAmount},${report.totalTax},${report.ncfUsed},"${report.ncfRange}"\n`;
        }
        return {
          data: csv,
          filename: `reporte-fiscal-${timestamp}.csv`,
          mimeType: 'text/csv'
        };

      default:
        return null;
    }
  }
};

// Función auxiliar para calcular NCF disponibles
function calculateAvailableNCF(config) {
  if (!config.startRange || !config.endRange) return 0;

  const start = parseInt(config.startRange);
  const end = parseInt(config.endRange);
  const used = config.usedNumbers ? config.usedNumbers.length : 0;

  return Math.max(0, (end - start + 1) - used);
}

// Sistema de notificaciones para NCF
export const notificationsService = {
  // Verificar si el rango de NCF está bajo
  checkNCFRange: () => {
    try {
      const config = JSON.parse(localStorage.getItem('ncfConfig') || '{}');
      if (!config.activo || !config.endRange) return null;

      const available = calculateAvailableNCF(config);
      const total = parseInt(config.endRange) - parseInt(config.startRange) + 1;
      const percentage = (available / total) * 100;

      if (percentage <= 10) {
        return {
          type: 'critical',
          message: `¡CRÍTICO! Solo quedan ${available} NCF disponibles (${percentage.toFixed(1)}%)`,
          action: 'Configurar nuevo rango inmediatamente'
        };
      } else if (percentage <= 25) {
        return {
          type: 'warning',
          message: `Advertencia: Quedan ${available} NCF disponibles (${percentage.toFixed(1)}%)`,
          action: 'Considerar configurar nuevo rango pronto'
        };
      }

      return null;
    } catch (error) {
      console.error('Error checking NCF range:', error);
      return null;
    }
  },

  // Mostrar notificación al usuario
  showNotification: (notification) => {
    if (!notification) return;

    // Crear elemento de notificación
    const notificationEl = document.createElement('div');
    notificationEl.className = `alert alert-${notification.type === 'critical' ? 'danger' : 'warning'} alert-dismissible fade show position-fixed`;
    notificationEl.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
    notificationEl.innerHTML = `
      <strong>🔔 Alerta NCF</strong><br>
      ${notification.message}<br>
      <small>${notification.action}</small>
      <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;

    document.body.appendChild(notificationEl);

    // Auto-remover después de 10 segundos
    setTimeout(() => {
      if (notificationEl.parentNode) {
        notificationEl.remove();
      }
    }, 10000);
  }
};

// Sistema de validaciones para NCF
export const validationService = {
  // Validar RNC dominicano
  validateRNC: (rnc) => {
    if (!rnc) return { valid: false, message: 'RNC es requerido para NCF' };

    // Remover guiones y espacios
    const cleanRNC = rnc.replace(/[-\s]/g, '');

    // Validar formato básico (9-11 dígitos)
    if (!/^\d{9,11}$/.test(cleanRNC)) {
      return { valid: false, message: 'RNC debe tener entre 9 y 11 dígitos' };
    }

    // Algoritmo de validación de RNC dominicano
    return validateRNCDigit(cleanRNC);
  },

  // Validar formato de NCF
  validateNCF: (ncf) => {
    if (!ncf) return { valid: false, message: 'NCF es requerido' };

    // NCF debe tener exactamente 11 caracteres (tipo + número)
    if (ncf.length !== 11) {
      return { valid: false, message: 'NCF debe tener 11 caracteres' };
    }

    // Validar formato: B01 + 8 dígitos
    if (!/^B01\d{8}$/.test(ncf)) {
      return { valid: false, message: 'Formato NCF inválido. Debe ser B01XXXXXXXX' };
    }

    return { valid: true, message: 'NCF válido' };
  },

  // Validar que el cliente tenga RNC para usar NCF
  validateClientForNCF: (clientData) => {
    const rnc = clientData.rnc || clientData.RNC;
    const validation = validationService.validateRNC(rnc);

    if (!validation.valid) {
      return {
        canUseNCF: false,
        message: `Cliente no puede usar NCF: ${validation.message}`,
        suggestion: 'Actualizar RNC del cliente antes de emitir factura con NCF'
      };
    }

    return {
      canUseNCF: true,
      message: 'Cliente válido para NCF',
      rnc: rnc
    };
  }
};

// Función auxiliar para validar dígito verificador de RNC
function validateRNCDigit(rnc) {
  // Algoritmo simplificado de validación de RNC
  // En producción, usar algoritmo completo de DGII
  const weights = [7, 9, 8, 6, 5, 4, 3, 2];
  let sum = 0;

  for (let i = 0; i < 8; i++) {
    sum += parseInt(rnc[i]) * weights[i];
  }

  const checkDigit = (10 - (sum % 10)) % 10;
  const lastDigit = parseInt(rnc[8]);

  if (checkDigit === lastDigit) {
    return { valid: true, message: 'RNC válido' };
  } else {
    return { valid: false, message: 'Dígito verificador de RNC inválido' };
  }
}

// Sistema de respaldo para configuración NCF
export const backupService = {
  // Crear respaldo de configuración
  createBackup: () => {
    try {
      const config = JSON.parse(localStorage.getItem('ncfConfig') || '{}');
      const invoices = JSON.parse(localStorage.getItem('facturas') || '[]');
      const timestamp = new Date().toISOString();

      const backup = {
        timestamp,
        version: '1.0',
        config,
        invoices: invoices.filter(inv => inv.ncf), // Solo facturas con NCF
        metadata: {
          totalInvoices: invoices.length,
          ncfInvoices: invoices.filter(inv => inv.ncf).length,
          configStatus: config.activo ? 'active' : 'inactive'
        }
      };

      // Guardar respaldo local
      const backups = JSON.parse(localStorage.getItem('ncfBackups') || '[]');
      backups.push(backup);

      // Mantener solo los últimos 10 respaldos
      if (backups.length > 10) {
        backups.shift();
      }

      localStorage.setItem('ncfBackups', JSON.stringify(backups));

      return {
        success: true,
        message: 'Respaldo creado exitosamente',
        backupId: timestamp
      };
    } catch (error) {
      console.error('Error creating backup:', error);
      return {
        success: false,
        message: 'Error al crear respaldo: ' + error.message
      };
    }
  },

  // Restaurar desde respaldo
  restoreBackup: (backupId) => {
    try {
      const backups = JSON.parse(localStorage.getItem('ncfBackups') || '[]');
      const backup = backups.find(b => b.timestamp === backupId);

      if (!backup) {
        return { success: false, message: 'Respaldo no encontrado' };
      }

      // Restaurar configuración
      localStorage.setItem('ncfConfig', JSON.stringify(backup.config));

      // Nota: No restauramos facturas automáticamente para evitar duplicados
      // Solo restauramos configuración

      return {
        success: true,
        message: 'Configuración restaurada exitosamente',
        restored: {
          config: backup.config,
          ncfInvoices: backup.invoices.length
        }
      };
    } catch (error) {
      console.error('Error restoring backup:', error);
      return {
        success: false,
        message: 'Error al restaurar respaldo: ' + error.message
      };
    }
  },

  // Listar respaldos disponibles
  listBackups: () => {
    try {
      const backups = JSON.parse(localStorage.getItem('ncfBackups') || '[]');
      return backups.map(backup => ({
        id: backup.timestamp,
        date: new Date(backup.timestamp).toLocaleString('es'),
        configStatus: backup.metadata.configStatus,
        ncfInvoices: backup.metadata.ncfInvoices
      }));
    } catch (error) {
      console.error('Error listing backups:', error);
      return [];
    }
  },

  // Exportar respaldo
  exportBackup: (backupId) => {
    try {
      const backups = JSON.parse(localStorage.getItem('ncfBackups') || '[]');
      const backup = backups.find(b => b.timestamp === backupId);

      if (!backup) return null;

      const data = JSON.stringify(backup, null, 2);
      const filename = `ncf-backup-${backup.timestamp.split('T')[0]}.json`;

      return {
        data,
        filename,
        mimeType: 'application/json'
      };
    } catch (error) {
      console.error('Error exporting backup:', error);
      return null;
    }
  }
};

// Sistema de sincronización con sistemas externos
export const syncService = {
  // Configuración de sincronización
  config: {
    enabled: false,
    endpoint: '',
    apiKey: '',
    syncInterval: 3600000, // 1 hora en ms
    lastSync: null
  },

  // Inicializar sincronización
  init: () => {
    try {
      const savedConfig = JSON.parse(localStorage.getItem('syncConfig') || '{}');
      syncService.config = { ...syncService.config, ...savedConfig };

      if (syncService.config.enabled) {
        syncService.startAutoSync();
      }
    } catch (error) {
      console.error('Error initializing sync:', error);
    }
  },

  // Configurar sincronización
  configure: (config) => {
    syncService.config = { ...syncService.config, ...config };
    localStorage.setItem('syncConfig', JSON.stringify(syncService.config));

    if (config.enabled) {
      syncService.startAutoSync();
    } else {
      syncService.stopAutoSync();
    }
  },

  // Sincronizar datos con sistema externo
  syncData: async () => {
    if (!syncService.config.enabled || !syncService.config.endpoint) {
      return { success: false, message: 'Sincronización no configurada' };
    }

    try {
      const ncfConfig = JSON.parse(localStorage.getItem('ncfConfig') || '{}');
      const invoices = JSON.parse(localStorage.getItem('facturas') || '[]');

      const syncData = {
        timestamp: new Date().toISOString(),
        ncfConfig,
        invoices: invoices.filter(inv => inv.ncf),
        summary: {
          totalInvoices: invoices.length,
          ncfInvoices: invoices.filter(inv => inv.ncf).length,
          availableNCF: calculateAvailableNCF(ncfConfig)
        }
      };

      // Simular llamada a API externa
      // En producción, reemplazar con fetch real
      console.log('Sincronizando datos:', syncData);

      // Actualizar timestamp de última sincronización
      syncService.config.lastSync = new Date().toISOString();
      localStorage.setItem('syncConfig', JSON.stringify(syncService.config));

      return {
        success: true,
        message: 'Datos sincronizados exitosamente',
        syncedAt: syncService.config.lastSync
      };
    } catch (error) {
      console.error('Error syncing data:', error);
      return {
        success: false,
        message: 'Error en sincronización: ' + error.message
      };
    }
  },

  // Iniciar sincronización automática
  startAutoSync: () => {
    if (syncService.syncInterval) {
      clearInterval(syncService.syncInterval);
    }

    syncService.syncInterval = setInterval(() => {
      syncService.syncData();
    }, syncService.config.syncInterval);
  },

  // Detener sincronización automática
  stopAutoSync: () => {
    if (syncService.syncInterval) {
      clearInterval(syncService.syncInterval);
      syncService.syncInterval = null;
    }
  },

  // Obtener estado de sincronización
  getStatus: () => {
    return {
      enabled: syncService.config.enabled,
      lastSync: syncService.config.lastSync,
      nextSync: syncService.config.lastSync ?
        new Date(new Date(syncService.config.lastSync).getTime() + syncService.config.syncInterval).toISOString() :
        null
    };
  }
};
