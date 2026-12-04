const db = require('../database/inMemoryDb');
const Purchase = require('../models/Purchase');
const { createLogger } = require('../utils/logger');

const log = createLogger('REPOSITORY', 'PurchaseRepository');
const purchases = () => db.table('purchases').rows;

function create({ userId, items, paymentMethod, createdAt }) {
  const purchase = new Purchase({ id: db.nextId('purchases'), userId, items, paymentMethod, createdAt });
  purchases().push(purchase);
  log.debug('Compra inserida', { id: purchase.id, userId, total: purchase.total });
  return purchase;
}

function findByUserId(userId) {
  const result = purchases().filter((p) => p.userId === userId);
  log.debug('Listagem de compras do usuário', { userId, count: result.length });
  return [...result];
}

function findById(id) {
  const purchase = purchases().find((p) => p.id === id) || null;
  log.debug('Busca de compra por id', { id, found: Boolean(purchase) });
  return purchase;
}

function updateStatus(id, status) {
  const purchase = purchases().find((p) => p.id === id);
  if (!purchase) return null;
  purchase.status = status;
  log.debug('Status da compra atualizado', { id, status });
  return purchase;
}

module.exports = { create, findByUserId, findById, updateStatus };
