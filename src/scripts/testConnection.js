import mysql from 'mysql2/promise';

async function testConnection() {
  try {
    console.log('🔄 Probando conexión a MySQL...');

    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'chacabanas2025'
    });

    console.log('✅ Conexión exitosa a chacabanas2025');

    // Verificar tablas
    const [rows] = await connection.execute('SHOW TABLES');
    console.log(`📊 Tablas encontradas: ${rows.length}`);

    if (rows.length === 0) {
      console.log('🔄 Creando tablas...');

      // Crear tabla de prueba
      await connection.execute(`
        CREATE TABLE IF NOT EXISTS test_table (
          id INT AUTO_INCREMENT PRIMARY KEY,
          name VARCHAR(255),
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `);

      console.log('✅ Tabla de prueba creada');
    }

    await connection.end();
    console.log('🎉 Proceso completado');

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

testConnection();
