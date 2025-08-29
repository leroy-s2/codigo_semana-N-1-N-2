export interface ErrorResults {
  errorAbsoluto: number;
  errorRelativo: number | null;
  errorPorcentual: number | null;
}

export interface SistemaResults {
  numElementos: number;
  elementoMayor: string;
  elementoMenor: string;
  sistema: string;
}

export interface ErrorCalculation {
  type: 'error';
  entryId: string;
  valorVerdadero: number;
  valorAproximado: number;
  resultados: ErrorResults;
  timestamp: string;
}

export interface FloatingPointCalculation {
  type: 'floating-point';
  entryId: string;
  beta: number;
  t: number;
  m: number;
  M: number;
  resultados: SistemaResults;
  timestamp: string;
}

export interface PasoBiseccion {
  i: number;
  xl: number;
  xu: number;
  fx_l: number;
  fx_u: number;
  xr: number;
  fx_r: number;
  error: number;
}

export interface BisectionCalculation {
  type: 'bisection';
  entryId: string;
  funcion: string;
  a: number;
  b: number;
  errorPermitido: number;
  pasos: PasoBiseccion[];
  xr: number;
  timestamp: string;
}

export type Calculation = ErrorCalculation | FloatingPointCalculation | BisectionCalculation;