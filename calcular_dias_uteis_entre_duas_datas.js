/// FONTE : https://blog.dbins.com.br/calculando-a-diferenca-de-dias-uteis-entre-duas-datas-utilizando-javascript
/*

a Lei 10.607/2002, que dispõe sobre os feriados nacionais, alterou o art. 1º da Lei nº 662/1949, 
concomitante com a Lei 6.802/1980, estabelecendo que sejam feriados nacionais os dias:

1º de janeiro → (Confraternização Universal - Ano Novo);

Sexta-feira da Paixão → Data móvel (art. 2º da Lei nº 9.093/95)

21 de abril → (Tiradentes);

1º de maio → (Dia do Trabalho);

7 de setembro → (Independência do Brasil);

12 de outubro → (Aparecida);

2 de novembro → (Finados);

15 de novembro → (Proclamação da República); e

25 de dezembro → (Natal).

OBS: O dia 20 de novembro, Dia da Consciência Negra, é feriado em muitos estados.
 
*/

const { pascoa } = require('./pascoa.js')

function feriadosFixos(ano) {
    var resultados = [];
    //  Array de datas no formato mês/dia.
    //  O primeiro mes é 0 e o último mês é 11
    var datas = [[0, 1], [3, 21], [4, 1], [8, 7], [9, 12], [10, 2], [10, 15], [10, 20], [11, 25]];
    for (z = 0; z < datas.length; z++) {
        resultados.push(new Date(ano, datas[z][0], datas[z][1]).getTime());
    }
    return resultados;
}

function adicionarDiasAData(dataInformada, dias) {
    var fator = 24 * 60 * 60 * 1000;
    var novaData = new Date(dataInformada.getTime() + dias * fator);
    novaData.setHours(0, 0, 0, 0);
    return novaData;
}

function subtrairDiasDaData(dataInformada, dias) {
    var fator = 24 * 60 * 60 * 1000;
    var novaData = new Date(dataInformada.getTime() - dias * fator);
    novaData.setHours(0, 0, 0, 0);
    return novaData;
}

function dataEhValida(date) {
    return (
        Object.prototype.toString.call(date) === '[object Date]' && !isNaN(date)
    );
}

function calcularDiasUteisEntreDuasDatas(dataDeInicio, dataDeFim, ...outrosFeriados) {

    const moment = require('moment')

    let numeroDeDiasUteis = 0;
    let dataAtual

    let diaInicio
    let mesInicio
    let anoInicio

    let diaFim
    let mesFim
    let anoFim


    if (Object.prototype.toString.call(dataDeInicio) === '[object Date]') {
        dataAtual = dataDeInicio
        diaInicio = dataAtual.getDate()
        mesInicio = dataAtual.getMonth()
        anoInicio = dataAtual.getFullYear()
        dataAtual = new Date(anoInicio, mesInicio, diaInicio + 1);
        if (!dataEhValida(dataAtual)) {
            throw new Error('data inicial não é válida')
        }
    }
    else {
        if (!moment(dataDeInicio, "DD/MM/YYYY", true).isValid()) {
            throw new Error('data inicial não é válida')
        }
        let arr1 = dataDeInicio.split('/');
        dataAtual = new Date(arr1[2], arr1[1] - 1, arr1[0]);
        // console.log('data inicial STRING: ' + dataAtual)
    }
    
    
    if (Object.prototype.toString.call(dataDeFim) === '[object Date]') {
        diaFim = dataDeFim.getDate()
        mesFim = dataDeFim.getMonth()
        anoFim = dataDeFim.getFullYear()
        //console.log(dataDeFim)
        //console.log("FIM: ", diaFim, mesFim, anoFim)
        dataDeFim = new Date(anoFim, mesFim, diaFim + 1);
        //console.log(dataDeFim.getUTCDay())
        // console.log('objeto data FINAL')
        // dataAtual = dataDeFim
        // dataAtual.setDate(dataAtual.getDate()+2);
        if (!dataEhValida(dataDeFim)) {
            throw new Error('data final não é válida')
        }
    } else {
        
        if (!moment(dataDeFim, "DD/MM/YYYY", true).isValid()) {
            throw new Error('data final não é válida')
        }
        let arr2 = dataDeFim.split('/');
        dataDeFim = new Date(arr2[2], arr2[1] - 1, arr2[0]);
        // console.log('data final STRING: ' + dataDeFim)
    }

    if (dataAtual > dataDeFim) {
        throw new Error('data inicial não pode ser maior que a data final')
    }

    let anoInicial = dataAtual.getFullYear();
    let anoFinal = dataDeFim.getFullYear();
    let ano = anoInicial;
    let feriados = [];

    for (x = ano; x <= anoFinal; x++) {
        // O primeiro mês é 0 e o último mês é 11

        // Feriados fixos :
        feriados = feriados.concat(feriadosFixos(ano));
        data_pascoa = pascoa(ano);
        // Feriados variáveis de acordo com a data da Pascoa: 
        feriados.push(data_pascoa.getTime());                           // Páscoa
        feriados.push(subtrairDiasDaData(data_pascoa, 48).getTime());   // Segunda gorda
        feriados.push(subtrairDiasDaData(data_pascoa, 47).getTime());   // Terça de carnaval
        feriados.push(subtrairDiasDaData(data_pascoa, 46).getTime());   // Quarta de cinzas
        feriados.push(subtrairDiasDaData(data_pascoa, 2).getTime());    // Sexta-feira santa
        feriados.push(adicionarDiasAData(data_pascoa, 60).getTime());   // Quinta Corpus Christi

        // outros feriados
        outrosFeriados.forEach(([dia, mes]) => {
            if (dia < 1 || dia > 31 ) throw new Error(`Você informou um dia inválido para o feriado ${dia}/${mes}`)
            if (mes < 1 || mes > 12 ) throw new Error(`Você informou um mês inválido para o feriado ${dia}/${mes}`)
            outroFeriado = new Date(ano, mes-1, dia)
            feriados.push(outroFeriado.getTime())
        })

        ano++;
    }

    while (dataAtual <= dataDeFim) {
        // if (dataAtual.getDay() !== 0 && dataAtual.getDay() !== 6) {
        if (dataAtual.getUTCDay() !== 0 && dataAtual.getUTCDay() !== 6) {
            if (!feriados.includes(dataAtual.getTime())) {
                numeroDeDiasUteis++;
            }
        }
        dataAtual = adicionarDiasAData(dataAtual, 1);
    }

    return numeroDeDiasUteis;

}

module.exports = {
    calcularDiasUteisEntreDuasDatas
}

