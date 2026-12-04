const crypto = require('crypto');
const { createLogger } = require('../utils/logger');

const log = createLogger('MIDDLEWARE', 'RequestLogger');

/**
 * Gera um requestId para correlacionar logs, devolve-o no header X-Request-Id
 * e registra início e fim de cada requisição com status e duração.
 */
function requestLogger(req, res, next) {
  req.id = req.headers['x-request-id'] || crypto.randomUUID();
  res.setHeader('X-Request-Id', req.id);
  const start = process.hrtime.bigint();

  log.debug('Requisição recebida', { requestId: req.id, method: req.method, url: req.originalUrl, ip: req.ip });

  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - start) / 1e6;
    const meta = {
      requestId: req.id,
      method: req.method,
      url: req.originalUrl,
      status: res.statusCode,
      durationMs: Math.round(durationMs * 100) / 100,
      userId: req.user ? req.user.id : undefined,
    };
    if (res.statusCode >= 500) log.error('Requisição finalizada', meta);
    else if (res.statusCode >= 400) log.warn('Requisição finalizada', meta);
    else log.info('Requisição finalizada', meta);
  });

  next();
}

module.exports = requestLogger;
