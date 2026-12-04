const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const log = createLogger('MODEL', 'User');
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

class User {
  constructor({ id, name, email, passwordHash, createdAt }) {
    this.id = id;
    this.name = name;
    this.email = email;
    this.passwordHash = passwordHash;
    this.createdAt = createdAt || new Date().toISOString();
  }

  /** Valida os dados de entrada de cadastro. Lança AppError(400) se inválido. */
  static validateRegistration({ name, email, password } = {}) {
    const errors = [];
    if (typeof name !== 'string' || name.trim().length < 2) {
      errors.push('name é obrigatório e deve ter ao menos 2 caracteres');
    }
    if (typeof email !== 'string' || !EMAIL_REGEX.test(email)) {
      errors.push('email é obrigatório e deve ser válido');
    }
    if (typeof password !== 'string' || password.length < 6) {
      errors.push('password é obrigatório e deve ter ao menos 6 caracteres');
    }
    if (errors.length) {
      log.warn('Dados de cadastro inválidos', { errors });
      throw new AppError('Dados de cadastro inválidos', 400, errors);
    }
  }

  static validateLogin({ email, password } = {}) {
    if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
      log.warn('Dados de login inválidos');
      throw new AppError('email e password são obrigatórios', 400);
    }
  }

  /** Representação pública (sem hash de senha). */
  toJSON() {
    return { id: this.id, name: this.name, email: this.email, createdAt: this.createdAt };
  }
}

module.exports = User;
