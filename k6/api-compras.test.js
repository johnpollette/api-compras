/**
 * Teste de performance do fluxo principal (respostas 2XX) de todas as operações da API de Compras.
 *
 * Carga: 50 VUs, ramp up de 5s, depois carga sustentada (DURACAO, padrão 30s).
 * Threshold: p(95) < 200 ms no geral e em cada operação.
 *
 * Cada iteração usa um usuário e um produto próprios, para que as compras
 * não esgotem o estoque e a listagem de compras não cresça indefinidamente.
 */
import { group, sleep } from 'k6';
import { buildOptions } from './helpers/config.js';
import { health } from './helpers/health.js';
import { emailUnico, register, login, me } from './helpers/auth.js';
import { listProducts, getProduct, createProduct, updateProduct, deleteProduct } from './helpers/products.js';
import { createPurchase, listPurchases, getPurchase, cancelPurchase } from './helpers/purchases.js';

export const options = buildOptions();

export default function () {
  let token;
  let productId;
  let purchaseId;

  group('Health', () => {
    health();
  });

  group('Auth', () => {
    const email = emailUnico();
    register(email);
    token = login(email);
    me(token);
  });

  if (!token) return;

  group('Products', () => {
    listProducts();
    productId = createProduct(token, {
      name: `Produto K6 ${__VU}-${__ITER}`,
      description: 'Criado pelo teste de performance',
      price: 10.5,
      stock: 1000,
    });
    if (!productId) return;
    getProduct(productId);
    updateProduct(token, productId, { price: 11.9 });
  });

  if (!productId) return;

  group('Purchases', () => {
    purchaseId = createPurchase(token, {
      items: [{ productId, quantity: 1 }],
      paymentMethod: 'PIX',
    });
    listPurchases(token);
    if (!purchaseId) return;
    getPurchase(token, purchaseId);
    cancelPurchase(token, purchaseId);
  });

  group('Limpeza', () => {
    deleteProduct(token, productId);
  });

  sleep(1);
}
