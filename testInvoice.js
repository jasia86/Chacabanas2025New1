import clientService from './src/services/database/clientService.js';
import invoiceService from './src/services/database/invoiceService.js';

async function testInvoiceCreation() {
  try {
    console.log('🧪 Probando creación de factura...');

    // Crear cliente de prueba
    const testClient = {
      name: 'Cliente de Prueba',
      email: 'test@example.com',
      phone: '809-123-4567',
      address: 'Dirección de prueba'
    };

    console.log('📝 Creando cliente de prueba...');
    const client = await clientService.createClient(testClient);
    console.log('✅ Cliente creado:', client.name);

    // Crear factura de prueba
    const testInvoice = {
      clientId: client.id,
      invoiceNumber: 'TEST-001',
      items: [
        {
          product: 'Producto de Prueba',
          description: 'Descripción del producto',
          qty: 2,
          price: 100.00
        }
      ],
      subtotal: 200.00,
      taxAmount: 36.00,
      discountAmount: 0,
      totalAmount: 236.00,
      status: 'draft',
      paymentMethod: 'efectivo'
    };

    console.log('📄 Creando factura de prueba...');
    const invoice = await invoiceService.createInvoice(testInvoice);
    console.log('✅ Factura creada exitosamente:', invoice.invoice_number);
    console.log('📊 Detalles:', {
      id: invoice.id,
      numero: invoice.invoice_number,
      total: invoice.total_amount,
      cliente: client.name
    });

  } catch (error) {
    console.error('❌ Error en la prueba:', error.message);
  }
}

testInvoiceCreation();
