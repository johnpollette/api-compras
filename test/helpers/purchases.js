const { api, bearer } = require('./api');

/** Realiza uma compra e devolve o corpo da resposta (com id). */
async function createPurchase(token, purchase) {
  const res = await api().post('/purchases').set(bearer(token)).send(purchase);
  if (res.status !== 201) throw new Error(`Falha ao criar compra: status ${res.status}`);
  return res.body;
}

/** Cancela uma compra, devolvendo os itens ao estoque (ignora se já estiver cancelada). */
async function cancelPurchase(token, id) {
  await api().patch(`/purchases/${id}/cancel`).set(bearer(token));
}

module.exports = { createPurchase, cancelPurchase };
