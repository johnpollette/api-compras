import { request, bearer, json } from './http.js';
import { SENHA_PADRAO } from './config.js';

/** Gera um e-mail único por VU/iteração para não colidir no cadastro. */
export function emailUnico() {
  return `k6.vu${__VU}.it${__ITER}.${Date.now()}@teste.com`;
}

/** POST /auth/register (201) — cadastra um usuário e devolve o corpo. */
export function register(email, password = SENHA_PADRAO) {
  const res = request('POST', '/auth/register', {
    operacao: 'POST /auth/register',
    body: { name: 'Usuario K6', email, password },
    status: 201,
  });
  return json(res);
}

/** POST /auth/login (200) — autentica e devolve o token JWT. */
export function login(email, password = SENHA_PADRAO) {
  const res = request('POST', '/auth/login', {
    operacao: 'POST /auth/login',
    body: { email, password },
    status: 200,
  });
  return json(res, 'token');
}

/** GET /auth/me (200) — dados do usuário autenticado. */
export function me(token) {
  return request('GET', '/auth/me', { operacao: 'GET /auth/me', headers: bearer(token) });
}
