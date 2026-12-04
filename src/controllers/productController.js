const { Router } = require('express');
const productService = require('../services/productService');
const authenticate = require('../middlewares/authMiddleware');
const parseId = require('../utils/parseId');
const { createLogger } = require('../utils/logger');

const log = createLogger('CONTROLLER', 'ProductController');
const router = Router();

// GET /products - lista produtos (filtro opcional ?name=)
router.get('/products', (req, res) => {
  log.debug('GET /products', { requestId: req.id, query: req.query });
  res.status(200).json(productService.list({ name: req.query.name }));
});

// GET /products/:id - detalha um produto
router.get('/products/:id', (req, res) => {
  log.debug('GET /products/:id', { requestId: req.id, id: req.params.id });
  res.status(200).json(productService.getById(parseId(req.params.id)));
});

// POST /products - cadastra produto (autenticado)
router.post('/products', authenticate, (req, res) => {
  log.debug('POST /products', { requestId: req.id, userId: req.user.id });
  res.status(201).json(productService.create(req.body || {}));
});

// PUT /products/:id - atualiza produto (autenticado)
router.put('/products/:id', authenticate, (req, res) => {
  log.debug('PUT /products/:id', { requestId: req.id, userId: req.user.id, id: req.params.id });
  res.status(200).json(productService.update(parseId(req.params.id), req.body || {}));
});

// DELETE /products/:id - remove produto (autenticado)
router.delete('/products/:id', authenticate, (req, res) => {
  log.debug('DELETE /products/:id', { requestId: req.id, userId: req.user.id, id: req.params.id });
  productService.remove(parseId(req.params.id));
  res.status(204).send();
});

module.exports = router;
