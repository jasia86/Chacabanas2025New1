import Order from '../models/Order';
import Client from '../models/Client';
import Product from '../models/Product';
import OrderItem from '../models/OrderItem';

class OrderService {
  // Crear una nueva orden
  async createOrder(orderData) {
    try {
      const {
        clientId,
        orderNumber,
        items,
        subtotal,
        taxAmount,
        discountAmount,
        totalAmount,
        status = 'pending',
        orderDate,
        deliveryDate,
        notes
      } = orderData;

      // Crear la orden
      const order = await Order.create({
        client_id: clientId,
        order_number: orderNumber,
        status,
        subtotal: subtotal || 0,
        tax_amount: taxAmount || 0,
        discount_amount: discountAmount || 0,
        total_amount: totalAmount || 0,
        notes,
        order_date: orderDate || new Date(),
        delivery_date: deliveryDate
      });

      // Crear items de la orden si se proporcionan
      if (items && Array.isArray(items)) {
        for (const item of items) {
          await OrderItem.create({
            order_id: order.id,
            product_id: item.productId,
            quantity: item.quantity || 1,
            unit_price: item.unitPrice || item.price || 0,
            total_price: (item.quantity || 1) * (item.unitPrice || item.price || 0)
          });
        }
      }

      return order;
    } catch (error) {
      console.error('Error creando orden:', error);
      throw new Error(`Error al crear orden: ${error.message}`);
    }
  }

  // Obtener todas las órdenes
  async getAllOrders() {
    try {
      const orders = await Order.findAll({
        include: [
          {
            model: Client,
            as: 'client',
            attributes: ['id', 'name', 'email', 'phone', 'rnc']
          },
          {
            model: OrderItem,
            as: 'items',
            include: [{
              model: Product,
              as: 'product',
              attributes: ['id', 'name', 'sku', 'price']
            }]
          }
        ],
        order: [['created_at', 'DESC']]
      });

      return orders.map(order => order.toJSON());
    } catch (error) {
      console.error('Error obteniendo órdenes:', error);
      // Fallback a localStorage
      return this.getOrdersFromLocalStorage();
    }
  }

  // Obtener orden por ID
  async getOrderById(id) {
    try {
      const order = await Order.findByPk(id, {
        include: [
          {
            model: Client,
            as: 'client',
            attributes: ['id', 'name', 'email', 'phone', 'address', 'rnc']
          },
          {
            model: OrderItem,
            as: 'items',
            include: [{
              model: Product,
              as: 'product',
              attributes: ['id', 'name', 'description', 'sku', 'price']
            }]
          }
        ]
      });

      return order ? order.toJSON() : null;
    } catch (error) {
      console.error('Error obteniendo orden:', error);
      // Fallback a localStorage
      return this.getOrderFromLocalStorage(id);
    }
  }

  // Obtener orden por número
  async getOrderByNumber(orderNumber) {
    try {
      const order = await Order.findOne({
        where: { order_number: orderNumber },
        include: [
          {
            model: Client,
            as: 'client',
            attributes: ['id', 'name', 'email', 'phone', 'address', 'rnc']
          },
          {
            model: OrderItem,
            as: 'items',
            include: [{
              model: Product,
              as: 'product',
              attributes: ['id', 'name', 'description', 'sku', 'price']
            }]
          }
        ]
      });

      return order ? order.toJSON() : null;
    } catch (error) {
      console.error('Error obteniendo orden por número:', error);
      // Fallback a localStorage
      return this.getOrderFromLocalStorageByNumber(orderNumber);
    }
  }

  // Actualizar orden
  async updateOrder(id, updateData) {
    try {
      const order = await Order.findByPk(id);
      if (!order) {
        throw new Error('Orden no encontrada');
      }

      await order.update(updateData);
      return order.toJSON();
    } catch (error) {
      console.error('Error actualizando orden:', error);
      throw new Error(`Error al actualizar orden: ${error.message}`);
    }
  }

  // Eliminar orden
  async deleteOrder(id) {
    try {
      const order = await Order.findByPk(id);
      if (!order) {
        throw new Error('Orden no encontrada');
      }

      await order.destroy();
      return true;
    } catch (error) {
      console.error('Error eliminando orden:', error);
      throw new Error(`Error al eliminar orden: ${error.message}`);
    }
  }

  // Actualizar estado de orden
  async updateOrderStatus(id, status) {
    try {
      return await this.updateOrder(id, { status });
    } catch (error) {
      console.error('Error actualizando estado de orden:', error);
      throw error;
    }
  }

  // Obtener órdenes por cliente
  async getOrdersByClient(clientId) {
    try {
      const orders = await Order.findAll({
        where: { client_id: clientId },
        include: [
          {
            model: OrderItem,
            as: 'items',
            include: [{
              model: Product,
              as: 'product',
              attributes: ['id', 'name', 'sku']
            }]
          }
        ],
        order: [['created_at', 'DESC']]
      });

      return orders.map(order => order.toJSON());
    } catch (error) {
      console.error('Error obteniendo órdenes por cliente:', error);
      return [];
    }
  }

  // Obtener estadísticas de órdenes
  async getOrderStats() {
    try {
      const [results] = await Order.sequelize.query(`
        SELECT
          COUNT(*) as total_orders,
          SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_orders,
          SUM(CASE WHEN status = 'delivered' THEN 1 ELSE 0 END) as delivered_orders,
          SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) as cancelled_orders,
          SUM(total_amount) as total_amount
        FROM orders
      `);

      return results[0];
    } catch (error) {
      console.error('Error obteniendo estadísticas de órdenes:', error);
      return {
        total_orders: 0,
        pending_orders: 0,
        delivered_orders: 0,
        cancelled_orders: 0,
        total_amount: 0
      };
    }
  }

  // Métodos de fallback para localStorage
  getOrdersFromLocalStorage() {
    try {
      const orders = JSON.parse(localStorage.getItem('ordenes') || '[]');
      return orders;
    } catch (error) {
      console.error('Error obteniendo órdenes de localStorage:', error);
      return [];
    }
  }

  getOrderFromLocalStorage(id) {
    try {
      const orders = this.getOrdersFromLocalStorage();
      return orders.find(ord => ord.id == id) || null;
    } catch (error) {
      console.error('Error obteniendo orden de localStorage:', error);
      return null;
    }
  }

  getOrderFromLocalStorageByNumber(orderNumber) {
    try {
      const orders = this.getOrdersFromLocalStorage();
      return orders.find(ord => ord.orderNumber === orderNumber || ord.numero === orderNumber) || null;
    } catch (error) {
      console.error('Error obteniendo orden por número de localStorage:', error);
      return null;
    }
  }
}

const orderService = new OrderService();
export default orderService;
