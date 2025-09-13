// Script de prueba para el sistema NCF
// Este script configura un rango NCF y crea una factura de prueba

// Configurar rango NCF de prueba
const ncfConfig = {
  startRange: '00000001',
  endRange: '00001000',
  currentNumber: '00000001',
  usedNumbers: [],
  activo: true,
  tipo: 'B01'
};

// Guardar configuración NCF
localStorage.setItem('ncfConfig', JSON.stringify(ncfConfig));

// Crear factura de prueba con NCF y ITBS automático
const testInvoice = {
  id: 'test-invoice-001',
  invoiceNumber: 'INV-TEST-001',
  clientName: 'Cliente de Prueba',
  clientEmail: 'cliente@test.com',
  clientPhone: '809-123-4567',
  clientAddress: 'Santo Domingo, RD',
  clientRnc: '123456789',
  issueDate: new Date().toISOString(),
  dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 días
  items: [
    {
      name: 'Servicio de Prueba',
      description: 'Servicio de prueba para validar NCF con ITBS automático',
      price: 100.00,
      qty: 1
    }
  ],
  subtotal: 100.00,
  discountPercent: 0,
  discountAmount: 0,
  tax: 18.00, // ITBS 18% automático por NCF
  total: 118.00, // 100 + 18% ITBS
  currency: 'USD',
  status: 'Pendiente',
  applyItbs: true, // ITBS activado automáticamente por NCF
  ncf: '00000001', // NCF asignado
  ncfTipo: 'B01'
};

// Guardar factura de prueba
const existingInvoices = JSON.parse(localStorage.getItem('facturas') || '[]');
existingInvoices.push(testInvoice);
localStorage.setItem('facturas', JSON.stringify(existingInvoices));

// Marcar NCF como usado
ncfConfig.usedNumbers.push('00000001');
ncfConfig.currentNumber = '00000002';
localStorage.setItem('ncfConfig', JSON.stringify(ncfConfig));

console.log('✅ Sistema NCF configurado con ITBS automático');
console.log('📄 Factura creada:', testInvoice);
console.log('🔢 NCF asignado:', testInvoice.ncf);
console.log('💰 ITBS automático aplicado:', testInvoice.tax);
console.log('📊 Configuración NCF:', ncfConfig);
