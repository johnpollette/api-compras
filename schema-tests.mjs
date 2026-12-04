// Testes de conformidade de JSON Schema (respostas) da API de Compras contra o Swagger.
// Uso: node schema-tests.mjs <swagger.json> <saida.json>
import fs from 'node:fs';

const [, , swaggerPath, outPath] = process.argv;
const spec = JSON.parse(fs.readFileSync(swaggerPath, 'utf8'));
const BASE = 'http://localhost:3000';

// ---------- resolução de $ref ----------
function resolveRef(ref) {
  return ref.replace(/^#\//, '').split('/').reduce((o, k) => o[k], spec);
}
function deref(node) {
  if (Array.isArray(node)) return node.map(deref);
  if (node && typeof node === 'object') {
    if (node.$ref) return deref(resolveRef(node.$ref));
    const out = {};
    for (const [k, v] of Object.entries(node)) out[k] = deref(v);
    return out;
  }
  return node;
}
function expectedSchema(path, method, status) {
  const op = spec.paths[path][method];
  let resp = op.responses[String(status)];
  if (!resp) return { documented: false };
  resp = deref(resp);
  const schema = resp.content?.['application/json']?.schema ?? null;
  return { documented: true, description: resp.description, schema };
}

// ---------- validador (subset OpenAPI 3.0 / JSON Schema usado no swagger) ----------
const DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
function typeOf(v) {
  if (v === null) return 'null';
  if (Array.isArray(v)) return 'array';
  if (typeof v === 'number') return Number.isInteger(v) ? 'integer' : 'number';
  return typeof v;
}
// errors: violações do schema. warnings: divergências de contrato (campos não documentados / ausentes),
// que o JSON Schema tolera (sem "required" e sem "additionalProperties: false"), mas que indicam desalinhamento.
function validate(schema, value, at, errors, warnings) {
  if (!schema) return;
  const t = typeOf(value);
  if (schema.type) {
    const ok = schema.type === t || (schema.type === 'number' && t === 'integer');
    if (!ok) {
      errors.push(`${at}: tipo esperado "${schema.type}", recebido "${t}" (${JSON.stringify(value)})`);
      return;
    }
  }
  if (schema.enum && !schema.enum.includes(value))
    errors.push(`${at}: valor ${JSON.stringify(value)} fora do enum [${schema.enum.join(', ')}]`);
  if (schema.format === 'date-time' && t === 'string' && !DATE_TIME.test(value))
    errors.push(`${at}: "${value}" não está no formato date-time`);
  if (schema.format === 'email' && t === 'string' && !EMAIL.test(value))
    errors.push(`${at}: "${value}" não está no formato email`);
  if (t === 'array' && schema.items)
    value.forEach((v, i) => validate(schema.items, v, `${at}[${i}]`, errors, warnings));
  if (t === 'object' && schema.properties) {
    for (const req of schema.required ?? [])
      if (!(req in value)) errors.push(`${at}: propriedade obrigatória "${req}" ausente`);
    for (const [k, sub] of Object.entries(schema.properties)) {
      if (k in value) validate(sub, value[k], `${at}.${k}`, errors, warnings);
      else if (!(schema.required ?? []).includes(k)) warnings.push(`${at}: propriedade documentada "${k}" ausente na resposta`);
    }
    for (const k of Object.keys(value))
      if (!(k in schema.properties)) {
        if (schema.additionalProperties === false) errors.push(`${at}: propriedade não permitida "${k}"`);
        else warnings.push(`${at}: propriedade "${k}" (${typeOf(value[k])}) não documentada no schema`);
      }
  }
}

// ---------- cliente HTTP ----------
async function call(method, path, { body, token, rawBody } = {}) {
  const headers = {};
  if (body !== undefined || rawBody !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(BASE + path, {
    method,
    headers,
    body: rawBody ?? (body !== undefined ? JSON.stringify(body) : undefined),
  });
  const text = await res.text();
  let json;
  let parseError = null;
  if (text.length) {
    try { json = JSON.parse(text); } catch (e) { parseError = e.message; }
  }
  return { status: res.status, contentType: res.headers.get('content-type'), text, json, parseError, headers };
}

const results = [];
async function test({ id, path, method, expectStatus, req, note }) {
  const url = req.url ?? path;
  const res = await call(method.toUpperCase(), url, req);
  const exp = expectedSchema(path, method, expectStatus);
  const errors = [];
  const warnings = [];

  if (res.status !== expectStatus)
    errors.push(`status recebido ${res.status} difere do status ${expectStatus} alvo deste teste`);
  const actualDoc = expectedSchema(path, method, res.status);
  if (!actualDoc.documented)
    errors.push(`status ${res.status} não está documentado no Swagger para ${method.toUpperCase()} ${path}`);

  // schema usado para validar = o do status efetivamente retornado (se documentado)
  const schemaUsed = actualDoc.documented ? actualDoc.schema : exp.schema;
  if (schemaUsed) {
    if (!res.contentType?.includes('application/json'))
      errors.push(`Content-Type "${res.contentType}" diferente de application/json documentado`);
    if (res.parseError) errors.push(`corpo não é JSON válido: ${res.parseError}`);
    else if (res.json === undefined) errors.push('corpo vazio, mas o Swagger documenta um corpo JSON');
    else validate(schemaUsed, res.json, '$', errors, warnings);
  } else if (actualDoc.documented && res.text.length) {
    errors.push(`Swagger não documenta corpo para ${res.status}, mas a resposta trouxe: ${res.text}`);
  }

  const shownHeaders = { 'Content-Type': (req.body !== undefined || req.rawBody !== undefined) ? 'application/json' : undefined };
  if (req.token) shownHeaders.Authorization = req.tokenLabel ?? 'Bearer <token válido>';
  for (const k of Object.keys(shownHeaders)) if (shownHeaders[k] === undefined) delete shownHeaders[k];

  results.push({
    id,
    operation: `${method.toUpperCase()} ${path}`,
    targetStatus: expectStatus,
    note,
    request: {
      method: method.toUpperCase(),
      url: BASE + url,
      headers: shownHeaders,
      body: req.rawBody ?? req.body,
    },
    expected: { description: exp.description, schema: exp.schema },
    response: { status: res.status, contentType: res.contentType, body: res.json ?? (res.text || null) },
    errors,
    warnings,
    result: errors.length ? 'FALHOU' : warnings.length ? 'PASSOU COM RESSALVAS' : 'PASSOU',
  });
  return res;
}

// ---------- execução ----------
const stamp = Date.now();
const login = await call('POST', '/auth/login', { body: { email: 'ana@compras.com', password: 'senha123' } });
const token = login.json?.token;
if (!token) throw new Error('Não foi possível obter token de Ana: ' + login.text);
const INVALID = 'token-invalido';
const tInv = { token: INVALID, tokenLabel: 'Bearer token-invalido' };

// Health
await test({ id: 'CT01', path: '/health', method: 'get', expectStatus: 200, req: {} });

// Auth register
await test({ id: 'CT02', path: '/auth/register', method: 'post', expectStatus: 201,
  req: { body: { name: 'Usuário Schema', email: `schema.${stamp}@compras.com`, password: 'senha123' } } });
await test({ id: 'CT03', path: '/auth/register', method: 'post', expectStatus: 400,
  req: { body: { name: 'A', email: 'email-invalido', password: '123' } } });
await test({ id: 'CT04', path: '/auth/register', method: 'post', expectStatus: 409,
  req: { body: { name: 'Ana Souza', email: 'ana@compras.com', password: 'senha123' } } });

// Auth login
await test({ id: 'CT05', path: '/auth/login', method: 'post', expectStatus: 200,
  req: { body: { email: 'ana@compras.com', password: 'senha123' } } });
await test({ id: 'CT06', path: '/auth/login', method: 'post', expectStatus: 400,
  req: { body: {} } });
await test({ id: 'CT07', path: '/auth/login', method: 'post', expectStatus: 401,
  req: { body: { email: 'ana@compras.com', password: 'senhaErrada' } } });

// Auth me
await test({ id: 'CT08', path: '/auth/me', method: 'get', expectStatus: 200, req: { token } });
await test({ id: 'CT09', path: '/auth/me', method: 'get', expectStatus: 401, req: { ...tInv } });

// Products
await test({ id: 'CT10', path: '/products', method: 'get', expectStatus: 200, req: {} });
const created = await test({ id: 'CT11', path: '/products', method: 'post', expectStatus: 201,
  req: { token, body: { name: 'Produto Schema', description: 'Criado no teste de schema', price: 15.5, stock: 10 } } });
const newProdId = created.json?.id;
await test({ id: 'CT12', path: '/products', method: 'post', expectStatus: 400,
  req: { token, body: { name: 'X', price: -1, stock: -1 } } });
await test({ id: 'CT13', path: '/products', method: 'post', expectStatus: 401,
  req: { ...tInv, body: { name: 'Produto Sem Auth', price: 10, stock: 1 } } });

await test({ id: 'CT14', path: '/products/{id}', method: 'get', expectStatus: 200, req: { url: '/products/1' } });
await test({ id: 'CT15', path: '/products/{id}', method: 'get', expectStatus: 400, req: { url: '/products/abc' } });
await test({ id: 'CT16', path: '/products/{id}', method: 'get', expectStatus: 404, req: { url: '/products/999999' } });

await test({ id: 'CT17', path: '/products/{id}', method: 'put', expectStatus: 200,
  req: { url: `/products/${newProdId}`, token, body: { price: 16.9 } } });
await test({ id: 'CT18', path: '/products/{id}', method: 'put', expectStatus: 400,
  req: { url: `/products/${newProdId}`, token, body: { price: -5 } } });
await test({ id: 'CT19', path: '/products/{id}', method: 'put', expectStatus: 401,
  req: { url: `/products/${newProdId}`, ...tInv, body: { price: 16.9 } } });
await test({ id: 'CT20', path: '/products/{id}', method: 'put', expectStatus: 404,
  req: { url: '/products/999999', token, body: { price: 16.9 } } });

await test({ id: 'CT21', path: '/products/{id}', method: 'delete', expectStatus: 401,
  req: { url: `/products/${newProdId}`, ...tInv } });
await test({ id: 'CT22', path: '/products/{id}', method: 'delete', expectStatus: 204,
  req: { url: `/products/${newProdId}`, token } });
await test({ id: 'CT23', path: '/products/{id}', method: 'delete', expectStatus: 404,
  req: { url: '/products/999999', token } });

// Purchases
const purchase = await test({ id: 'CT24', path: '/purchases', method: 'post', expectStatus: 201,
  req: { token, body: { items: [{ productId: 1, quantity: 1 }, { productId: 3, quantity: 1 }], paymentMethod: 'PIX' } } });
const newPurchaseId = purchase.json?.id;
await test({ id: 'CT25', path: '/purchases', method: 'post', expectStatus: 400,
  req: { token, body: { items: [], paymentMethod: 'DINHEIRO' } } });
await test({ id: 'CT26', path: '/purchases', method: 'post', expectStatus: 401,
  req: { ...tInv, body: { items: [{ productId: 1, quantity: 1 }], paymentMethod: 'PIX' } } });
await test({ id: 'CT27', path: '/purchases', method: 'post', expectStatus: 404,
  req: { token, body: { items: [{ productId: 999999, quantity: 1 }], paymentMethod: 'PIX' } } });
await test({ id: 'CT28', path: '/purchases', method: 'post', expectStatus: 422,
  req: { token, body: { items: [{ productId: 8, quantity: 1 }], paymentMethod: 'PIX' } } });

await test({ id: 'CT29', path: '/purchases', method: 'get', expectStatus: 200, req: { token } });
await test({ id: 'CT30', path: '/purchases', method: 'get', expectStatus: 401, req: { ...tInv } });

await test({ id: 'CT31', path: '/purchases/{id}', method: 'get', expectStatus: 200, req: { url: '/purchases/1', token } });
await test({ id: 'CT32', path: '/purchases/{id}', method: 'get', expectStatus: 400, req: { url: '/purchases/abc', token } });
await test({ id: 'CT33', path: '/purchases/{id}', method: 'get', expectStatus: 401, req: { url: '/purchases/1', ...tInv } });
await test({ id: 'CT34', path: '/purchases/{id}', method: 'get', expectStatus: 404, req: { url: '/purchases/999999', token } });

await test({ id: 'CT35', path: '/purchases/{id}/cancel', method: 'patch', expectStatus: 200,
  req: { url: `/purchases/${newPurchaseId}/cancel`, token } });
await test({ id: 'CT36', path: '/purchases/{id}/cancel', method: 'patch', expectStatus: 401,
  req: { url: `/purchases/${newPurchaseId}/cancel`, ...tInv } });
await test({ id: 'CT37', path: '/purchases/{id}/cancel', method: 'patch', expectStatus: 404,
  req: { url: '/purchases/999999/cancel', token } });
await test({ id: 'CT38', path: '/purchases/{id}/cancel', method: 'patch', expectStatus: 409,
  req: { url: `/purchases/${newPurchaseId}/cancel`, token } });

fs.writeFileSync(outPath, JSON.stringify(results, null, 2));
for (const r of results)
  console.log(`${r.id} ${r.operation} [alvo ${r.targetStatus} / recebido ${r.response.status}] ${r.result}` +
    (r.errors.length ? `\n   E: ${r.errors.join('\n   E: ')}` : '') +
    (r.warnings.length ? `\n   W: ${r.warnings.join('\n   W: ')}` : ''));
