const request = require('supertest');

const baseUrl = process.env.BASE_URL;
if (!baseUrl) {
  throw new Error('BASE_URL não definida. Configure o arquivo .env na raiz do projeto.');
}

/** Cliente HTTP apontando para a API definida em BASE_URL (.env). */
const api = () => request(baseUrl);

/** Header de autorização no formato Bearer. */
const bearer = (token) => ({ Authorization: `Bearer ${token}` });

module.exports = { api, bearer };
