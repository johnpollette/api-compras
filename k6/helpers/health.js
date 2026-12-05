import { request } from './http.js';

/** GET /health (200) */
export function health() {
  return request('GET', '/health', { operacao: 'GET /health' });
}
