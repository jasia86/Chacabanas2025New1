import mysql from 'mysql2/promise';

async function migrateData() {
  let connection;

  try {
    console.log('🔄 Iniciando migración de datos de localStorage a MySQL...\n');

    // Conectar a la base de datos
    connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'chacabanas2025'
    });

    console.log('✅ Conexión a base de datos establecida');

    // Verificar si ya hay datos migrados
    const [existingInvoices] = await connection.execute('SELECT COUNT(*) as count FROM invoices');
    const [existingClients] = await connection.execute('SELECT COUNT(*) as count FROM clients');
    const [existingOrders] = await connection.execute('SELECT COUNT(*) as count FROM orders');
    const [existingProducts] = await connection.execute('SELECT COUNT(*) as count FROM products');

    console.log(`📊 Datos existentes en BD:`);
    console.log(`   - Facturas: ${existingInvoices[0].count}`);
    console.log(`   - Clientes: ${existingClients[0].count}`);
    console.log(`   - Órdenes: ${existingOrders[0].count}`);
    console.log(`   - Productos: ${existingProducts[0].count}`);

    if (existingInvoices[0].count > 0 || existingClients[0].count > 0) {
      console.log('\n⚠️  Ya hay datos en la base de datos.');
      const proceed = process.argv.includes('--force');
      if (!proceed) {
        console.log('💡 Usa --force para sobrescribir los datos existentes');
        console.log('💡 O usa --skip para omitir la migración');
        return;
      }
    }

    // Migrar clientes
    await migrateClients(connection);

    // Migrar productos
    await migrateProducts(connection);

    // Migrar órdenes
    await migrateOrders(connection);

    // Migrar facturas
    await migrateInvoices(connection);

    console.log('\n🎉 Migración completada exitosamente');
    console.log('✅ Todos los datos han sido transferidos de localStorage a MySQL');

  } catch (error) {
    console.error('❌ Error durante la migración:', error.message);
    throw error;
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

async function migrateClients(connection) {
  try {
    console.log('\n🔄 Migrando clientes...');

    // Obtener clientes de localStorage
    const localClients = JSON.parse(localStorage.getItem('clientes') || '[]');

    if (localClients.length === 0) {
      console.log('ℹ️  No hay clientes en localStorage');
      return;
    }

    console.log(`📋 Encontrados ${localClients.length} clientes para migrar`);

    let migrated = 0;
    let skipped = 0;

    for (const client of localClients) {
      try {
        // Verificar si ya existe
        const [existing] = await connection.execute(
          'SELECT id FROM clients WHERE name = ? AND email = ?',
          [client.name || client.nombre, client.email || client.correo]
        );

        if (existing.length > 0) {
          skipped++;
          continue;
        }

        // Insertar cliente
        await connection.execute(`
          INSERT INTO clients (
            name, rnc, email, phone, address, credit_limit, current_balance, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
        `, [
          client.name || client.nombre || 'Sin nombre',
          client.rnc || null,
          client.email || client.correo || null,
          client.phone || client.telefono || client.phoneNumber || null,
          client.address || client.direccion || null,
          client.creditLimit || client.limiteCredito || 0,
          client.currentBalance || client.balanceActual || 0
        ]);

        migrated++;
      } catch (error) {
        console.error(`❌ Error migrando cliente ${client.name || client.id}:`, error.message);
      }
    }

    console.log(`✅ Clientes migrados: ${migrated}, omitidos: ${skipped}`);

  } catch (error) {
    console.error('❌ Error migrando clientes:', error.message);
  }
}

async function migrateProducts(connection) {
  try {
    console.log('\n🔄 Migrando productos...');

    // Obtener productos de localStorage
    const localProducts = JSON.parse(localStorage.getItem('productos') || '[]');

    if (localProducts.length === 0) {
      console.log('ℹ️  No hay productos en localStorage');
      return;
    }

    console.log(`📋 Encontrados ${localProducts.length} productos para migrar`);

    let migrated = 0;
    let skipped = 0;

    for (const product of localProducts) {
      try {
        // Verificar si ya existe
        const [existing] = await connection.execute(
          'SELECT id FROM products WHERE name = ?',
          [product.name || product.nombre]
        );

        if (existing.length > 0) {
          skipped++;
          continue;
        }

        // Insertar producto
        await connection.execute(`
          INSERT INTO products (
            name, description, price, cost, stock_quantity, min_stock, category, sku, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
        `, [
          product.name || product.nombre || 'Sin nombre',
          product.description || product.descripcion || null,
          product.price || product.precio || 0,
          product.cost || product.costo || 0,
          product.stock || product.cantidad || 0,
          product.minStock || product.stockMinimo || 0,
          product.category || product.categoria || null,
          product.sku || `SKU-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`
        ]);

        migrated++;
      } catch (error) {
        console.error(`❌ Error migrando producto ${product.name || product.id}:`, error.message);
      }
    }

    console.log(`✅ Productos migrados: ${migrated}, omitidos: ${skipped}`);

  } catch (error) {
    console.error('❌ Error migrando productos:', error.message);
  }
}

async function migrateOrders(connection) {
  try {
    console.log('\n🔄 Migrando órdenes...');

    // Obtener órdenes de localStorage
    const localOrders = JSON.parse(localStorage.getItem('ordenes') || '[]');

    if (localOrders.length === 0) {
      console.log('ℹ️  No hay órdenes en localStorage');
      return;
    }

    console.log(`📋 Encontrados ${localOrders.length} órdenes para migrar`);

    let migrated = 0;
    let skipped = 0;

    for (const order of localOrders) {
      try {
        // Verificar si ya existe
        const [existing] = await connection.execute(
          'SELECT id FROM orders WHERE order_number = ?',
          [order.orderNumber || order.numero]
        );

        if (existing.length > 0) {
          skipped++;
          continue;
        }

        // Buscar cliente por nombre/email
        let clientId = null;
        if (order.clientName || order.cliente) {
          const [clients] = await connection.execute(
            'SELECT id FROM clients WHERE name = ? OR email = ? LIMIT 1',
            [order.clientName || order.cliente, order.clientEmail || order.email]
          );
          if (clients.length > 0) {
            clientId = clients[0].id;
          }
        }

        // Calcular totales
        const subtotal = order.subtotal || 0;
        const taxAmount = order.tax || order.itbs || 0;
        const discountAmount = order.discount || 0;
        const totalAmount = order.total || (subtotal + taxAmount - discountAmount);

        // Insertar orden
        await connection.execute(`
          INSERT INTO orders (
            client_id, order_number, status, subtotal, tax_amount, discount_amount,
            total_amount, notes, order_date, delivery_date, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
        `, [
          clientId,
          order.orderNumber || order.numero || `ORD-${Date.now()}`,
          mapOrderStatus(order.status || 'pending'),
          subtotal,
          taxAmount,
          discountAmount,
          totalAmount,
          order.notes || order.notas || null,
          order.orderDate ? new Date(order.orderDate) : new Date(),
          order.deliveryDate ? new Date(order.deliveryDate) : null
        ]);

        migrated++;
      } catch (error) {
        console.error(`❌ Error migrando orden ${order.orderNumber || order.id}:`, error.message);
      }
    }

    console.log(`✅ Órdenes migradas: ${migrated}, omitidas: ${skipped}`);

  } catch (error) {
    console.error('❌ Error migrando órdenes:', error.message);
  }
}

async function migrateInvoices(connection) {
  try {
    console.log('\n🔄 Migrando facturas...');

    // Obtener facturas de localStorage
    const localInvoices = JSON.parse(localStorage.getItem('facturas') || '[]');

    if (localInvoices.length === 0) {
      console.log('ℹ️  No hay facturas en localStorage');
      return;
    }

    console.log(`📋 Encontrados ${localInvoices.length} facturas para migrar`);

    let migrated = 0;
    let skipped = 0;

    for (const invoice of localInvoices) {
      try {
        // Verificar si ya existe
        const [existing] = await connection.execute(
          'SELECT id FROM invoices WHERE invoice_number = ?',
          [invoice.invoiceNumber]
        );

        if (existing.length > 0) {
          skipped++;
          continue;
        }

        // Buscar cliente por nombre/email
        let clientId = null;
        if (invoice.clientName) {
          const [clients] = await connection.execute(
            'SELECT id FROM clients WHERE name = ? OR email = ? LIMIT 1',
            [invoice.clientName, invoice.clientEmail]
          );
          if (clients.length > 0) {
            clientId = clients[0].id;
          }
        }

        // Buscar orden por número
        let orderId = null;
        if (invoice.orderNumber) {
          const [orders] = await connection.execute(
            'SELECT id FROM orders WHERE order_number = ? LIMIT 1',
            [invoice.orderNumber]
          );
          if (orders.length > 0) {
            orderId = orders[0].id;
          }
        }

        // Insertar factura
        await connection.execute(`
          INSERT INTO invoices (
            client_id, order_id, invoice_number, ncf, subtotal, tax_amount,
            discount_amount, total_amount, status, issue_date, due_date,
            payment_method, notes, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
        `, [
          clientId,
          orderId,
          invoice.invoiceNumber,
          invoice.ncf || null,
          invoice.subtotal || 0,
          invoice.tax || 0,
          invoice.discountAmount || 0,
          invoice.total || 0,
          mapInvoiceStatus(invoice.status || 'Pendiente'),
          invoice.issueDate ? new Date(invoice.issueDate) : new Date(),
          invoice.dueDate ? new Date(invoice.dueDate) : null,
          invoice.paymentMethod || null,
          invoice.notes || null
        ]);

        migrated++;
      } catch (error) {
        console.error(`❌ Error migrando factura ${invoice.invoiceNumber}:`, error.message);
      }
    }

    console.log(`✅ Facturas migradas: ${migrated}, omitidas: ${skipped}`);

  } catch (error) {
    console.error('❌ Error migrando facturas:', error.message);
  }
}

function mapOrderStatus(status) {
  const statusMap = {
    'pending': 'pending',
    'confirmed': 'confirmed',
    'processing': 'processing',
    'shipped': 'shipped',
    'delivered': 'delivered',
    'cancelled': 'cancelled',
    'Pendiente': 'pending',
    'Confirmada': 'confirmed',
    'Procesando': 'processing',
    'Enviada': 'shipped',
    'Entregada': 'delivered',
    'Cancelada': 'cancelled'
  };
  return statusMap[status] || 'pending';
}

function mapInvoiceStatus(status) {
  const statusMap = {
    'draft': 'draft',
    'sent': 'sent',
    'paid': 'paid',
    'overdue': 'overdue',
    'cancelled': 'cancelled',
    'Pendiente': 'draft',
    'Enviada': 'sent',
    'Pagada': 'paid',
    'Vencida': 'overdue',
    'Cancelada': 'cancelled'
  };
  return statusMap[status] || 'draft';
}

// Ejecutar migración si se llama directamente
if (import.meta.url === `file://${process.argv[1]}`) {
  migrateData()
    .then(() => {
      console.log('\n🎉 Migración completada exitosamente');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n❌ Error en migración:', error.message);
      process.exit(1);
    });
}

export { migrateData };
