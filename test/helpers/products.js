const { api, bearer } = require('./api');

/** Cria um produto e devolve o corpo da resposta (com id). */
async function createProduct(token, product) {
  const res = await api().post('/products').set(bearer(token)).send(product);
  if (res.status !== 201) throw new Error(`Falha ao criar produto: status ${res.status}`);
  return res.body;
}

/** Remove um produto (ignora se já tiver sido removido). */
async function deleteProduct(token, id) {
  await api().delete(`/products/${id}`).set(bearer(token));
}

module.exports = { createProduct, deleteProduct };
