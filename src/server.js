const config = require('./config');
const createApp = require('./app');
const { seed } = require('./database/seed');
const { createLogger } = require('./utils/logger');

const log = createLogger('SERVER', 'Bootstrap');

process.on('unhandledRejection', (reason) => {
  log.error('Promise rejeitada sem tratamento', { error: reason instanceof Error ? reason : { reason } });
});

process.on('uncaughtException', (err) => {
  log.error('Exceção não capturada; encerrando processo', { error: err });
  process.exit(1);
});

seed();

const app = createApp();
const server = app.listen(config.port, () => {
  log.info(`API de Compras rodando em http://localhost:${config.port}`);
  log.info(`Swagger disponível em http://localhost:${config.port}/api-docs`);
  log.info(`Health check em http://localhost:${config.port}/health`);
});

server.on('error', (err) => {
  log.error('Falha ao iniciar o servidor HTTP', { error: err, port: config.port });
  process.exit(1);
});

function shutdown(signal) {
  log.info('Sinal recebido; encerrando servidor', { signal });
  server.close(() => {
    log.info('Servidor encerrado');
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 5000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
