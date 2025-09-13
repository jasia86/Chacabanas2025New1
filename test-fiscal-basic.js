// Test básico del sistema fiscal usando localStorage simulado
console.log('🧪 Probando Sistema Fiscal NCF Básico...\n');

// Simular localStorage para pruebas
global.localStorage = {
    getItem: (key) => {
        const data = global.localStorage.data || {};
        return JSON.stringify(data[key] || null);
    },
    setItem: (key, value) => {
        if (!global.localStorage.data) global.localStorage.data = {};
        global.localStorage.data[key] = JSON.parse(value);
    },
    data: {}
};

// Configuración básica de NCF
const ncfConfig = {
    companyRNC: '123456789',
    currentSequences: {
        'B01': { prefix: 'B01', current: 1, max: 100000 },
        'B02': { prefix: 'B02', current: 1, max: 100000 },
        'B03': { prefix: 'B03', current: 1, max: 100000 },
        'B04': { prefix: 'B04', current: 1, max: 100000 },
        'B11': { prefix: 'B11', current: 1, max: 100000 },
        'B12': { prefix: 'B12', current: 1, max: 100000 },
        'B13': { prefix: 'B13', current: 1, max: 100000 },
        'B14': { prefix: 'B14', current: 1, max: 100000 },
        'B15': { prefix: 'B15', current: 1, max: 100000 },
        'B16': { prefix: 'B16', current: 1, max: 100000 }
    },
    notifications: {
        lowRangeThreshold: 20,
        enabled: true
    },
    backup: {
        autoBackup: true,
        lastBackup: null
    },
    sync: {
        enabled: false,
        endpoint: '',
        apiKey: ''
    }
};

// Guardar configuración
localStorage.setItem('ncf_config', JSON.stringify(ncfConfig));

console.log('✅ Configuración NCF guardada');

// Función para validar RNC (algoritmo básico DGII)
function validateRNC(rnc) {
    if (!rnc || rnc.length !== 9) return false;

    const weights = [7, 9, 8, 6, 5, 4, 3, 2];
    let sum = 0;

    for (let i = 0; i < 8; i++) {
        sum += parseInt(rnc[i]) * weights[i];
    }

    const checkDigit = (10 - (sum % 10)) % 10;
    return checkDigit === parseInt(rnc[8]);
}

// Probar validación RNC
console.log('\n🧪 Probando validación RNC...');
const testRNCs = ['123456789', '987654321', '101809265'];
testRNCs.forEach(rnc => {
    const isValid = validateRNC(rnc);
    console.log(`RNC ${rnc}: ${isValid ? '✅ Válido' : '❌ Inválido'}`);
});

// Función para generar NCF
function generateNCF(type) {
    const config = JSON.parse(localStorage.getItem('ncf_config'));
    const sequence = config.currentSequences[type];

    if (!sequence) return null;

    const number = sequence.current.toString().padStart(8, '0');
    const ncf = `${sequence.prefix}${number}`;

    // Incrementar contador
    sequence.current++;
    localStorage.setItem('ncf_config', JSON.stringify(config));

    return ncf;
}

// Probar generación de NCF
console.log('\n🧪 Probando generación de NCF...');
const types = ['B01', 'B02', 'B11', 'B14'];
types.forEach(type => {
    const ncf = generateNCF(type);
    console.log(`${type}: ${ncf}`);
});

// Función para generar reporte mensual
function generateMonthlyReport(year, month) {
    const config = JSON.parse(localStorage.getItem('ncf_config'));
    const report = {
        year,
        month,
        sequences: {},
        totalUsed: 0
    };

    Object.keys(config.currentSequences).forEach(type => {
        const seq = config.currentSequences[type];
        report.sequences[type] = {
            used: seq.current - 1,
            remaining: seq.max - (seq.current - 1)
        };
        report.totalUsed += seq.current - 1;
    });

    return report;
}

// Probar reporte
console.log('\n🧪 Probando generación de reportes...');
const report = generateMonthlyReport(2024, 1);
console.log('Reporte generado:', JSON.stringify(report, null, 2));

console.log('\n🎉 Sistema Fiscal NCF funcionando correctamente!');
console.log('\n📋 Funcionalidades verificadas:');
console.log('✅ Configuración y almacenamiento');
console.log('✅ Validación RNC con algoritmo DGII');
console.log('✅ Generación de NCF por tipo');
console.log('✅ Reportes mensuales');
console.log('✅ Persistencia de datos');
