const authService = require('../services/authService');
const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const log = createLogger('MIDDLEWARE', 'Auth');

/** Exige um header "Authorization: Bearer <token>" válido e popula req.user. */
function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    log.warn('Requisição sem token Bearer', { requestId: req.id, url: req.originalUrl });
    return next(new AppError('Token de autenticação não informado. Use o header Authorization: Bearer <token>', 401));
  }

  try {
    req.user = authService.verifyToken(token);
    log.debug('Usuário autenticado', { requestId: req.id, userId: req.user.id });
    return next();
  } catch (err) {
    return next(err);
  }
}

module.exports = authenticate;
