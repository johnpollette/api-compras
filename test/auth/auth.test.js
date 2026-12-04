const { expect } = require('chai');
const { api, bearer } = require('../helpers/api');
const { login } = require('../helpers/auth');
const { expectSchema } = require('../helpers/schema');
const { unique } = require('../helpers/data');
const data = require('./auth.data.json');

describe('Auth', () => {
  describe('POST /auth/register', () => {
    it('201 - cadastro de usuário novo respeita o JSON Schema', async () => {
      const res = await api().post('/auth/register').send(unique(data.registerValido));

      expect(res.status).to.equal(201);
      expectSchema(res, 'POST', '/auth/register', 201);
    });

    it('400 - cadastro sem campo obrigatório respeita o JSON Schema', async () => {
      const res = await api().post('/auth/register').send(unique(data.registerSemSenha));

      expect(res.status).to.equal(400);
      expectSchema(res, 'POST', '/auth/register', 400);
    });

    it('409 - cadastro com e-mail já existente respeita o JSON Schema', async () => {
      const res = await api().post('/auth/register').send(data.registerEmailExistente);

      expect(res.status).to.equal(409);
      expectSchema(res, 'POST', '/auth/register', 409);
    });
  });

  describe('POST /auth/login', () => {
    it('200 - login com credenciais válidas respeita o JSON Schema', async () => {
      const res = await api().post('/auth/login').send({
        email: process.env.USER_EMAIL,
        password: process.env.USER_PASSWORD,
      });

      expect(res.status).to.equal(200);
      expectSchema(res, 'POST', '/auth/login', 200);
    });

    it('400 - login sem senha respeita o JSON Schema', async () => {
      const res = await api().post('/auth/login').send(data.loginSemSenha);

      expect(res.status).to.equal(400);
      expectSchema(res, 'POST', '/auth/login', 400);
    });

    it('401 - login com senha errada respeita o JSON Schema', async () => {
      const res = await api().post('/auth/login').send(data.loginSenhaErrada);

      expect(res.status).to.equal(401);
      expectSchema(res, 'POST', '/auth/login', 401);
    });
  });

  describe('GET /auth/me', () => {
    let token;

    before(async () => {
      token = await login();
    });

    it('200 - usuário autenticado respeita o JSON Schema', async () => {
      const res = await api().get('/auth/me').set(bearer(token));

      expect(res.status).to.equal(200);
      expectSchema(res, 'GET', '/auth/me', 200);
    });

    it('401 - requisição sem token respeita o JSON Schema', async () => {
      const res = await api().get('/auth/me');

      expect(res.status).to.equal(401);
      expectSchema(res, 'GET', '/auth/me', 401);
    });
  });
});
