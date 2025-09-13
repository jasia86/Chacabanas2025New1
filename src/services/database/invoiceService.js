import Invoice from '@/models/Invoice';
import Client from '@/models/Client';
import Order from '@/models/Order';
import NCFConfig from '@/models/NCFConfig';
import ncfService from '@/utils/ncfService';

class InvoiceService {
  // Crear una nueva factura
  async createInvoice(invoiceData) {
    try {
      const {
        clientId,
        orderId,
        invoiceNumber,
        ncf,
        items,
        subtotal,
        taxAmount,
        discountAmount,
        totalAmount,
        status = 'draft',
        issueDate,
        dueDate,
        paymentMethod,
        notes,
        terms
      } = invoiceData;

      // Generar NCF si es necesario
      let finalNCF = ncf;
      if (!ncf && ncfService.shouldUseNCF()) {
        finalNCF = await ncfService.generateNextNCF();
      }

      // Crear la factura en la base de datos
      const invoice = await Invoice.create({
        client_id: clientId,
        order_id: orderId,
        invoice_number: invoiceNumber,
        ncf: finalNCF,
        subtotal: subtotal || 0,
        tax_amount: taxAmount || 0,
        discount_amount: discountAmount || 0,
        total_amount: totalAmount || 0,
        status,
        issue_date: issueDate || new Date(),
        due_date: dueDate,
        payment_date: status === 'paid' ? new Date() : null,
        payment_method: paymentMethod,
        notes,
        terms
      });

      // Marcar NCF como usado si se generó
      if (finalNCF && !ncf) {
        await ncfService.markNCFAsUsed(finalNCF);
      }

      return invoice;
    } catch (error) {
      console.error('Error creando factura:', error);
      throw new Error(`Error al crear factura: ${error.message}`);
    }
  }

  // Obtener todas las facturas
  async getAllInvoices() {
    try {
      const invoices = await Invoice.findAll({
        include: [
          {
            model: Client,
            as: 'client',
            attributes: ['id', 'name', 'email', 'phone', 'rnc']
          },
          {
            model: Order,
            as: 'order',
            attributes: ['id', 'order_number', 'status']
          }
        ],
        order: [['created_at', 'DESC']]
      });

      return invoices.map(invoice => invoice.toJSON());
    } catch (error) {
      console.error('Error obteniendo facturas:', error);
      // Fallback a localStorage si hay error de conexión
      return this.getInvoicesFromLocalStorage();
    }
  }

  // Obtener factura por ID
  async getInvoiceById(id) {
    try {
      const invoice = await Invoice.findByPk(id, {
        include: [
          {
            model: Client,
            as: 'client',
            attributes: ['id', 'name', 'email', 'phone', 'address', 'rnc']
          },
          {
            model: Order,
            as: 'order',
            attributes: ['id', 'order_number', 'status', 'total_amount']
          }
        ]
      });

      return invoice ? invoice.toJSON() : null;
    } catch (error) {
      console.error('Error obteniendo factura:', error);
      // Fallback a localStorage
      return this.getInvoiceFromLocalStorage(id);
    }
  }

  // Obtener factura por número
  async getInvoiceByNumber(invoiceNumber) {
    try {
      const invoice = await Invoice.findOne({
        where: { invoice_number: invoiceNumber },
        include: [
          {
            model: Client,
            as: 'client',
            attributes: ['id', 'name', 'email', 'phone', 'address', 'rnc']
          },
          {
            model: Order,
            as: 'order',
            attributes: ['id', 'order_number', 'status', 'total_amount']
          }
        ]
      });

      return invoice ? invoice.toJSON() : null;
    } catch (error) {
      console.error('Error obteniendo factura por número:', error);
      // Fallback a localStorage
      return this.getInvoiceFromLocalStorageByNumber(invoiceNumber);
    }
  }

  // Actualizar factura
  async updateInvoice(id, updateData) {
    try {
      const invoice = await Invoice.findByPk(id);
      if (!invoice) {
        throw new Error('Factura no encontrada');
      }

      await invoice.update(updateData);
      return invoice.toJSON();
    } catch (error) {
      console.error('Error actualizando factura:', error);
      throw new Error(`Error al actualizar factura: ${error.message}`);
    }
  }

  // Eliminar factura
  async deleteInvoice(id) {
    try {
      const invoice = await Invoice.findByPk(id);
      if (!invoice) {
        throw new Error('Factura no encontrada');
      }

      await invoice.destroy();
      return true;
    } catch (error) {
      console.error('Error eliminando factura:', error);
      throw new Error(`Error al eliminar factura: ${error.message}`);
    }
  }

  // Marcar factura como pagada
  async markAsPaid(id, paymentData = {}) {
    try {
      const updateData = {
        status: 'paid',
        payment_date: new Date(),
        ...paymentData
      };

      return await this.updateInvoice(id, updateData);
    } catch (error) {
      console.error('Error marcando factura como pagada:', error);
      throw error;
    }
  }

  // Obtener facturas por cliente
  async getInvoicesByClient(clientId) {
    try {
      const invoices = await Invoice.findAll({
        where: { client_id: clientId },
        include: [
          {
            model: Order,
            as: 'order',
            attributes: ['id', 'order_number', 'status']
          }
        ],
        order: [['created_at', 'DESC']]
      });

      return invoices.map(invoice => invoice.toJSON());
    } catch (error) {
      console.error('Error obteniendo facturas por cliente:', error);
      return [];
    }
  }

  // Obtener estadísticas de facturas
  async getInvoiceStats() {
    try {
      const [results] = await Invoice.sequelize.query(`
        SELECT
          COUNT(*) as total_invoices,
          SUM(CASE WHEN status = 'paid' THEN 1 ELSE 0 END) as paid_invoices,
          SUM(CASE WHEN status = 'overdue' THEN 1 ELSE 0 END) as overdue_invoices,
          SUM(CASE WHEN status = 'paid' THEN total_amount ELSE 0 END) as total_paid,
          SUM(CASE WHEN status != 'paid' THEN total_amount ELSE 0 END) as total_pending
        FROM invoices
      `);

      return results[0];
    } catch (error) {
      console.error('Error obteniendo estadísticas:', error);
      return {
        total_invoices: 0,
        paid_invoices: 0,
        overdue_invoices: 0,
        total_paid: 0,
        total_pending: 0
      };
    }
  }

  // Métodos de fallback para localStorage
  getInvoicesFromLocalStorage() {
    try {
      const invoices = JSON.parse(localStorage.getItem('facturas') || '[]');
      return invoices;
    } catch (error) {
      console.error('Error obteniendo facturas de localStorage:', error);
      return [];
    }
  }

  getInvoiceFromLocalStorage(id) {
    try {
      const invoices = this.getInvoicesFromLocalStorage();
      return invoices.find(inv => inv.id == id) || null;
    } catch (error) {
      console.error('Error obteniendo factura de localStorage:', error);
      return null;
    }
  }

  getInvoiceFromLocalStorageByNumber(invoiceNumber) {
    try {
      const invoices = this.getInvoicesFromLocalStorage();
      return invoices.find(inv => inv.invoiceNumber === invoiceNumber) || null;
    } catch (error) {
      console.error('Error obteniendo factura por número de localStorage:', error);
      return null;
    }
  }

  // Migrar datos de localStorage a base de datos
  async migrateFromLocalStorage() {
    try {
      const localInvoices = this.getInvoicesFromLocalStorage();
      if (localInvoices.length === 0) {
        console.log('No hay facturas en localStorage para migrar');
        return;
      }

      console.log(`Migrando ${localInvoices.length} facturas de localStorage a base de datos...`);

      for (const localInvoice of localInvoices) {
        try {
          // Verificar si ya existe
          const existing = await Invoice.findOne({
            where: { invoice_number: localInvoice.invoiceNumber }
          });

          if (!existing) {
            await this.createInvoice({
              clientId: localInvoice.clientId,
              orderId: localInvoice.orderId,
              invoiceNumber: localInvoice.invoiceNumber,
              ncf: localInvoice.ncf,
              items: localInvoice.items,
              subtotal: localInvoice.subtotal || 0,
              taxAmount: localInvoice.tax || 0,
              discountAmount: localInvoice.discountAmount || 0,
              totalAmount: localInvoice.total || 0,
              status: this.mapStatus(localInvoice.status),
              issueDate: localInvoice.issueDate ? new Date(localInvoice.issueDate) : new Date(),
              dueDate: localInvoice.dueDate ? new Date(localInvoice.dueDate) : null,
              paymentMethod: localInvoice.paymentMethod,
              notes: localInvoice.notes,
              terms: localInvoice.terms
            });
          }
        } catch (error) {
          console.error(`Error migrando factura ${localInvoice.invoiceNumber}:`, error);
        }
      }

      console.log('✅ Migración de facturas completada');
    } catch (error) {
      console.error('Error en migración de facturas:', error);
    }
  }

  // Mapear status de localStorage a base de datos
  mapStatus(status) {
    const statusMap = {
      'Pendiente': 'draft',
      'Enviada': 'sent',
      'Pagada': 'paid',
      'Vencida': 'overdue',
      'Cancelada': 'cancelled'
    };
    return statusMap[status] || 'draft';
  }
}

const invoiceService = new InvoiceService();
export default invoiceService;
