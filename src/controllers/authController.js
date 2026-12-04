const { Router } = require('express');
const authService = require('../services/authService');
const authenticate = require('../middlewares/authMiddleware');
const asyncHandler = require('../utils/asyncHandler');
const { createLogger } = require('../utils/logger');

const log = createLogger('CONTROLLER', 'AuthController');
const router = Router();

// POST /auth/register - cadastro de usuário
router.post('/auth/register', asyncHandler(async (req, res) => {
  log.debug('POST /auth/register', { requestId: req.id });
  const user = await authService.register(req.body || {});
  res.status(201).json(user);
}));

// POST /auth/login - login de usuário (retorna token JWT)
router.post('/auth/login', asyncHandler(async (req, res) => {
  log.debug('POST /auth/login', { requestId: req.id });
  const result = await authService.login(req.body || {});
  res.status(200).json(result);
}));

// GET /auth/me - dados do usuário autenticado
router.get('/auth/me', authenticate, (req, res) => {
  log.debug('GET /auth/me', { requestId: req.id, userId: req.user.id });
  res.status(200).json(req.user);
});

module.exports = router;
