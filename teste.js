const { calcularDiasUteis, listarFeriados, ehDiaUtil, pascoa } = require('./index.js');

let ok = 0, fail = 0;
function eq(nome, got, exp) {
  const pass = JSON.stringify(got) === JSON.stringify(exp);
  console.log(`${pass ? 'PASS' : 'FALL'} ${nome}: obtido=${got} esperado=${exp}`);
  pass ? ok++ : fail++;
}
function throws(nome, fn) {
  try { fn(); console.log(`FALL ${nome}: deveria lançar erro`); fail++; }
  catch { console.log(`PASS ${nome}`); ok++; }
}

// Páscoa conhecida
eq('Páscoa 2024', pascoa(2024).toDateString(), new Date(2024,2,31).toDateString());
eq('Páscoa 2025', pascoa(2025).toDateString(), new Date(2025,3,20).toDateString());
eq('Páscoa 2049 (caso especial)', pascoa(2049).toDateString(), new Date(2049,3,18).toDateString());

// Uma semana útil normal (seg a sex)
eq('06/01 a 10/01/2025 (seg-sex)', calcularDiasUteis('06/01/2025','10/01/2025'), 5);
// Um único dia útil
eq('mesmo dia útil (qua)', calcularDiasUteis('08/01/2025','08/01/2025'), 1);
// Fim de semana
eq('sábado a domingo', calcularDiasUteis('11/01/2025','12/01/2025'), 0);
// Natal no meio
eq('22/12 a 26/12/2025 (25 é feriado)', calcularDiasUteis('22/12/2025','26/12/2025'), 4);
// Ano inteiro 2025
eq('ano 2025 completo', calcularDiasUteis('01/01/2025','31/12/2025'), 254);
// Intervalo entre anos
eq('30/12/2024 a 02/01/2025', calcularDiasUteis('30/12/2024','02/01/2025'), 3);
// Com Date object
eq('Date objects', calcularDiasUteis(new Date(2025,0,6), new Date(2025,0,10)), 5);
// Corpus Christi 2025 (19/06/2025, quinta) deve ser feriado
eq('inclui Corpus Christi', calcularDiasUteis('16/06/2025','20/06/2025'), 4);
// Sem Corpus Christi
eq('sem Corpus Christi', calcularDiasUteis('16/06/2025','20/06/2025',{incluirCorpusChristi:false}), 5);
// Carnaval 2025: 03 e 04/03 (seg/ter)
eq('com Carnaval', calcularDiasUteis('03/03/2025','07/03/2025',{incluirCarnaval:true}), 3);
// Feriado extra recorrente
eq('feriado extra [dia,mes]', calcularDiasUteis('08/01/2025','08/01/2025',{feriadosExtras:[[8,1]]}), 0);


eq('24/07 a 27/07/2026', calcularDiasUteis('24/07/2026','27/07/2026'), 2);

// ehDiaUtil
eq('ehDiaUtil natal', ehDiaUtil('25/12/2025'), false);
eq('ehDiaUtil terça normal', ehDiaUtil('07/01/2025'), true);

// Erros
throws('data inválida 31/02', () => calcularDiasUteis('31/02/2025','01/03/2025'));
throws('formato errado', () => calcularDiasUteis('2025-01-01','2025-01-02'));
throws('início > fim', () => calcularDiasUteis('10/01/2025','01/01/2025'));

console.log(`\n=== ${ok} passaram, ${fail} falharam ===`);
console.log('Feriados 2025:', listarFeriados(2025).map(d=>d.toLocaleDateString('pt-BR')).join(', '));

