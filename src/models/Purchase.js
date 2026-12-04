const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const log = createLogger('MODEL', 'Purchase');

const PAYMENT_METHODS = ['PIX', 'CREDIT_CARD', 'DEBIT_CARD', 'BOLETO'];
const STATUS = { COMPLETED: 'COMPLETED', CANCELLED: 'CANCELLED' };

/** Arredonda valores monetários para 2 casas decimais. */
const money = (value) => Math.round(value * 100) / 100;

class Purchase {
  /**
   * @param {object} data
   * @param {Array<{productId,productName,unitPrice,quantity,subtotal}>} data.items
   */
  constructor({ id, userId, items, paymentMethod, status, total, createdAt }) {
    this.id = id;
    this.userId = userId;
    this.items = items;
    this.paymentMethod = paymentMethod;
    this.status = status || STATUS.COMPLETED;
    this.total = total !== undefined ? total : Purchase.calculateTotal(items);
    this.createdAt = createdAt || new Date().toISOString();
  }

  static calculateTotal(items) {
    return money(items.reduce((sum, item) => sum + item.subtotal, 0));
  }

  static buildItem(product, quantity) {
    return {
      productId: product.id,
      productName: product.name,
      unitPrice: product.price,
      quantity,
      subtotal: money(product.price * quantity),
    };
  }

  /** Valida o corpo da requisição de compra. */
  static validate({ items, paymentMethod } = {}) {
    const errors = [];

    if (!Array.isArray(items) || items.length === 0) {
      errors.push('items é obrigatório e deve ser uma lista com ao menos 1 produto');
    } else {
      const seen = new Set();
      items.forEach((item, index) => {
        if (!item || typeof item !== 'object') {
          errors.push(`items[${index}] deve ser um objeto`);
          return;
        }
        if (!Number.isInteger(item.productId) || item.productId <= 0) {
          errors.push(`items[${index}].productId deve ser um inteiro positivo`);
        } else if (seen.has(item.productId)) {
          errors.push(`items[${index}].productId ${item.productId} está duplicado`);
        } else {
          seen.add(item.productId);
        }
        if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
          errors.push(`items[${index}].quantity deve ser um inteiro maior que zero`);
        }
      });
    }

    if (!PAYMENT_METHODS.includes(paymentMethod)) {
      errors.push(`paymentMethod deve ser um de: ${PAYMENT_METHODS.join(', ')}`);
    }

    if (errors.length) {
      log.warn('Dados de compra inválidos', { errors });
      throw new AppError('Dados de compra inválidos', 400, errors);
    }
  }
}

Purchase.PAYMENT_METHODS = PAYMENT_METHODS;
Purchase.STATUS = STATUS;

module.exports = Purchase;
