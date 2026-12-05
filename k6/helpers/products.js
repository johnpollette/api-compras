import { request, bearer, json } from './http.js';

/** GET /products (200) */
export function listProducts() {
  return request('GET', '/products', { operacao: 'GET /products' });
}

/** GET /products/{id} (200) */
export function getProduct(id) {
  return request('GET', `/products/${id}`, { operacao: 'GET /products/id' });
}

/** POST /products (201) — cria o produto e devolve o id. */
export function createProduct(token, product) {
  const res = request('POST', '/products', {
    operacao: 'POST /products',
    body: product,
    headers: bearer(token),
    status: 201,
  });
  return json(res, 'id');
}

/** PUT /products/{id} (200) */
export function updateProduct(token, id, changes) {
  return request('PUT', `/products/${id}`, {
    operacao: 'PUT /products/id',
    body: changes,
    headers: bearer(token),
  });
}

/** DELETE /products/{id} (204) */
export function deleteProduct(token, id) {
  return request('DELETE', `/products/${id}`, {
    operacao: 'DELETE /products/id',
    headers: bearer(token),
    status: 204,
  });
}
