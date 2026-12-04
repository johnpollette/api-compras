const bcrypt = require('bcryptjs');
const userRepository = require('../repositories/userRepository');
const productRepository = require('../repositories/productRepository');
const purchaseRepository = require('../repositories/purchaseRepository');
const Purchase = require('../models/Purchase');
const db = require('./inMemoryDb');
const { createLogger } = require('../utils/logger');

const log = createLogger('DATABASE', 'Seed');

const TEST_USERS = [
  { name: 'Ana Souza', email: 'ana@compras.com', password: 'senha123' },
  { name: 'Bruno Lima', email: 'bruno@compras.com', password: 'senha123' },
  { name: 'Carla Mendes', email: 'carla@compras.com', password: 'senha123' },
];

const TEST_PRODUCTS = [
  { name: 'Arroz Integral 1kg', description: 'Arroz integral tipo 1', price: 8.9, stock: 100 },
  { name: 'Feijão Carioca 1kg', description: 'Feijão carioca tipo 1', price: 7.5, stock: 80 },
  { name: 'Café Torrado 500g', description: 'Café torrado e moído', price: 18.9, stock: 50 },
  { name: 'Leite Integral 1L', description: 'Leite UHT integral', price: 5.49, stock: 120 },
  { name: 'Azeite Extra Virgem 500ml', description: 'Azeite de oliva extra virgem', price: 32.9, stock: 30 },
  { name: 'Detergente 500ml', description: 'Detergente líquido neutro', price: 2.99, stock: 200 },
  { name: 'Papel Higiênico 12un', description: 'Folha dupla', price: 21.9, stock: 40 },
  { name: 'Chocolate ao Leite 90g', description: 'Barra de chocolate ao leite', price: 6.5, stock: 0 },
];

// Compras de teste: [índice do usuário, [[índice do produto, quantidade]], pagamento]
const TEST_PURCHASES = [
  [0, [[0, 2], [1, 1], [3, 6]], 'PIX'],
  [0, [[2, 1], [4, 1]], 'CREDIT_CARD'],
  [1, [[5, 3], [6, 1]], 'DEBIT_CARD'],
];

function seed() {
  db.reset();

  const users = TEST_USERS.map((u) =>
    userRepository.create({ name: u.name, email: u.email, passwordHash: bcrypt.hashSync(u.password, 8) })
  );
  const products = TEST_PRODUCTS.map((p) => productRepository.create(p));

  TEST_PURCHASES.forEach(([userIndex, items, paymentMethod]) => {
    const purchaseItems = items.map(([productIndex, quantity]) => {
      const product = products[productIndex];
      productRepository.updateStock(product.id, product.stock - quantity);
      return Purchase.buildItem(product, quantity);
    });
    purchaseRepository.create({ userId: users[userIndex].id, items: purchaseItems, paymentMethod });
  });

  log.info('Dados de teste carregados', db.stats());
}

module.exports = { seed, TEST_USERS };
