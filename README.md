# dias-uteis-br

Calcula a quantidade de **dias úteis** entre duas datas no contexto do **Brasil**, considerando feriados nacionais fixos e móveis (baseados na Páscoa).

## Instalação

```bash
npm install dias-uteis-br
```

## Uso

```js
const { calcularDiasUteis, listarFeriados, ehDiaUtil, pascoa } = require('dias-uteis-br');

// Datas como string DD/MM/AAAA ou objeto Date. As duas pontas são inclusivas.
calcularDiasUteis('06/01/2025', '10/01/2025'); // 5

// Verifica se um dia é útil
ehDiaUtil('25/12/2025'); // false (Natal)

// Lista os feriados nacionais de um ano
listarFeriados(2025); // [Date, Date, ...]

// Domingo de Páscoa de um ano
pascoa(2025); // 2025-04-20
```

## Opções

```js
calcularDiasUteis('03/03/2025', '07/03/2025', {
  incluirCarnaval: true,       // segunda e terça de Carnaval (padrão: false)
  incluirQuartaCinzas: true,   // quarta-feira de cinzas (padrão: false)
  incluirCorpusChristi: false, // Corpus Christi (padrão: true)
  feriadosExtras: [
    [8, 12],        // 08/12 todo ano (ex.: feriado municipal recorrente)
    [5, 9, 2025],   // 05/09/2025 apenas
    new Date(2025, 6, 16), // um Date específico
  ],
});
```

## Feriados considerados

Fixos: Confraternização Universal (01/01), Tiradentes (21/04), Dia do Trabalho (01/05), Independência (07/09), Nossa Senhora Aparecida (12/10), Finados (02/11), Proclamação da República (15/11), Consciência Negra (20/11, nacional desde a Lei 14.759/2023) e Natal (25/12).

Móveis: Sexta-feira Santa e Corpus Christi. Carnaval e Quarta-feira de Cinzas são pontos facultativos e ficam desativados por padrão.

## Licença

MIT — sinta-se livre para usar, modificar e distribuir.
