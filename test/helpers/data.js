/**
 * Substitui {{timestamp}} nos valores de texto de um objeto de dados,
 * para gerar valores únicos (ex.: e-mails de cadastro) a cada execução.
 */
function unique(data) {
  const stamp = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
  return JSON.parse(JSON.stringify(data).replace(/\{\{timestamp\}\}/g, stamp));
}

module.exports = { unique };
