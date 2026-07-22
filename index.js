/*
 * dias-uteis-br
 * Calcula a quantidade de dias úteis entre duas datas no contexto do Brasil,
 * considerando feriados nacionais fixos e móveis (baseados na Páscoa).
 *
 * Feriados nacionais (Lei 662/1949, Lei 6.802/1980, Lei 9.093/1995, Lei 10.607/2002):
 *   01/01  Confraternização Universal
 *   Sexta-feira Santa (móvel)
 *   21/04  Tiradentes
 *   01/05  Dia do Trabalho
 *   Corpus Christi (móvel) — ponto facultativo federal, incluído por convenção
 *   07/09  Independência
 *   12/10  Nossa Senhora Aparecida
 *   02/11  Finados
 *   15/11  Proclamação da República
 *   20/11  Consciência Negra (feriado nacional desde a Lei 14.759/2023)
 *   25/12  Natal
 *
 * O Carnaval (segunda e terça) e a Quarta-feira de Cinzas são pontos
 * facultativos, não feriados nacionais. Ficam disponíveis via opção.
 */

const { pascoa } = require('./pascoa.js');

const UM_DIA_MS = 24 * 60 * 60 * 1000;

/** Cria um Date "puro" à meia-noite local, sem componente de horas. */
function dataPura(ano, mes, dia) {
  const d = new Date(ano, mes, dia);
  d.setHours(0, 0, 0, 0);
  return d;
}

/** Normaliza qualquer Date para meia-noite local. */
function normalizar(data) {
  return dataPura(data.getFullYear(), data.getMonth(), data.getDate());
}

function ehDateValido(data) {
  return Object.prototype.toString.call(data) === '[object Date]' && !isNaN(data);
}

function adicionarDias(data, dias) {
  return normalizar(new Date(data.getTime() + dias * UM_DIA_MS));
}

function subtrairDias(data, dias) {
  return adicionarDias(data, -dias);
}

/** Chave AAAA-MM-DD estável (independe de fuso) para comparar datas. */
function chaveData(data) {
  const a = data.getFullYear();
  const m = String(data.getMonth() + 1).padStart(2, '0');
  const d = String(data.getDate()).padStart(2, '0');
  return `${a}-${m}-${d}`;
}

/**
 * Feriados nacionais fixos de um ano.
 * @returns {Date[]}
 */
function feriadosFixos(ano) {
  // [mês (0-11), dia]
  const datas = [
    [0, 1],   // 01/01 Confraternização Universal
    [3, 21],  // 21/04 Tiradentes
    [4, 1],   // 01/05 Dia do Trabalho
    [8, 7],   // 07/09 Independência
    [9, 12],  // 12/10 Aparecida
    [10, 2],  // 02/11 Finados
    [10, 15], // 15/11 Proclamação da República
    [10, 20], // 20/11 Consciência Negra
    [11, 25], // 25/12 Natal
  ];
  return datas.map(([mes, dia]) => dataPura(ano, mes, dia));
}

/**
 * Feriados nacionais móveis de um ano (derivados da Páscoa).
 * @param {number} ano
 * @param {object} opcoes
 * @param {boolean} [opcoes.incluirCarnaval=false] inclui segunda e terça de Carnaval
 * @param {boolean} [opcoes.incluirQuartaCinzas=false] inclui Quarta-feira de Cinzas
 * @param {boolean} [opcoes.incluirCorpusChristi=true] inclui Corpus Christi
 * @returns {Date[]}
 */
function feriadosMoveis(ano, opcoes = {}) {
  const {
    incluirCarnaval = false,
    incluirQuartaCinzas = false,
    incluirCorpusChristi = true,
  } = opcoes;

  const domingoPascoa = pascoa(ano);
  const lista = [subtrairDias(domingoPascoa, 2)]; // Sexta-feira Santa

  if (incluirCarnaval) {
    lista.push(subtrairDias(domingoPascoa, 48)); // Segunda de Carnaval
    lista.push(subtrairDias(domingoPascoa, 47)); // Terça de Carnaval
  }
  if (incluirQuartaCinzas) {
    lista.push(subtrairDias(domingoPascoa, 46)); // Quarta-feira de Cinzas
  }
  if (incluirCorpusChristi) {
    lista.push(adicionarDias(domingoPascoa, 60)); // Corpus Christi
  }
  return lista;
}

/**
 * Todos os feriados de um ano como Set de chaves AAAA-MM-DD.
 */
function feriadosDoAno(ano, opcoes) {
  const todos = [...feriadosFixos(ano), ...feriadosMoveis(ano, opcoes)];
  return todos.map(chaveData);
}

/** Converte "DD/MM/AAAA" ou Date em Date puro; lança erro se inválido. */
function interpretarData(valor, rotulo) {
  if (valor instanceof Date) {
    if (!ehDateValido(valor)) {
      throw new Error(`${rotulo} não é uma data válida.`);
    }
    return normalizar(valor);
  }

  if (typeof valor === 'string') {
    const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(valor.trim());
    if (!m) {
      throw new Error(`${rotulo} deve estar no formato DD/MM/AAAA ou ser um objeto Date.`);
    }
    const dia = Number(m[1]);
    const mes = Number(m[2]);
    const ano = Number(m[3]);
    const data = dataPura(ano, mes - 1, dia);
    // Valida datas inexistentes (ex.: 31/02/2024 vira 02/03).
    if (data.getDate() !== dia || data.getMonth() !== mes - 1 || data.getFullYear() !== ano) {
      throw new Error(`${rotulo} não é uma data válida: ${valor}`);
    }
    return data;
  }

  throw new TypeError(`${rotulo} deve ser uma string DD/MM/AAAA ou um objeto Date.`);
}

/** Valida e normaliza a lista de feriados extras informados pelo usuário. */
function normalizarFeriadosExtras(feriadosExtras) {
  return feriadosExtras.map((item) => {
    if (item instanceof Date) {
      if (!ehDateValido(item)) throw new Error('Feriado extra inválido.');
      return normalizar(item);
    }
    if (Array.isArray(item)) {
      const [dia, mes, ano] = item;
      if (!Number.isInteger(dia) || dia < 1 || dia > 31) {
        throw new Error(`Dia inválido no feriado extra: ${dia}/${mes}`);
      }
      if (!Number.isInteger(mes) || mes < 1 || mes > 12) {
        throw new Error(`Mês inválido no feriado extra: ${dia}/${mes}`);
      }
      return { dia, mes, ano: Number.isInteger(ano) ? ano : null };
    }
    throw new TypeError('Feriado extra deve ser um Date ou um array [dia, mes] / [dia, mes, ano].');
  });
}

/** Expande feriados extras para um ano específico, retornando chaves. */
function chavesFeriadosExtras(extras, ano) {
  const chaves = [];
  for (const extra of extras) {
    if (extra instanceof Date) {
      if (extra.getFullYear() === ano) chaves.push(chaveData(extra));
    } else if (extra.ano === null || extra.ano === ano) {
      chaves.push(chaveData(dataPura(ano, extra.mes - 1, extra.dia)));
    }
  }
  return chaves;
}

/**
 * Calcula a quantidade de dias úteis entre duas datas (inclusive nas pontas).
 *
 * @param {string|Date} dataInicio  "DD/MM/AAAA" ou Date
 * @param {string|Date} dataFim     "DD/MM/AAAA" ou Date
 * @param {object} [opcoes]
 * @param {Array<[number,number]|[number,number,number]|Date>} [opcoes.feriadosExtras=[]]
 *        feriados adicionais: [dia, mes] (todo ano), [dia, mes, ano] ou Date.
 * @param {boolean} [opcoes.incluirCarnaval=false]
 * @param {boolean} [opcoes.incluirQuartaCinzas=false]
 * @param {boolean} [opcoes.incluirCorpusChristi=true]
 * @returns {number} quantidade de dias úteis
 */
function calcularDiasUteis(dataInicio, dataFim, opcoes = {}) {
  const {
    feriadosExtras = [],
    incluirCarnaval = false,
    incluirQuartaCinzas = false,
    incluirCorpusChristi = true,
  } = opcoes;

  const inicio = interpretarData(dataInicio, 'A data inicial');
  const fim = interpretarData(dataFim, 'A data final');

  if (inicio > fim) {
    throw new Error('A data inicial não pode ser maior que a data final.');
  }

  const opcoesFeriados = { incluirCarnaval, incluirQuartaCinzas, incluirCorpusChristi };
  const extras = normalizarFeriadosExtras(feriadosExtras);

  // Monta o conjunto de feriados apenas para os anos do intervalo.
  const feriados = new Set();
  for (let ano = inicio.getFullYear(); ano <= fim.getFullYear(); ano++) {
    feriadosDoAno(ano, opcoesFeriados).forEach((c) => feriados.add(c));
    chavesFeriadosExtras(extras, ano).forEach((c) => feriados.add(c));
  }

  let diasUteis = 0;
  for (let atual = inicio; atual <= fim; atual = adicionarDias(atual, 1)) {
    const diaSemana = atual.getDay(); // 0 = domingo, 6 = sábado (horário local)
    const ehFimDeSemana = diaSemana === 0 || diaSemana === 6;
    if (!ehFimDeSemana && !feriados.has(chaveData(atual))) {
      diasUteis++;
    }
  }

  return diasUteis;
}

/** Retorna a lista de feriados nacionais (Date) de um ano. */
function listarFeriados(ano, opcoes = {}) {
  const lista = [...feriadosFixos(ano), ...feriadosMoveis(ano, opcoes)];
  return lista.sort((a, b) => a - b);
}

/** Indica se uma data é dia útil no Brasil. */
function ehDiaUtil(data, opcoes = {}) {
  return calcularDiasUteis(data, data, opcoes) === 1;
}

module.exports = {
  calcularDiasUteis,
  listarFeriados,
  ehDiaUtil,
  pascoa,
};
