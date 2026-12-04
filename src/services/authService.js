const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config');
const User = require('../models/User');
const userRepository = require('../repositories/userRepository');
const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const log = createLogger('SERVICE', 'AuthService');

function generateToken(user) {
  return jwt.sign({ sub: user.id, email: user.email, name: user.name }, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn,
  });
}

async function register({ name, email, password }) {
  log.info('Iniciando cadastro de usuário', { email });
  User.validateRegistration({ name, email, password });

  if (userRepository.findByEmail(email)) {
    log.warn('Cadastro recusado: email já cadastrado', { email });
    throw new AppError('Email já cadastrado', 409);
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = userRepository.create({ name: name.trim(), email: email.trim(), passwordHash });
  log.info('Usuário cadastrado com sucesso', { userId: user.id });
  return user;
}

async function login({ email, password }) {
  log.info('Tentativa de login', { email });
  User.validateLogin({ email, password });

  const user = userRepository.findByEmail(email);
  const valid = user ? await bcrypt.compare(password, user.passwordHash) : false;
  if (!valid) {
    log.warn('Login recusado: credenciais inválidas', { email });
    throw new AppError('Email ou senha inválidos', 401);
  }

  const token = generateToken(user);
  log.info('Login realizado com sucesso', { userId: user.id });
  return { token, tokenType: 'Bearer', expiresIn: config.jwt.expiresIn, user };
}

/** Valida um token JWT e retorna o usuário correspondente. */
function verifyToken(token) {
  let payload;
  try {
    payload = jwt.verify(token, config.jwt.secret);
  } catch (err) {
    log.warn('Token JWT inválido', { reason: err.message });
    const message = err.name === 'TokenExpiredError' ? 'Token expirado' : 'Token inválido';
    throw new AppError(message, 401);
  }

  const user = userRepository.findById(payload.sub);
  if (!user) {
    log.warn('Token válido, mas usuário não existe mais', { userId: payload.sub });
    throw new AppError('Usuário do token não encontrado', 401);
  }
  return user;
}

module.exports = { register, login, verifyToken };
