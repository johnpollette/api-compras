const fs = require('fs');
const path = require('path');
const config = require('../config');

const LEVELS = { debug: 10, info: 20, warn: 30, error: 40 };
const COLORS = { debug: '\x1b[90m', info: '\x1b[36m', warn: '\x1b[33m', error: '\x1b[31m' };
const RESET = '\x1b[0m';

const minLevel = LEVELS[config.log.level] ?? LEVELS.debug;
const logDir = path.resolve(process.cwd(), config.log.dir);
const logFile = path.join(logDir, 'app.log');

if (config.log.toFile) {
  fs.mkdirSync(logDir, { recursive: true });
}

function serializeMeta(meta) {
  if (!meta) return undefined;
  if (meta instanceof Error) {
    return { name: meta.name, message: meta.message, stack: meta.stack };
  }
  const out = {};
  for (const [key, value] of Object.entries(meta)) {
    out[key] = value instanceof Error
      ? { name: value.name, message: value.message, stack: value.stack }
      : value;
  }
  return out;
}

function write(level, layer, message, meta) {
  if (LEVELS[level] < minLevel) return;

  const entry = {
    timestamp: new Date().toISOString(),
    level: level.toUpperCase(),
    layer,
    message,
    ...(meta ? { meta: serializeMeta(meta) } : {}),
  };

  const metaText = entry.meta ? ` ${JSON.stringify(entry.meta)}` : '';
  const line = `${entry.timestamp} [${entry.level}] [${layer}] ${message}${metaText}`;
  const stream = level === 'error' ? process.stderr : process.stdout;
  stream.write(`${COLORS[level]}${line}${RESET}\n`);

  if (config.log.toFile) {
    fs.appendFile(logFile, `${JSON.stringify(entry)}\n`, () => {});
  }
}

/**
 * Cria um logger associado a uma camada da aplicação
 * (SERVER, CONTROLLER, MIDDLEWARE, SERVICE, MODEL, REPOSITORY, DATABASE).
 * Uso: const log = createLogger('SERVICE', 'PurchaseService');
 */
function createLogger(layer, component) {
  const tag = component ? `${layer}:${component}` : layer;
  return {
    debug: (msg, meta) => write('debug', tag, msg, meta),
    info: (msg, meta) => write('info', tag, msg, meta),
    warn: (msg, meta) => write('warn', tag, msg, meta),
    error: (msg, meta) => write('error', tag, msg, meta),
  };
}

module.exports = { createLogger };
