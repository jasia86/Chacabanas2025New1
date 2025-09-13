import mysql from 'mysql2/promise';

async function checkLocalStorageData() {
  console.log('🔍 Verificando datos en localStorage...\n');

  // Simular datos de localStorage (en un entorno real, estos vendrían del navegador)
  // Por ahora, crearemos algunos datos de ejemplo para probar la migración
  const mockData = {
    clientes: [
      {
        id: 1,
        name: 'Cliente de Prueba',
        email: 'cliente@test.com',
        phone: '809-123-4567',
        address: 'Santo Domingo',
        rnc: '123456789',
        creditLimit: 50000,
        currentBalance: 0
      }
    ],
    productos: [
      {
        id: 1,
        name: 'Producto de Prueba',
        price: 100.00,
        stock: 50,
        category: 'Pruebas'
      }
    ],
    ordenes: [
      {
        id: 1,
        orderNumber: 'ORD-001',
        clientName: 'Cliente de Prueba',
        total: 100.00,
        status: 'pending'
      }
    ],
    facturas: [
      {
        id: 1,
        invoiceNumber: 'INV-001',
        clientName: 'Cliente de Prueba',
        total: 100.00,
        status: 'Pendiente'
      }
    ]
  };

  console.log('📊 Datos encontrados para migrar:');
  console.log(`   - Clientes: ${mockData.clientes.length}`);
  console.log(`   - Productos: ${mockData.productos.length}`);
  console.log(`   - Órdenes: ${mockData.ordenes.length}`);
  console.log(`   - Facturas: ${mockData.facturas.length}`);

  return mockData;
}

async function migrateMockData(mockData) {
  let connection;

  try {
    console.log('\n🔄 Iniciando migración de datos de ejemplo...\n');

    // Conectar a la base de datos
    connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'chacabanas2025'
    });

    console.log('✅ Conexión a base de datos establecida');

    // Migrar clientes
    console.log('🔄 Migrando clientes...');
    for (const client of mockData.clientes) {
      await connection.execute(`
        INSERT INTO clients (name, rnc, email, phone, address, credit_limit, current_balance, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
      `, [
        client.name,
        client.rnc || null,
        client.email || null,
        client.phone || null,
        client.address || null,
        client.creditLimit || 0,
        client.currentBalance || 0
      ]);
    }
    console.log(`✅ ${mockData.clientes.length} clientes migrados`);

    // Migrar productos
    console.log('🔄 Migrando productos...');
    for (const product of mockData.productos) {
      await connection.execute(`
        INSERT INTO products (name, price, stock_quantity, category, created_at, updated_at)
        VALUES (?, ?, ?, ?, NOW(), NOW())
      `, [
        product.name,
        product.price || 0,
        product.stock || 0,
        product.category || null
      ]);
    }
    console.log(`✅ ${mockData.productos.length} productos migrados`);

    // Migrar órdenes
    console.log('🔄 Migrando órdenes...');
    for (const order of mockData.ordenes) {
      await connection.execute(`
        INSERT INTO orders (order_number, status, total_amount, created_at, updated_at)
        VALUES (?, ?, ?, NOW(), NOW())
      `, [
        order.orderNumber,
        'pending',
        order.total || 0
      ]);
    }
    console.log(`✅ ${mockData.ordenes.length} órdenes migradas`);

    // Migrar facturas
    console.log('🔄 Migrando facturas...');
    for (const invoice of mockData.facturas) {
      await connection.execute(`
        INSERT INTO invoices (invoice_number, status, total_amount, created_at, updated_at)
        VALUES (?, ?, ?, NOW(), NOW())
      `, [
        invoice.invoiceNumber,
        'draft',
        invoice.total || 0
      ]);
    }
    console.log(`✅ ${mockData.facturas.length} facturas migradas`);

    console.log('\n🎉 Migración completada exitosamente');

  } catch (error) {
    console.error('❌ Error durante la migración:', error.message);
    throw error;
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

async function main() {
  try {
    const mockData = await checkLocalStorageData();
    await migrateMockData(mockData);

    // Verificar resultados
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'chacabanas2025'
    });

    const [invoices] = await connection.execute('SELECT COUNT(*) as count FROM invoices');
    const [clients] = await connection.execute('SELECT COUNT(*) as count FROM clients');
    const [orders] = await connection.execute('SELECT COUNT(*) as count FROM orders');
    const [products] = await connection.execute('SELECT COUNT(*) as count FROM products');

    console.log('\n📊 Verificación final:');
    console.log(`   - Facturas: ${invoices[0].count}`);
    console.log(`   - Clientes: ${clients[0].count}`);
    console.log(`   - Órdenes: ${orders[0].count}`);
    console.log(`   - Productos: ${products[0].count}`);

    await connection.end();

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

main();
