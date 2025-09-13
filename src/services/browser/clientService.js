// Servicio de clientes simplificado para el frontend
// Simula las operaciones de base de datos para desarrollo

class ClientService {
  // Crear un nuevo cliente
  async createClient(clientData) {
    try {
      console.log('👤 Creando cliente:', clientData);
      
      // Simular la creación en localStorage
      const clientes = JSON.parse(localStorage.getItem('clientes') || '[]');
      
      const newClient = {
        id: Date.now(),
        ...clientData,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      
      clientes.push(newClient);
      localStorage.setItem('clientes', JSON.stringify(clientes));
      
      console.log('✅ Cliente creado exitosamente:', newClient);
      return newClient;
      
    } catch (error) {
      console.error('❌ Error creando cliente:', error);
      throw error;
    }
  }

  // Obtener todos los clientes
  async getAllClients() {
    try {
      const clientes = JSON.parse(localStorage.getItem('clientes') || '[]');
      return clientes;
    } catch (error) {
      console.error('❌ Error obteniendo clientes:', error);
      return [];
    }
  }

  // Buscar clientes por nombre
  async searchClients(searchTerm) {
    try {
      const clientes = JSON.parse(localStorage.getItem('clientes') || '[]');
      
      if (!searchTerm) return clientes;
      
      const filtered = clientes.filter(cliente => 
        cliente.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cliente.company?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cliente.email?.toLowerCase().includes(searchTerm.toLowerCase())
      );
      
      return filtered;
    } catch (error) {
      console.error('❌ Error buscando clientes:', error);
      return [];
    }
  }

  // Obtener cliente por ID
  async getClientById(id) {
    try {
      const clientes = JSON.parse(localStorage.getItem('clientes') || '[]');
      return clientes.find(c => c.id === id);
    } catch (error) {
      console.error('❌ Error obteniendo cliente:', error);
      return null;
    }
  }

  // Actualizar cliente
  async updateClient(id, updateData) {
    try {
      const clientes = JSON.parse(localStorage.getItem('clientes') || '[]');
      const index = clientes.findIndex(c => c.id === id);
      
      if (index === -1) {
        throw new Error('Cliente no encontrado');
      }
      
      clientes[index] = {
        ...clientes[index],
        ...updateData,
        updated_at: new Date().toISOString()
      };
      
      localStorage.setItem('clientes', JSON.stringify(clientes));
      return clientes[index];
    } catch (error) {
      console.error('❌ Error actualizando cliente:', error);
      throw error;
    }
  }

  // Eliminar cliente
  async deleteClient(id) {
    try {
      const clientes = JSON.parse(localStorage.getItem('clientes') || '[]');
      const filteredClientes = clientes.filter(c => c.id !== id);
      localStorage.setItem('clientes', JSON.stringify(filteredClientes));
      return true;
    } catch (error) {
      console.error('❌ Error eliminando cliente:', error);
      throw error;
    }
  }
}

export default new ClientService();
