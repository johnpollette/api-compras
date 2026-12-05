/**
 * Configurações compartilhadas dos testes de performance.
 * BASE_URL pode ser sobrescrita na linha de comando: k6 run -e BASE_URL=http://host:porta ...
 */
export const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

/** Senha usada pelos usuários criados durante o teste. */
export const SENHA_PADRAO = 'senha123';

/** Critérios definidos pelo client. */
export const USUARIOS_VIRTUAIS = 50;
export const RAMP_UP = '5s';
export const DURACAO_CARGA = __ENV.DURACAO || '30s';
export const LIMITE_P95 = 'p(95)<200';

/** Operações (fluxo principal 2XX) avaliadas individualmente pelo threshold. */
export const OPERACOES = [
  'GET /health',
  'POST /auth/register',
  'POST /auth/login',
  'GET /auth/me',
  'GET /products',
  'GET /products/id',
  'POST /products',
  'PUT /products/id',
  'DELETE /products/id',
  'POST /purchases',
  'GET /purchases',
  'GET /purchases/id',
  'PATCH /purchases/id/cancel',
];

/**
 * Monta as options do K6: ramp up de 5s até 50 VUs, carga sustentada
 * e threshold de p95 < 200 ms no geral e para cada operação (tag "operacao").
 */
export function buildOptions() {
  const thresholds = { http_req_duration: [LIMITE_P95] };
  for (const op of OPERACOES) {
    thresholds[`http_req_duration{operacao:${op}}`] = [LIMITE_P95];
  }

  return {
    stages: [
      { duration: RAMP_UP, target: USUARIOS_VIRTUAIS },
      { duration: DURACAO_CARGA, target: USUARIOS_VIRTUAIS },
    ],
    thresholds,
    summaryTrendStats: ['avg', 'min', 'med', 'max', 'p(90)', 'p(95)'],
  };
}
