const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const log = createLogger('MODEL', 'Product');

class Product {
  constructor({ id, name, description, price, stock, createdAt }) {
    this.id = id;
    this.name = name;
    this.description = description || '';
    this.price = Number(price);
    this.stock = Number(stock);
    this.createdAt = createdAt || new Date().toISOString();
  }

  /**
   * Valida dados de produto.
   * @param {object} data
   * @param {boolean} partial - quando true (atualização), apenas os campos enviados são validados
   */
  static validate(data = {}, partial = false) {
    const errors = [];
    const has = (field) => data[field] !== undefined;

    if (!partial || has('name')) {
      if (typeof data.name !== 'string' || data.name.trim().length < 2) {
        errors.push('name é obrigatório e deve ter ao menos 2 caracteres');
      }
    }
    if (has('description') && typeof data.description !== 'string') {
      errors.push('description deve ser texto');
    }
    if (!partial || has('price')) {
      if (typeof data.price !== 'number' || !Number.isFinite(data.price) || data.price <= 0) {
        errors.push('price é obrigatório e deve ser um número maior que zero');
      }
    }
    if (!partial || has('stock')) {
      if (!Number.isInteger(data.stock) || data.stock < 0) {
        errors.push('stock é obrigatório e deve ser um inteiro maior ou igual a zero');
      }
    }
    if (errors.length) {
      log.warn('Dados de produto inválidos', { errors });
      throw new AppError('Dados de produto inválidos', 400, errors);
    }
  }

  hasStock(quantity) {
    return this.stock >= quantity;
  }
}

module.exports = Product;
