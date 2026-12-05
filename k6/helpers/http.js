import http from 'k6/http';
import { check } from 'k6';
import { BASE_URL } from './config.js';

/** Header de autorização no formato Bearer. */
export const bearer = (token) => ({ Authorization: `Bearer ${token}` });

/**
 * Executa uma requisição tagueada com a operação e verifica o status esperado.
 * A tag "operacao" agrupa as métricas (ex.: GET /products/id) e alimenta os thresholds.
 */
export function request(method, path, { operacao, body, headers = {}, status = 200 }) {
  const params = {
    headers: { 'Content-Type': 'application/json', ...headers },
    tags: { operacao, name: operacao },
  };
  const payload = body === undefined ? null : JSON.stringify(body);
  const res = http.request(method, `${BASE_URL}${path}`, payload, params);

  check(res, { [`${operacao} - status ${status}`]: (r) => r.status === status });
  return res;
}

/** Lê um campo do corpo JSON sem quebrar o teste se a resposta não for JSON. */
export function json(res, campo) {
  try {
    return res.json(campo);
  } catch (e) {
    return undefined;
  }
}
