const { createLogger } = require('../utils/logger');

const log = createLogger('DATABASE', 'InMemoryDb');

/**
 * Banco de dados em memória. Cada "tabela" é um array com um contador
 * de IDs autoincrementais. Os dados são perdidos ao reiniciar a aplicação.
 */
const db = {
  users: { rows: [], nextId: 1 },
  products: { rows: [], nextId: 1 },
  purchases: { rows: [], nextId: 1 },
};

function table(name) {
  const t = db[name];
  if (!t) {
    log.error('Tabela inexistente', { table: name });
    throw new Error(`Tabela inexistente: ${name}`);
  }
  return t;
}

function nextId(name) {
  const t = table(name);
  return t.nextId++;
}

function reset() {
  Object.values(db).forEach((t) => {
    t.rows.length = 0;
    t.nextId = 1;
  });
  log.info('Banco de dados em memória reiniciado');
}

function stats() {
  return Object.fromEntries(Object.entries(db).map(([name, t]) => [name, t.rows.length]));
}

module.exports = { table, nextId, reset, stats };
