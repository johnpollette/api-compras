const Product = require('../models/Product');
const productRepository = require('../repositories/productRepository');
const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const log = createLogger('SERVICE', 'ProductService');

function list({ name } = {}) {
  log.info('Listando produtos', { name: name || null });
  return productRepository.findAll({ name });
}

function getById(id) {
  const product = productRepository.findById(id);
  if (!product) {
    log.warn('Produto não encontrado', { id });
    throw new AppError('Produto não encontrado', 404);
  }
  return product;
}

function create(data) {
  log.info('Criando produto', { name: data && data.name });
  Product.validate(data);
  const product = productRepository.create({
    name: data.name.trim(),
    description: data.description,
    price: data.price,
    stock: data.stock,
  });
  log.info('Produto criado', { id: product.id });
  return product;
}

function update(id, data) {
  log.info('Atualizando produto', { id });
  getById(id);
  Product.validate(data, true);

  const allowed = ['name', 'description', 'price', 'stock'];
  const changes = Object.fromEntries(Object.entries(data || {}).filter(([k]) => allowed.includes(k)));
  if (Object.keys(changes).length === 0) {
    throw new AppError(`Informe ao menos um campo para atualizar: ${allowed.join(', ')}`, 400);
  }
  if (changes.name) changes.name = changes.name.trim();

  const product = productRepository.update(id, changes);
  log.info('Produto atualizado', { id });
  return product;
}

function remove(id) {
  log.info('Removendo produto', { id });
  getById(id);
  productRepository.remove(id);
  log.info('Produto removido', { id });
}

module.exports = { list, getById, create, update, remove };
