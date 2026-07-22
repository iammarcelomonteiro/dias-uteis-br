export interface OpcoesFeriados {
  incluirCarnaval?: boolean;
  incluirQuartaCinzas?: boolean;
  incluirCorpusChristi?: boolean;
}

export type FeriadoExtra =
  | [dia: number, mes: number]
  | [dia: number, mes: number, ano: number]
  | Date;

export interface OpcoesCalculo extends OpcoesFeriados {
  feriadosExtras?: FeriadoExtra[];
}

export function calcularDiasUteis(
  dataInicio: string | Date,
  dataFim: string | Date,
  opcoes?: OpcoesCalculo
): number;

export function listarFeriados(ano: number, opcoes?: OpcoesFeriados): Date[];

export function ehDiaUtil(data: string | Date, opcoes?: OpcoesCalculo): boolean;

export function pascoa(ano: number): Date;
