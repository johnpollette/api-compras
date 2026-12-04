const db = require('../database/inMemoryDb');
const User = require('../models/User');
const { createLogger } = require('../utils/logger');

const log = createLogger('REPOSITORY', 'UserRepository');
const users = () => db.table('users').rows;

function create({ name, email, passwordHash }) {
  const user = new User({ id: db.nextId('users'), name, email: email.toLowerCase(), passwordHash });
  users().push(user);
  log.debug('Usuário inserido', { id: user.id, email: user.email });
  return user;
}

function findByEmail(email) {
  const user = users().find((u) => u.email === String(email).toLowerCase()) || null;
  log.debug('Busca de usuário por email', { email, found: Boolean(user) });
  return user;
}

function findById(id) {
  const user = users().find((u) => u.id === id) || null;
  log.debug('Busca de usuário por id', { id, found: Boolean(user) });
  return user;
}

function findAll() {
  log.debug('Listagem de usuários', { count: users().length });
  return [...users()];
}

module.exports = { create, findByEmail, findById, findAll };
