const { api } = require('./api');

/**
 * Faz login e devolve o token JWT.
 * Sem argumentos, usa o usuário de teste definido no .env (USER_EMAIL / USER_PASSWORD).
 */
async function login(email = process.env.USER_EMAIL, password = process.env.USER_PASSWORD) {
  const res = await api().post('/auth/login').send({ email, password });
  if (res.status !== 200 || !res.body.token) {
    throw new Error(`Falha no login de ${email}: status ${res.status}`);
  }
  return res.body.token;
}

module.exports = { login };
