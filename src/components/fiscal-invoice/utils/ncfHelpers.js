/**
 * Utilidades para la gestión de Números de Comprobante Fiscal (NCF)
 */

/**
 * Reinicia completamente la configuración de NCF en el localStorage
 */
export const resetNCFConfiguration = () => {
    localStorage.removeItem('activeNcfRange');
    localStorage.removeItem('ncfRanges');
    localStorage.removeItem('lastNCFSequence');
    return { success: true, message: 'Configuración de NCF reiniciada' };
};

/**
 * Valida si un rango NCF es válido
 * @param {Object} range - Objeto con propiedades from y to
 * @returns {Object} - Resultado de la validación
 */
export const validateNCFRange = (range) => {
    if (!range || !range.from || !range.to) {
        return { valid: false, message: 'Rango incompleto' };
    }
    
    // Validar que solo contengan dígitos
    if (!/^\d+$/.test(range.from) || !/^\d+$/.test(range.to)) {
        return { valid: false, message: 'Los rangos deben contener solo números' };
    }
    
    // Validar longitud consistente
    if (range.from.length !== range.to.length) {
        return { valid: false, message: 'Los rangos deben tener la misma longitud' };
    }
    
    // Validar orden numérico
    const fromNum = Number(range.from);
    const toNum = Number(range.to);
    
    if (fromNum > toNum) {
        return { valid: false, message: 'El inicio del rango debe ser menor que el final' };
    }
    
    return { valid: true };
};

/**
 * Genera el siguiente número de secuencia NCF
 * @param {string} current - Número actual
 * @returns {string} - Siguiente número con el mismo formato
 */
export const getNextSequenceNumber = (current) => {
    if (!current || !/^\d+$/.test(current)) {
        return null;
    }
    
    const currentNum = Number(current);
    const nextNum = currentNum + 1;
    return String(nextNum).padStart(current.length, '0');
};

/**
 * Verifica si un número de secuencia está dentro de un rango
 * @param {string} sequence - Número de secuencia a verificar
 * @param {string} from - Inicio del rango
 * @param {string} to - Fin del rango
 * @returns {boolean} - true si está dentro del rango
 */
export const isWithinRange = (sequence, from, to) => {
    const seqNum = Number(sequence);
    const fromNum = Number(from);
    const toNum = Number(to);
    
    return seqNum >= fromNum && seqNum <= toNum;
};

/**
 * Obtiene un diagnóstico completo de la configuración NCF actual
 * @returns {Object} - Estado de la configuración NCF
 */
export const getNcfDiagnostic = () => {
    try {
        const activeRangeStr = localStorage.getItem('activeNcfRange');
        const rangesStr = localStorage.getItem('ncfRanges');
        const lastSequence = localStorage.getItem('lastNCFSequence');
        
        const activeRange = activeRangeStr ? JSON.parse(activeRangeStr) : null;
        const ranges = rangesStr ? JSON.parse(rangesStr) : [];
        
        return {
            hasActiveRange: !!activeRange,
            activeRange,
            rangesCount: ranges.length,
            ranges,
            legacySequence: lastSequence
        };
    } catch (error) {
        return {
            error: true,
            message: error.message,
            hasActiveRange: false
        };
    }
};
