module.exports = (sequelize, DataTypes) => {
  const Invoice = sequelize.define('Invoice', {
    invoice_number: { type: DataTypes.STRING, allowNull: false },
    ncf: { type: DataTypes.STRING, allowNull: true },
    client_id: { type: DataTypes.INTEGER, allowNull: true },
    subtotal: { type: DataTypes.DECIMAL(12,2), allowNull: false, defaultValue: 0 },
    tax_amount: { type: DataTypes.DECIMAL(12,2), allowNull: false, defaultValue: 0 },
    total_amount: { type: DataTypes.DECIMAL(12,2), allowNull: false, defaultValue: 0 },
    items: { type: DataTypes.JSON, allowNull: true },
    status: { type: DataTypes.STRING, allowNull: false, defaultValue: 'draft' },
    notes: { type: DataTypes.TEXT, allowNull: true }
  }, {
    tableName: 'invoices',
    timestamps: true
  });

  return Invoice;
};
