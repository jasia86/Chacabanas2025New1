import Client from '@/models/Client';

class ClientService {
  // Crear un nuevo cliente
  async createClient(clientData) {
    try {
      const {
        name,
        rnc,
        email,
        phone,
        address,
        creditLimit = 0,
        currentBalance = 0,
        paymentMethod
      } = clientData;

      const client = await Client.create({
        name,
        rnc,
        email,
        phone,
        address,
        credit_limit: creditLimit,
        current_balance: currentBalance,
        payment_method: paymentMethod
      });

      return client;
    } catch (error) {
      console.error('Error creando cliente:', error);
      throw new Error(`Error al crear cliente: ${error.message}`);
    }
  }

  // Obtener todos los clientes
  async getAllClients() {
    try {
      const clients = await Client.findAll({
        order: [['name', 'ASC']]
      });

      return clients.map(client => client.toJSON());
    } catch (error) {
      console.error('Error obteniendo clientes:', error);
      // Fallback a localStorage
      return this.getClientsFromLocalStorage();
    }
  }

  // Obtener cliente por ID
  async getClientById(id) {
    try {
      const client = await Client.findByPk(id);
      return client ? client.toJSON() : null;
    } catch (error) {
      console.error('Error obteniendo cliente:', error);
      // Fallback a localStorage
      return this.getClientFromLocalStorage(id);
    }
  }

  // Buscar clientes por nombre o email
  async searchClients(query) {
    try {
      const clients = await Client.findAll({
        where: {
          [Client.sequelize.Op.or]: [
            { name: { [Client.sequelize.Op.like]: `%${query}%` } },
            { email: { [Client.sequelize.Op.like]: `%${query}%` } },
            { rnc: { [Client.sequelize.Op.like]: `%${query}%` } }
          ]
        },
        order: [['name', 'ASC']],
        limit: 10
      });

      return clients.map(client => client.toJSON());
    } catch (error) {
      console.error('Error buscando clientes:', error);
      // Fallback a localStorage
      return this.searchClientsInLocalStorage(query);
    }
  }

  // Actualizar cliente
  async updateClient(id, updateData) {
    try {
      const client = await Client.findByPk(id);
      if (!client) {
        throw new Error('Cliente no encontrado');
      }

      await client.update(updateData);
      return client.toJSON();
    } catch (error) {
      console.error('Error actualizando cliente:', error);
      throw new Error(`Error al actualizar cliente: ${error.message}`);
    }
  }

  // Eliminar cliente
  async deleteClient(id) {
    try {
      const client = await Client.findByPk(id);
      if (!client) {
        throw new Error('Cliente no encontrado');
      }

      await client.destroy();
      return true;
    } catch (error) {
      console.error('Error eliminando cliente:', error);
      throw new Error(`Error al eliminar cliente: ${error.message}`);
    }
  }

  // Actualizar balance del cliente
  async updateClientBalance(clientId, amount) {
    try {
      const client = await Client.findByPk(clientId);
      if (!client) {
        throw new Error('Cliente no encontrado');
      }

      const newBalance = (parseFloat(client.current_balance) || 0) + parseFloat(amount);
      await client.update({ current_balance: newBalance });

      return client.toJSON();
    } catch (error) {
      console.error('Error actualizando balance del cliente:', error);
      throw error;
    }
  }

  // Obtener estadísticas de clientes
  async getClientStats() {
    try {
      const [results] = await Client.sequelize.query(`
        SELECT
          COUNT(*) as total_clients,
          AVG(credit_limit) as avg_credit_limit,
          SUM(current_balance) as total_balance,
          COUNT(CASE WHEN current_balance > credit_limit THEN 1 END) as clients_over_limit
        FROM clients
      `);

      return results[0];
    } catch (error) {
      console.error('Error obteniendo estadísticas de clientes:', error);
      return {
        total_clients: 0,
        avg_credit_limit: 0,
        total_balance: 0,
        clients_over_limit: 0
      };
    }
  }

  // Métodos de fallback para localStorage
  getClientsFromLocalStorage() {
    try {
      const clients = JSON.parse(localStorage.getItem('clientes') || '[]');
      return clients;
    } catch (error) {
      console.error('Error obteniendo clientes de localStorage:', error);
      return [];
    }
  }

  getClientFromLocalStorage(id) {
    try {
      const clients = this.getClientsFromLocalStorage();
      return clients.find(client => client.id == id) || null;
    } catch (error) {
      console.error('Error obteniendo cliente de localStorage:', error);
      return null;
    }
  }

  searchClientsInLocalStorage(query) {
    try {
      const clients = this.getClientsFromLocalStorage();
      const q = query.toLowerCase();
      return clients.filter(client =>
        (client.name || client.nombre || '').toLowerCase().includes(q) ||
        (client.email || client.correo || '').toLowerCase().includes(q) ||
        (client.rnc || '').toLowerCase().includes(q)
      ).slice(0, 10);
    } catch (error) {
      console.error('Error buscando clientes en localStorage:', error);
      return [];
    }
  }
}

const clientService = new ClientService();
export default clientService;
