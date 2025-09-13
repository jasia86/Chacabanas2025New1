// Servicio para gestionar NCF (Número de Comprobante Fiscal)
// Maneja rangos de NCF, validación y asignación automática

class NCFService {
    constructor() {
        this.storageKey = 'ncf_config';
        this.usedNCFKey = 'used_ncf';
    }

    // Obtener configuración actual de NCF
    getNCFConfig() {
        try {
            const config = JSON.parse(localStorage.getItem(this.storageKey) || '{}');
            return {
                tipo: config.tipo || 'B01', // Tipo de NCF (B01, B02, etc.)
                inicio: config.inicio || '',
                fin: config.fin || '',
                actual: config.actual || '',
                activo: config.activo || false,
                descripcion: config.descripcion || ''
            };
        } catch (e) {
            console.error('Error al obtener configuración NCF:', e);
            return {
                tipo: 'B01',
                inicio: '',
                fin: '',
                actual: '',
                activo: false,
                descripcion: ''
            };
        }
    }

    // Guardar configuración de NCF
    saveNCFConfig(config) {
        try {
            // Validar que el rango sea válido
            if (config.activo && (!config.inicio || !config.fin)) {
                throw new Error('Debe especificar inicio y fin del rango cuando está activo');
            }

            if (config.activo && config.inicio && config.fin) {
                const inicioNum = parseInt(config.inicio.replace(/\D/g, ''));
                const finNum = parseInt(config.fin.replace(/\D/g, ''));

                if (inicioNum >= finNum) {
                    throw new Error('El número de inicio debe ser menor al número final');
                }

                // Si no hay actual, usar el inicio
                if (!config.actual) {
                    config.actual = config.inicio;
                }
            }

            localStorage.setItem(this.storageKey, JSON.stringify(config));
            return true;
        } catch (e) {
            console.error('Error al guardar configuración NCF:', e);
            throw e;
        }
    }

    // Generar próximo NCF disponible
    generateNextNCF() {
        const config = this.getNCFConfig();

        if (!config.activo || !config.actual) {
            return null;
        }

        const usedNCF = this.getUsedNCF();
        let nextNCF = config.actual;

        // Encontrar el siguiente NCF disponible
        while (usedNCF.includes(nextNCF)) {
            nextNCF = this.incrementNCF(nextNCF);

            // Verificar que no exceda el rango
            if (this.isNCFOutOfRange(nextNCF, config)) {
                throw new Error('No hay NCF disponibles en el rango configurado');
            }
        }

        return nextNCF;
    }

    // Incrementar NCF (lógica para números secuenciales)
    incrementNCF(ncf) {
        const config = this.getNCFConfig();
        const tipo = config.tipo;
        const numeroParte = ncf.replace(tipo, '');

        // Convertir a número, incrementar y volver a formatear
        const numero = parseInt(numeroParte);
        const siguienteNumero = numero + 1;

        // Formatear con ceros a la izquierda para mantener 8 dígitos
        const siguienteNumeroFormateado = siguienteNumero.toString().padStart(8, '0');

        return `${tipo}${siguienteNumeroFormateado}`;
    }

    // Verificar si NCF está fuera del rango
    isNCFOutOfRange(ncf, config = null) {
        if (!config) config = this.getNCFConfig();

        if (!config.activo || !config.fin) return false;

        const ncfNum = parseInt(ncf.replace(/\D/g, ''));
        const finNum = parseInt(config.fin.replace(/\D/g, ''));

        return ncfNum > finNum;
    }

    // Marcar NCF como usado
    markNCFAsUsed(ncf) {
        try {
            const usedNCF = this.getUsedNCF();
            if (!usedNCF.includes(ncf)) {
                usedNCF.push(ncf);
                localStorage.setItem(this.usedNCFKey, JSON.stringify(usedNCF));

                // Actualizar el NCF actual en la configuración
                const config = this.getNCFConfig();
                config.actual = this.incrementNCF(ncf);
                this.saveNCFConfig(config);
            }
            return true;
        } catch (e) {
            console.error('Error al marcar NCF como usado:', e);
            return false;
        }
    }

    // Obtener lista de NCF usados
    getUsedNCF() {
        try {
            return JSON.parse(localStorage.getItem(this.usedNCFKey) || '[]');
        } catch (e) {
            console.error('Error al obtener NCF usados:', e);
            return [];
        }
    }

    // Obtener estadísticas de NCF
    getNCFStats() {
        const config = this.getNCFConfig();
        const usedNCF = this.getUsedNCF();

        if (!config.activo || !config.inicio || !config.fin) {
            return {
                total: 0,
                usados: 0,
                disponibles: 0,
                porcentajeUsado: 0
            };
        }

        const inicioNum = parseInt(config.inicio.replace(/\D/g, ''));
        const finNum = parseInt(config.fin.replace(/\D/g, ''));
        const total = finNum - inicioNum + 1;
        const usados = usedNCF.length;
        const disponibles = Math.max(0, total - usados);
        const porcentajeUsado = total > 0 ? Math.round((usados / total) * 100) : 0;

        return {
            total,
            usados,
            disponibles,
            porcentajeUsado,
            tipo: config.tipo,
            rango: `${config.inicio} - ${config.fin}`,
            actual: config.actual
        };
    }

    // Resetear configuración (borrar todo)
    resetNCFConfig() {
        try {
            localStorage.removeItem(this.storageKey);
            localStorage.removeItem(this.usedNCFKey);
            return true;
        } catch (e) {
            console.error('Error al resetear configuración NCF:', e);
            return false;
        }
    }

    // Validar formato de NCF
    validateNCFFormat(ncf) {
        if (!ncf || typeof ncf !== 'string') return false;

        const config = this.getNCFConfig();
        const expectedPattern = new RegExp(`^${config.tipo}\\d{8}$`);

        return expectedPattern.test(ncf);
    }

    // Verificar si NCF está disponible
    isNCFAvailable(ncf) {
        if (!this.validateNCFFormat(ncf)) return false;

        const config = this.getNCFConfig();
        if (!config.activo) return false;

        const usedNCF = this.getUsedNCF();
        return !usedNCF.includes(ncf) && !this.isNCFOutOfRange(ncf, config);
    }
}

// Exportar instancia singleton
const ncfService = new NCFService();
export default ncfService;
