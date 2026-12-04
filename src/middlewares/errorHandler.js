const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const log = createLogger('MIDDLEWARE', 'ErrorHandler');

/** Responde 404 para rotas não registradas. */
function notFound(req, res, next) {
  next(new AppError(`Rota não encontrada: ${req.method} ${req.originalUrl}`, 404));
}

/** Converte erros em respostas JSON padronizadas e registra-os no log. */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // JSON malformado no corpo da requisição
  if (err.type === 'entity.parse.failed') {
    log.warn('JSON inválido no corpo da requisição', { requestId: req.id });
    return res.status(400).json({ error: 'JSON inválido no corpo da requisição', requestId: req.id });
  }

  if (err instanceof AppError) {
    log.warn('Erro de negócio', { requestId: req.id, status: err.statusCode, message: err.message, details: err.details });
    return res.status(err.statusCode).json({
      error: err.message,
      ...(err.details ? { details: err.details } : {}),
      requestId: req.id,
    });
  }

  log.error('Erro inesperado', { requestId: req.id, method: req.method, url: req.originalUrl, error: err });
  return res.status(500).json({ error: 'Erro interno do servidor', requestId: req.id });
}

module.exports = { notFound, errorHandler };
