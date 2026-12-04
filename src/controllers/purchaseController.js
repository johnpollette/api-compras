const { Router } = require('express');
const purchaseService = require('../services/purchaseService');
const authenticate = require('../middlewares/authMiddleware');
const parseId = require('../utils/parseId');
const { createLogger } = require('../utils/logger');

const log = createLogger('CONTROLLER', 'PurchaseController');
const router = Router();

// Todas as rotas de compras exigem autenticação
router.use('/purchases', authenticate);

// POST /purchases - realiza uma compra
router.post('/purchases', (req, res) => {
  log.debug('POST /purchases', { requestId: req.id, userId: req.user.id });
  res.status(201).json(purchaseService.create(req.user.id, req.body || {}));
});

// GET /purchases - lista as compras do usuário autenticado
router.get('/purchases', (req, res) => {
  log.debug('GET /purchases', { requestId: req.id, userId: req.user.id });
  res.status(200).json(purchaseService.listByUser(req.user.id));
});

// GET /purchases/:id - detalha uma compra do usuário autenticado
router.get('/purchases/:id', (req, res) => {
  log.debug('GET /purchases/:id', { requestId: req.id, userId: req.user.id, id: req.params.id });
  res.status(200).json(purchaseService.getById(req.user.id, parseId(req.params.id)));
});

// PATCH /purchases/:id/cancel - cancela uma compra e devolve o estoque
router.patch('/purchases/:id/cancel', (req, res) => {
  log.debug('PATCH /purchases/:id/cancel', { requestId: req.id, userId: req.user.id, id: req.params.id });
  res.status(200).json(purchaseService.cancel(req.user.id, parseId(req.params.id)));
});

module.exports = router;
