const path = require('path');
const Ajv = require('ajv');
const addFormats = require('ajv-formats');
const { expect } = require('chai');

const swagger = require(path.resolve(__dirname, '../../src/docs/swagger.json'));

const ajv = new Ajv({ allErrors: true, strict: false });
addFormats(ajv);

/** Resolve recursivamente os $ref internos (#/components/...) do Swagger. */
function resolveRefs(node) {
  if (Array.isArray(node)) return node.map(resolveRefs);
  if (node && typeof node === 'object') {
    if (node.$ref) {
      const target = node.$ref.replace(/^#\//, '').split('/').reduce((obj, key) => obj[key], swagger);
      return resolveRefs(target);
    }
    return Object.fromEntries(Object.entries(node).map(([k, v]) => [k, resolveRefs(v)]));
  }
  return node;
}

/**
 * Devolve o JSON Schema documentado no Swagger para a resposta de uma operação.
 * Ex.: responseSchema('GET', '/products/{id}', 200)
 */
function responseSchema(method, route, status) {
  const operation = swagger.paths[route] && swagger.paths[route][method.toLowerCase()];
  if (!operation) throw new Error(`Operação ${method} ${route} não existe no Swagger`);
  const response = resolveRefs(operation.responses[String(status)]);
  if (!response) throw new Error(`Status ${status} não documentado para ${method} ${route}`);
  const content = response.content && response.content['application/json'];
  return content ? resolveRefs(content.schema) : null;
}

/**
 * Asserção Chai: o corpo da resposta respeita o JSON Schema do Swagger
 * para a operação e o status informados. Sem schema documentado, o corpo deve vir vazio.
 */
function expectSchema(res, method, route, status) {
  const schema = responseSchema(method, route, status);
  if (!schema) {
    expect(res.text || '', `${method} ${route} ${status} não documenta corpo`).to.equal('');
    return;
  }
  expect(res.headers['content-type'], 'content-type').to.match(/application\/json/);
  const validate = ajv.compile(schema);
  const valid = validate(res.body);
  expect(valid, `Corpo fora do JSON Schema de ${method} ${route} ${status}: ${ajv.errorsText(validate.errors)}`).to.be.true;
}

module.exports = { responseSchema, expectSchema };
