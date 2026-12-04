const AppError = require('./AppError');

/** Converte um parâmetro de rota em ID inteiro positivo ou lança 400. */
module.exports = function parseId(value, label = 'id') {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(`${label} deve ser um inteiro positivo`, 400);
  }
  return id;
};
