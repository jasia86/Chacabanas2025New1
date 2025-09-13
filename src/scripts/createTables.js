import mysql from 'mysql2/promise';

async function createTables() {
  let connection;

  try {
    console.log('🔄 Conectando a MySQL...');

    connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'chacabanas2025'
    });

    console.log('✅ Conexión exitosa');

    // Crear tablas en orden (primero las que no tienen dependencias)
    console.log('🔄 Creando tabla de clientes...');
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS clients (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        rnc VARCHAR(20),
        email VARCHAR(255),
        phone VARCHAR(20),
        address TEXT,
        credit_limit DECIMAL(10,2) DEFAULT 0,
        current_balance DECIMAL(10,2) DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    console.log('🔄 Creando tabla de productos...');
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS products (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        price DECIMAL(10,2) NOT NULL,
        cost DECIMAL(10,2) DEFAULT 0,
        stock_quantity INT DEFAULT 0,
        min_stock INT DEFAULT 0,
        category VARCHAR(100),
        sku VARCHAR(50) UNIQUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    console.log('🔄 Creando tabla de órdenes...');
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS orders (
        id INT AUTO_INCREMENT PRIMARY KEY,
        client_id INT,
        order_number VARCHAR(50) UNIQUE,
        status ENUM('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled') DEFAULT 'pending',
        subtotal DECIMAL(10,2) DEFAULT 0,
        tax_amount DECIMAL(10,2) DEFAULT 0,
        discount_amount DECIMAL(10,2) DEFAULT 0,
        total_amount DECIMAL(10,2) DEFAULT 0,
        notes TEXT,
        order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        delivery_date DATE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE SET NULL
      )
    `);

    console.log('🔄 Creando tabla de items de orden...');
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS order_items (
        id INT AUTO_INCREMENT PRIMARY KEY,
        order_id INT NOT NULL,
        product_id INT NOT NULL,
        quantity INT NOT NULL,
        unit_price DECIMAL(10,2) NOT NULL,
        total_price DECIMAL(10,2) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
        FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
      )
    `);

    console.log('🔄 Creando tabla de facturas...');
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS invoices (
        id INT AUTO_INCREMENT PRIMARY KEY,
        order_id INT,
        invoice_number VARCHAR(50) UNIQUE,
        ncf VARCHAR(19),
        client_id INT,
        subtotal DECIMAL(10,2) DEFAULT 0,
        tax_amount DECIMAL(10,2) DEFAULT 0,
        discount_amount DECIMAL(10,2) DEFAULT 0,
        total_amount DECIMAL(10,2) DEFAULT 0,
        status ENUM('draft', 'sent', 'paid', 'overdue', 'cancelled') DEFAULT 'draft',
        issue_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        due_date DATE,
        payment_date DATE,
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE SET NULL,
        FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE SET NULL
      )
    `);

    console.log('🔄 Creando tabla de configuración NCF...');
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS ncf_config (
        id INT AUTO_INCREMENT PRIMARY KEY,
        ncf_type VARCHAR(3) NOT NULL,
        prefix VARCHAR(11) NOT NULL,
        current_sequence INT DEFAULT 0,
        max_sequence INT DEFAULT 999999999,
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY unique_ncf_type (ncf_type)
      )
    `);

    // Insertar configuración NCF por defecto
    console.log('🔄 Insertando configuración NCF...');
    await connection.execute(`
      INSERT IGNORE INTO ncf_config (ncf_type, prefix, current_sequence, max_sequence) VALUES
      ('B01', 'B0100000000', 0, 999999999),
      ('B02', 'B0200000000', 0, 999999999),
      ('B03', 'B0300000000', 0, 999999999),
      ('B04', 'B0400000000', 0, 999999999),
      ('B11', 'B1100000000', 0, 999999999),
      ('B12', 'B1200000000', 0, 999999999),
      ('B13', 'B1300000000', 0, 999999999),
      ('B14', 'B1400000000', 0, 999999999),
      ('B15', 'B1500000000', 0, 999999999),
      ('B16', 'B1600000000', 0, 999999999)
    `);

    // Verificar tablas creadas
    const [rows] = await connection.execute('SHOW TABLES');
    console.log(`✅ Todas las tablas creadas exitosamente. Total: ${rows.length} tablas`);

    // Mostrar nombres de tablas
    for (const row of rows) {
      console.log(`  - ${Object.values(row)[0]}`);
    }

    await connection.end();
    console.log('🎉 Base de datos completamente configurada');

  } catch (error) {
    console.error('❌ Error:', error.message);
    throw error;
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

createTables();
