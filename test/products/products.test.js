const { expect } = require('chai');
const { api, bearer } = require('../helpers/api');
const { login } = require('../helpers/auth');
const { expectSchema } = require('../helpers/schema');
const { createProduct, deleteProduct } = require('../helpers/products');
const data = require('./products.data.json');

describe('Products', () => {
  let token;
  const criados = [];

  before(async () => {
    token = await login();
  });

  // Remove os produtos criados pelos testes para não deixar sujeira no banco.
  after(async () => {
    for (const id of criados) await deleteProduct(token, id);
  });

  describe('GET /products', () => {
    it('200 - lista de produtos respeita o JSON Schema', async () => {
      const res = await api().get('/products');

      expect(res.status).to.equal(200);
      expectSchema(res, 'GET', '/products', 200);
    });
  });

  describe('POST /products', () => {
    it('201 - cadastro de produto respeita o JSON Schema', async () => {
      const res = await api().post('/products').set(bearer(token)).send(data.produtoValido);
      if (res.body && res.body.id) criados.push(res.body.id);

      expect(res.status).to.equal(201);
      expectSchema(res, 'POST', '/products', 201);
    });

    it('400 - cadastro sem nome respeita o JSON Schema', async () => {
      const res = await api().post('/products').set(bearer(token)).send(data.produtoSemNome);

      expect(res.status).to.equal(400);
      expectSchema(res, 'POST', '/products', 400);
    });

    it('401 - cadastro sem token respeita o JSON Schema', async () => {
      const res = await api().post('/products').send(data.produtoValido);

      expect(res.status).to.equal(401);
      expectSchema(res, 'POST', '/products', 401);
    });
  });

  describe('GET /products/{id}', () => {
    it('200 - produto existente respeita o JSON Schema', async () => {
      const res = await api().get(`/products/${data.idExistente}`);

      expect(res.status).to.equal(200);
      expectSchema(res, 'GET', '/products/{id}', 200);
    });

    it('400 - id inválido respeita o JSON Schema', async () => {
      const res = await api().get(`/products/${data.idInvalido}`);

      expect(res.status).to.equal(400);
      expectSchema(res, 'GET', '/products/{id}', 400);
    });

    it('404 - produto inexistente respeita o JSON Schema', async () => {
      const res = await api().get(`/products/${data.idInexistente}`);

      expect(res.status).to.equal(404);
      expectSchema(res, 'GET', '/products/{id}', 404);
    });
  });

  describe('PUT /products/{id}', () => {
    let produto;

    before(async () => {
      produto = await createProduct(token, data.produtoValido);
      criados.push(produto.id);
    });

    it('200 - atualização de produto respeita o JSON Schema', async () => {
      const res = await api().put(`/products/${produto.id}`).set(bearer(token)).send(data.atualizacaoValida);

      expect(res.status).to.equal(200);
      expectSchema(res, 'PUT', '/products/{id}', 200);
    });

    it('400 - atualização sem campos respeita o JSON Schema', async () => {
      const res = await api().put(`/products/${produto.id}`).set(bearer(token)).send(data.atualizacaoVazia);

      expect(res.status).to.equal(400);
      expectSchema(res, 'PUT', '/products/{id}', 400);
    });

    it('401 - atualização sem token respeita o JSON Schema', async () => {
      const res = await api().put(`/products/${produto.id}`).send(data.atualizacaoValida);

      expect(res.status).to.equal(401);
      expectSchema(res, 'PUT', '/products/{id}', 401);
    });

    it('404 - atualização de produto inexistente respeita o JSON Schema', async () => {
      const res = await api().put(`/products/${data.idInexistente}`).set(bearer(token)).send(data.atualizacaoValida);

      expect(res.status).to.equal(404);
      expectSchema(res, 'PUT', '/products/{id}', 404);
    });
  });

  describe('DELETE /products/{id}', () => {
    let produto;

    before(async () => {
      produto = await createProduct(token, data.produtoValido);
      criados.push(produto.id);
    });

    it('204 - remoção de produto não retorna corpo', async () => {
      const res = await api().delete(`/products/${produto.id}`).set(bearer(token));

      expect(res.status).to.equal(204);
      expectSchema(res, 'DELETE', '/products/{id}', 204);
    });

    it('401 - remoção sem token respeita o JSON Schema', async () => {
      const res = await api().delete(`/products/${produto.id}`);

      expect(res.status).to.equal(401);
      expectSchema(res, 'DELETE', '/products/{id}', 401);
    });

    it('404 - remoção de produto inexistente respeita o JSON Schema', async () => {
      const res = await api().delete(`/products/${data.idInexistente}`).set(bearer(token));

      expect(res.status).to.equal(404);
      expectSchema(res, 'DELETE', '/products/{id}', 404);
    });
  });
});
