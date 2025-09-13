import { Sequelize } from 'sequelize';

const sequelize = new Sequelize('chacabanas2025', 'root', '', {
  host: 'localhost',
  dialect: 'mysql',
  logging: false,
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000
  },
  define: {
    timestamps: true,
    underscored: true,
    freezeTableName: true
  }
});

// Probar la conexión
const testConnection = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Conexión a la base de datos MySQL exitosa');
  } catch (error) {
    console.error('❌ Error conectando a la base de datos:', error);
  }
};

export default sequelize;
export { testConnection };
