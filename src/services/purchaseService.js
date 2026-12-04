const Purchase = require('../models/Purchase');
const productRepository = require('../repositories/productRepository');
const purchaseRepository = require('../repositories/purchaseRepository');
const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const log = createLogger('SERVICE', 'PurchaseService');

/**
 * Realiza uma compra: valida itens, verifica estoque de todos os produtos
 * antes de alterar qualquer coisa (tudo ou nada), baixa o estoque e registra a compra.
 */
function create(userId, { items, paymentMethod } = {}) {
  log.info('Iniciando compra', { userId, itemCount: Array.isArray(items) ? items.length : 0, paymentMethod });
  Purchase.validate({ items, paymentMethod });

  const problems = [];
  const resolved = items.map(({ productId, quantity }) => {
    const product = productRepository.findById(productId);
    if (!product) {
      problems.push(`Produto ${productId} não encontrado`);
    } else if (!product.hasStock(quantity)) {
      problems.push(`Estoque insuficiente para "${product.name}" (disponível: ${product.stock}, solicitado: ${quantity})`);
    }
    return { product, quantity };
  });

  if (problems.length) {
    log.warn('Compra recusada', { userId, problems });
    const notFound = problems.some((p) => p.includes('não encontrado'));
    throw new AppError('Não foi possível realizar a compra', notFound ? 404 : 422, problems);
  }

  const purchaseItems = resolved.map(({ product, quantity }) => {
    productRepository.updateStock(product.id, product.stock - quantity);
    return Purchase.buildItem(product, quantity);
  });

  const purchase = purchaseRepository.create({ userId, items: purchaseItems, paymentMethod });
  log.info('Compra realizada com sucesso', { purchaseId: purchase.id, userId, total: purchase.total });
  return purchase;
}

function listByUser(userId) {
  log.info('Listando compras do usuário', { userId });
  return purchaseRepository.findByUserId(userId);
}

function getById(userId, id) {
  const purchase = purchaseRepository.findById(id);
  if (!purchase || purchase.userId !== userId) {
    // Não revela a existência de compras de outros usuários
    log.warn('Compra não encontrada para o usuário', { userId, purchaseId: id, exists: Boolean(purchase) });
    throw new AppError('Compra não encontrada', 404);
  }
  return purchase;
}

/** Cancela uma compra do usuário e devolve os itens ao estoque. */
function cancel(userId, id) {
  log.info('Cancelando compra', { userId, purchaseId: id });
  const purchase = getById(userId, id);
  if (purchase.status === Purchase.STATUS.CANCELLED) {
    log.warn('Compra já estava cancelada', { purchaseId: id });
    throw new AppError('Compra já está cancelada', 409);
  }

  purchase.items.forEach(({ productId, quantity }) => {
    const product = productRepository.findById(productId);
    if (product) {
      productRepository.updateStock(productId, product.stock + quantity);
    } else {
      log.warn('Produto da compra não existe mais; estoque não devolvido', { productId, purchaseId: id });
    }
  });

  const updated = purchaseRepository.updateStatus(id, Purchase.STATUS.CANCELLED);
  log.info('Compra cancelada', { purchaseId: id });
  return updated;
}

module.exports = { create, listByUser, getById, cancel };
