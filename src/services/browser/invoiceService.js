// Servicio de facturas simplificado para el frontend
// Simula las operaciones de base de datos para desarrollo

class InvoiceService {
  // Crear una nueva factura
  async createInvoice(invoiceData) {
    try {
      console.log('🧾 Creando factura:', invoiceData);
      
      // Simular la creación en localStorage por ahora
      const facturas = JSON.parse(localStorage.getItem('facturas') || '[]');
      
      const newInvoice = {
        id: Date.now(),
        ...invoiceData,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      
      facturas.push(newInvoice);
      localStorage.setItem('facturas', JSON.stringify(facturas));
      
      console.log('✅ Factura creada exitosamente:', newInvoice);
      return newInvoice;
      
    } catch (error) {
      console.error('❌ Error creando factura:', error);
      throw error;
    }
  }

  // Obtener todas las facturas
  async getAllInvoices() {
    try {
      const facturas = JSON.parse(localStorage.getItem('facturas') || '[]');
      return facturas;
    } catch (error) {
      console.error('❌ Error obteniendo facturas:', error);
      return [];
    }
  }

  // Obtener factura por ID
  async getInvoiceById(id) {
    try {
      const facturas = JSON.parse(localStorage.getItem('facturas') || '[]');
      return facturas.find(f => f.id === id);
    } catch (error) {
      console.error('❌ Error obteniendo factura:', error);
      return null;
    }
  }

  // Actualizar factura
  async updateInvoice(id, updateData) {
    try {
      const facturas = JSON.parse(localStorage.getItem('facturas') || '[]');
      const index = facturas.findIndex(f => f.id === id);
      
      if (index === -1) {
        throw new Error('Factura no encontrada');
      }
      
      facturas[index] = {
        ...facturas[index],
        ...updateData,
        updated_at: new Date().toISOString()
      };
      
      localStorage.setItem('facturas', JSON.stringify(facturas));
      return facturas[index];
    } catch (error) {
      console.error('❌ Error actualizando factura:', error);
      throw error;
    }
  }

  // Eliminar factura
  async deleteInvoice(id) {
    try {
      const facturas = JSON.parse(localStorage.getItem('facturas') || '[]');
      const filteredFacturas = facturas.filter(f => f.id !== id);
      localStorage.setItem('facturas', JSON.stringify(filteredFacturas));
      return true;
    } catch (error) {
      console.error('❌ Error eliminando factura:', error);
      throw error;
    }
  }
}

export default new InvoiceService();
