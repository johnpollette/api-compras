const { Router } = require('express');
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('../docs/swagger.json');
const { createLogger } = require('../utils/logger');

const log = createLogger('CONTROLLER', 'DocsController');
const router = Router();

// GET /api-docs.json - especificação OpenAPI em JSON
router.get('/api-docs.json', (req, res) => {
  log.debug('GET /api-docs.json', { requestId: req.id });
  res.status(200).json(swaggerDocument);
});

// GET /api-docs - interface Swagger UI
router.use('/api-docs', swaggerUi.serve);
router.get('/api-docs', swaggerUi.setup(swaggerDocument, { customSiteTitle: 'API de Compras - Swagger' }));

module.exports = router;
