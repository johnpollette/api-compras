import { request, bearer, json } from './http.js';

/** POST /purchases (201) — realiza a compra e devolve o id. */
export function createPurchase(token, purchase) {
  const res = request('POST', '/purchases', {
    operacao: 'POST /purchases',
    body: purchase,
    headers: bearer(token),
    status: 201,
  });
  return json(res, 'id');
}

/** GET /purchases (200) — compras do usuário autenticado. */
export function listPurchases(token) {
  return request('GET', '/purchases', { operacao: 'GET /purchases', headers: bearer(token) });
}

/** GET /purchases/{id} (200) */
export function getPurchase(token, id) {
  return request('GET', `/purchases/${id}`, { operacao: 'GET /purchases/id', headers: bearer(token) });
}

/** PATCH /purchases/{id}/cancel (200) — devolve os itens ao estoque. */
export function cancelPurchase(token, id) {
  return request('PATCH', `/purchases/${id}/cancel`, {
    operacao: 'PATCH /purchases/id/cancel',
    headers: bearer(token),
  });
}
