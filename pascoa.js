/*
 * Cálculo do Domingo de Páscoa pelo algoritmo de Gauss/Butcher (Meeus).
 * Válido no calendário gregoriano (>= 1583).
 * Retorna um objeto Date "puro" (meia-noite, horário local).
 */

function pascoa(ano) {
  if (!Number.isInteger(ano)) {
    throw new TypeError('O ano deve ser um número inteiro.');
  }

  const C = Math.floor(ano / 100);
  const N = ano % 19;
  const K = Math.floor((C - 17) / 25);

  let I = C - Math.floor(C / 4) - Math.floor((C - K) / 3) + 19 * N + 15;
  I = I % 30;
  I = I - Math.floor(I / 28) *
    (1 - Math.floor(I / 28) * Math.floor(29 / (I + 1)) * Math.floor((21 - N) / 11));

  let J = ano + Math.floor(ano / 4) + I + 2 - C + Math.floor(C / 4);
  J = J % 7;

  const L = I - J;
  const mes = 3 + Math.floor((L + 40) / 44);
  const dia = L + 28 - 31 * Math.floor(mes / 4);

  return new Date(ano, mes - 1, dia);
}

module.exports = { pascoa };
