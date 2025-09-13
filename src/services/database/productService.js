import Product from '../models/Product';

class ProductService {
  // Crear un nuevo producto
  async createProduct(productData) {
    try {
      const {
        name,
        description,
        price,
        cost = 0,
        stockQuantity = 0,
        minStock = 0,
        category,
        sku
      } = productData;

      // Generar SKU si no se proporciona
      let finalSku = sku;
      if (!finalSku) {
        finalSku = `PRD-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
      }

      const product = await Product.create({
        name,
        description,
        price: parseFloat(price) || 0,
        cost: parseFloat(cost) || 0,
        stock_quantity: parseInt(stockQuantity) || 0,
        min_stock: parseInt(minStock) || 0,
        category,
        sku: finalSku
      });

      return product;
    } catch (error) {
      console.error('Error creando producto:', error);
      throw new Error(`Error al crear producto: ${error.message}`);
    }
  }

  // Obtener todos los productos
  async getAllProducts() {
    try {
      const products = await Product.findAll({
        order: [['name', 'ASC']]
      });

      return products.map(product => product.toJSON());
    } catch (error) {
      console.error('Error obteniendo productos:', error);
      // Fallback a localStorage
      return this.getProductsFromLocalStorage();
    }
  }

  // Obtener producto por ID
  async getProductById(id) {
    try {
      const product = await Product.findByPk(id);
      return product ? product.toJSON() : null;
    } catch (error) {
      console.error('Error obteniendo producto:', error);
      // Fallback a localStorage
      return this.getProductFromLocalStorage(id);
    }
  }

  // Buscar productos por nombre o SKU
  async searchProducts(query) {
    try {
      const products = await Product.findAll({
        where: {
          [Product.sequelize.Op.or]: [
            { name: { [Product.sequelize.Op.like]: `%${query}%` } },
            { sku: { [Product.sequelize.Op.like]: `%${query}%` } },
            { category: { [Product.sequelize.Op.like]: `%${query}%` } }
          ]
        },
        order: [['name', 'ASC']],
        limit: 20
      });

      return products.map(product => product.toJSON());
    } catch (error) {
      console.error('Error buscando productos:', error);
      // Fallback a localStorage
      return this.searchProductsInLocalStorage(query);
    }
  }

  // Actualizar producto
  async updateProduct(id, updateData) {
    try {
      const product = await Product.findByPk(id);
      if (!product) {
        throw new Error('Producto no encontrado');
      }

      // Convertir valores numéricos
      if (updateData.price !== undefined) updateData.price = parseFloat(updateData.price);
      if (updateData.cost !== undefined) updateData.cost = parseFloat(updateData.cost);
      if (updateData.stock_quantity !== undefined) updateData.stock_quantity = parseInt(updateData.stock_quantity);
      if (updateData.min_stock !== undefined) updateData.min_stock = parseInt(updateData.min_stock);

      await product.update(updateData);
      return product.toJSON();
    } catch (error) {
      console.error('Error actualizando producto:', error);
      throw new Error(`Error al actualizar producto: ${error.message}`);
    }
  }

  // Eliminar producto
  async deleteProduct(id) {
    try {
      const product = await Product.findByPk(id);
      if (!product) {
        throw new Error('Producto no encontrado');
      }

      await product.destroy();
      return true;
    } catch (error) {
      console.error('Error eliminando producto:', error);
      throw new Error(`Error al eliminar producto: ${error.message}`);
    }
  }

  // Actualizar stock del producto
  async updateStock(productId, quantityChange, operation = 'add') {
    try {
      const product = await Product.findByPk(productId);
      if (!product) {
        throw new Error('Producto no encontrado');
      }

      const currentStock = parseInt(product.stock_quantity) || 0;
      const change = parseInt(quantityChange) || 0;

      let newStock;
      if (operation === 'subtract') {
        newStock = currentStock - change;
        if (newStock < 0) {
          throw new Error('Stock insuficiente');
        }
      } else {
        newStock = currentStock + change;
      }

      await product.update({ stock_quantity: newStock });
      return product.toJSON();
    } catch (error) {
      console.error('Error actualizando stock:', error);
      throw error;
    }
  }

  // Obtener productos con stock bajo
  async getLowStockProducts() {
    try {
      const products = await Product.findAll({
        where: {
          [Product.sequelize.Op.and]: [
            { stock_quantity: { [Product.sequelize.Op.lte]: Product.sequelize.col('min_stock') } },
            { stock_quantity: { [Product.sequelize.Op.gt]: 0 } }
          ]
        },
        order: [['stock_quantity', 'ASC']]
      });

      return products.map(product => product.toJSON());
    } catch (error) {
      console.error('Error obteniendo productos con stock bajo:', error);
      return [];
    }
  }

  // Obtener productos agotados
  async getOutOfStockProducts() {
    try {
      const products = await Product.findAll({
        where: {
          stock_quantity: { [Product.sequelize.Op.lte]: 0 }
        },
        order: [['name', 'ASC']]
      });

      return products.map(product => product.toJSON());
    } catch (error) {
      console.error('Error obteniendo productos agotados:', error);
      return [];
    }
  }

  // Obtener estadísticas de productos
  async getProductStats() {
    try {
      const [results] = await Product.sequelize.query(`
        SELECT
          COUNT(*) as total_products,
          SUM(stock_quantity) as total_stock,
          AVG(price) as avg_price,
          COUNT(CASE WHEN stock_quantity <= min_stock THEN 1 END) as low_stock_products,
          COUNT(CASE WHEN stock_quantity <= 0 THEN 1 END) as out_of_stock_products
        FROM products
      `);

      return results[0];
    } catch (error) {
      console.error('Error obteniendo estadísticas de productos:', error);
      return {
        total_products: 0,
        total_stock: 0,
        avg_price: 0,
        low_stock_products: 0,
        out_of_stock_products: 0
      };
    }
  }

  // Obtener productos por categoría
  async getProductsByCategory(category) {
    try {
      const products = await Product.findAll({
        where: { category },
        order: [['name', 'ASC']]
      });

      return products.map(product => product.toJSON());
    } catch (error) {
      console.error('Error obteniendo productos por categoría:', error);
      return [];
    }
  }

  // Métodos de fallback para localStorage
  getProductsFromLocalStorage() {
    try {
      const products = JSON.parse(localStorage.getItem('productos') || '[]');
      return products;
    } catch (error) {
      console.error('Error obteniendo productos de localStorage:', error);
      return [];
    }
  }

  getProductFromLocalStorage(id) {
    try {
      const products = this.getProductsFromLocalStorage();
      return products.find(product => product.id == id) || null;
    } catch (error) {
      console.error('Error obteniendo producto de localStorage:', error);
      return null;
    }
  }

  searchProductsInLocalStorage(query) {
    try {
      const products = this.getProductsFromLocalStorage();
      const q = query.toLowerCase();
      return products.filter(product =>
        (product.name || product.nombre || '').toLowerCase().includes(q) ||
        (product.sku || '').toLowerCase().includes(q) ||
        (product.category || product.categoria || '').toLowerCase().includes(q)
      ).slice(0, 20);
    } catch (error) {
      console.error('Error buscando productos en localStorage:', error);
      return [];
    }
  }
}

const productService = new ProductService();
export default productService;
