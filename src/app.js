const express = require('express');
const requestLogger = require('./middlewares/requestLogger');
const { notFound, errorHandler } = require('./middlewares/errorHandler');
const healthController = require('./controllers/healthController');
const docsController = require('./controllers/docsController');
const authController = require('./controllers/authController');
const productController = require('./controllers/productController');
const purchaseController = require('./controllers/purchaseController');
const { createLogger } = require('./utils/logger');

const log = createLogger('SERVER', 'App');

/**
 * Monta a aplicação Express. As rotas e verbos são definidos
 * dentro de cada controller; aqui apenas plugamos os controllers.
 */
function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.use(requestLogger); // antes do parser, para que erros de JSON também tenham requestId
  app.use(express.json({ limit: '100kb' }));

  app.get('/', (req, res) => {
    res.json({ name: 'API de Compras', docs: '/api-docs', health: '/health' });
  });

  const controllers = { healthController, docsController, authController, productController, purchaseController };
  Object.entries(controllers).forEach(([name, router]) => {
    app.use(router);
    log.debug('Controller registrado', { controller: name });
  });

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

module.exports = createApp;
