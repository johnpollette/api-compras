const db = require('../database/inMemoryDb');
const Product = require('../models/Product');
const { createLogger } = require('../utils/logger');

const log = createLogger('REPOSITORY', 'ProductRepository');
const products = () => db.table('products').rows;

function create(data) {
  const product = new Product({ ...data, id: db.nextId('products') });
  products().push(product);
  log.debug('Produto inserido', { id: product.id, name: product.name });
  return product;
}

function findAll({ name } = {}) {
  let result = products();
  if (name) {
    const term = String(name).toLowerCase();
    result = result.filter((p) => p.name.toLowerCase().includes(term));
  }
  log.debug('Listagem de produtos', { filter: name || null, count: result.length });
  return [...result];
}

function findById(id) {
  const product = products().find((p) => p.id === id) || null;
  log.debug('Busca de produto por id', { id, found: Boolean(product) });
  return product;
}

function update(id, changes) {
  const product = products().find((p) => p.id === id);
  if (!product) return null;
  Object.assign(product, changes);
  log.debug('Produto atualizado', { id, changes });
  return product;
}

function updateStock(id, newStock) {
  const product = products().find((p) => p.id === id);
  if (!product) return null;
  const previous = product.stock;
  product.stock = newStock;
  log.debug('Estoque atualizado', { id, previous, current: newStock });
  return product;
}

function remove(id) {
  const index = products().findIndex((p) => p.id === id);
  if (index === -1) return false;
  products().splice(index, 1);
  log.debug('Produto removido', { id });
  return true;
}

module.exports = { create, findAll, findById, update, updateStock, remove };
