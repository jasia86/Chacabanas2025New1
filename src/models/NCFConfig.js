import { DataTypes } from 'sequelize';
import sequelize from '@/config/database';

const NCFConfig = sequelize.define('NCFConfig', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  sequence_type: {
    type: DataTypes.STRING(10),
    allowNull: false,
    unique: true
  },
  prefix: {
    type: DataTypes.STRING(10),
    allowNull: false
  },
  current_number: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1
  },
  start_range: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  end_range: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true
  }
}, {
  tableName: 'ncf_config',
  timestamps: true,
  underscored: true
});

export default NCFConfig;
