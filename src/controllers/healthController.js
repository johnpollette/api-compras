const { Router } = require('express');
const db = require('../database/inMemoryDb');
const { createLogger } = require('../utils/logger');

const log = createLogger('CONTROLLER', 'HealthController');
const router = Router();

// GET /health - verifica se a API está de pé e saudável
router.get('/health', (req, res) => {
  let database = 'UP';
  let records;
  try {
    records = db.stats();
  } catch (err) {
    database = 'DOWN';
    log.error('Falha ao consultar banco em memória no health check', { error: err });
  }

  const status = database === 'UP' ? 'UP' : 'DOWN';
  const memory = process.memoryUsage();

  log.debug('Health check executado', { requestId: req.id, status });
  res.status(status === 'UP' ? 200 : 503).json({
    status,
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.round(process.uptime()),
    checks: {
      database: { status: database, type: 'in-memory', records },
      memory: {
        rssMb: Math.round(memory.rss / 1024 / 1024),
        heapUsedMb: Math.round(memory.heapUsed / 1024 / 1024),
      },
    },
  });
});

module.exports = router;
