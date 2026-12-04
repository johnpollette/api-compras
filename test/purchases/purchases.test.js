const { expect } = require('chai');
const { api, bearer } = require('../helpers/api');
const { login } = require('../helpers/auth');
const { expectSchema } = require('../helpers/schema');
const { createPurchase, cancelPurchase } = require('../helpers/purchases');
const data = require('./purchases.data.json');

describe('Purchases', () => {
  let token;
  const criadas = [];

  before(async () => {
    token = await login();
  });

  // Cancela as compras criadas pelos testes para devolver o estoque.
  after(async () => {
    for (const id of criadas) await cancelPurchase(token, id);
  });

  describe('GET /purchases', () => {
    it('200 - lista de compras respeita o JSON Schema', async () => {
      const res = await api().get('/purchases').set(bearer(token));

      expect(res.status).to.equal(200);
      expectSchema(res, 'GET', '/purchases', 200);
    });

    it('401 - lista sem token respeita o JSON Schema', async () => {
      const res = await api().get('/purchases');

      expect(res.status).to.equal(401);
      expectSchema(res, 'GET', '/purchases', 401);
    });
  });

  describe('POST /purchases', () => {
    it('201 - compra realizada respeita o JSON Schema', async () => {
      const res = await api().post('/purchases').set(bearer(token)).send(data.compraValida);
      if (res.body && res.body.id) criadas.push(res.body.id);

      expect(res.status).to.equal(201);
      expectSchema(res, 'POST', '/purchases', 201);
    });

    it('400 - compra sem itens respeita o JSON Schema', async () => {
      const res = await api().post('/purchases').set(bearer(token)).send(data.compraSemItens);

      expect(res.status).to.equal(400);
      expectSchema(res, 'POST', '/purchases', 400);
    });

    it('401 - compra sem token respeita o JSON Schema', async () => {
      const res = await api().post('/purchases').send(data.compraValida);

      expect(res.status).to.equal(401);
      expectSchema(res, 'POST', '/purchases', 401);
    });

    it('404 - compra de produto inexistente respeita o JSON Schema', async () => {
      const res = await api().post('/purchases').set(bearer(token)).send(data.compraProdutoInexistente);

      expect(res.status).to.equal(404);
      expectSchema(res, 'POST', '/purchases', 404);
    });

    it('422 - compra sem estoque respeita o JSON Schema', async () => {
      const res = await api().post('/purchases').set(bearer(token)).send(data.compraSemEstoque);

      expect(res.status).to.equal(422);
      expectSchema(res, 'POST', '/purchases', 422);
    });
  });

  describe('GET /purchases/{id}', () => {
    it('200 - compra do usuário respeita o JSON Schema', async () => {
      const res = await api().get(`/purchases/${data.idCompraDoUsuario}`).set(bearer(token));

      expect(res.status).to.equal(200);
      expectSchema(res, 'GET', '/purchases/{id}', 200);
    });

    it('400 - id inválido respeita o JSON Schema', async () => {
      const res = await api().get(`/purchases/${data.idInvalido}`).set(bearer(token));

      expect(res.status).to.equal(400);
      expectSchema(res, 'GET', '/purchases/{id}', 400);
    });

    it('401 - detalhe sem token respeita o JSON Schema', async () => {
      const res = await api().get(`/purchases/${data.idCompraDoUsuario}`);

      expect(res.status).to.equal(401);
      expectSchema(res, 'GET', '/purchases/{id}', 401);
    });

    it('404 - compra inexistente respeita o JSON Schema', async () => {
      const res = await api().get(`/purchases/${data.idInexistente}`).set(bearer(token));

      expect(res.status).to.equal(404);
      expectSchema(res, 'GET', '/purchases/{id}', 404);
    });
  });

  describe('PATCH /purchases/{id}/cancel', () => {
    let compra;

    beforeEach(async () => {
      compra = await createPurchase(token, data.compraValida);
      criadas.push(compra.id);
    });

    it('200 - cancelamento de compra respeita o JSON Schema', async () => {
      const res = await api().patch(`/purchases/${compra.id}/cancel`).set(bearer(token));

      expect(res.status).to.equal(200);
      expectSchema(res, 'PATCH', '/purchases/{id}/cancel', 200);
    });

    it('401 - cancelamento sem token respeita o JSON Schema', async () => {
      const res = await api().patch(`/purchases/${compra.id}/cancel`);

      expect(res.status).to.equal(401);
      expectSchema(res, 'PATCH', '/purchases/{id}/cancel', 401);
    });

    it('404 - cancelamento de compra inexistente respeita o JSON Schema', async () => {
      const res = await api().patch(`/purchases/${data.idInexistente}/cancel`).set(bearer(token));

      expect(res.status).to.equal(404);
      expectSchema(res, 'PATCH', '/purchases/{id}/cancel', 404);
    });

    it('409 - cancelamento de compra já cancelada respeita o JSON Schema', async () => {
      await cancelPurchase(token, compra.id);

      const res = await api().patch(`/purchases/${compra.id}/cancel`).set(bearer(token));

      expect(res.status).to.equal(409);
      expectSchema(res, 'PATCH', '/purchases/{id}/cancel', 409);
    });
  });
});
