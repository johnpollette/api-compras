const { expect } = require('chai');
const { api } = require('../helpers/api');
const { expectSchema } = require('../helpers/schema');

describe('Health', () => {
  describe('GET /health', () => {
    it('200 - API saudável respeita o JSON Schema', async () => {
      const res = await api().get('/health');

      expect(res.status).to.equal(200);
      expectSchema(res, 'GET', '/health', 200);
    });

    // Exige o banco em memória indisponível: não há como provocar sem alterar a aplicação.
    it.skip('503 - API com problemas respeita o JSON Schema');
  });
});
