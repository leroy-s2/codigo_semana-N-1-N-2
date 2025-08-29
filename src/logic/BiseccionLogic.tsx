import React from 'react';
import Plot from 'react-plotly.js';

export type PasoBiseccion = {
  i: number;
  xl: number;
  xu: number;
  fx_l: number;
  fx_u: number;
  xr: number;
  fx_r: number;
  error: number;
};

export interface BisectionResult {
  pasos: PasoBiseccion[];
  xr: number;
}

export function calcularBiseccion(funcion: string, a: number, b: number, errorPermitido: number): BisectionResult {
  const parseFunction = (fnStr: string): ((x: number) => number) =>
    (x: number) => {
      // Reemplaza ^ por ** y x por el valor
      const expr = fnStr.replace(/\^/g, '**').replace(/x/g, `(${x})`);
      try { return eval(expr); } catch { return NaN; }
    };

  const f = parseFunction(funcion);
  let xl = a;
  let xu = b;
  let xr = xl;
  let error = 100;
  let prev_xr = xl;
  let iter = 0;
  const pasosTemp: PasoBiseccion[] = [];

  while (error > errorPermitido && iter < 100) {
    xr = (xl + xu) / 2;
    const fx_l = f(xl);
    const fx_u = f(xu);
    const fx_r = f(xr);

    if (iter > 0) error = Math.abs((xr - prev_xr) / xr) * 100;
    else error = 100;

    pasosTemp.push({
      i: iter + 1,
      xl,
      xu,
      fx_l,
      fx_u,
      xr,
      fx_r,
      error,
    });

    if (fx_l * fx_r < 0) xu = xr;
    else xl = xr;
    prev_xr = xr;
    iter++;
  }

  return { pasos: pasosTemp, xr: xr };
}

interface GraphProps {
  funcion: string;
  a: number;
  b: number;
}

export const BisectionGraph: React.FC<GraphProps> = ({ funcion, a, b }) => {
  const parseFunction = (fnStr: string): ((x: number) => number) =>
    (x: number) => {
      const expr = fnStr.replace(/\^/g, '**').replace(/x/g, `(${x})`);
      try { return eval(expr); } catch { return NaN; }
    };

  const f = parseFunction(funcion);
  const xVals = Array.from({ length: 100 }, (_, i) => a + ((b - a) * i) / 99);
  const yVals = xVals.map(f);

  return (
    <Plot
      data={[
        {
          x: xVals,
          y: yVals,
          type: 'scatter',
          mode: 'lines',
          marker: { color: 'blue' },
          name: funcion,
        },
      ]}
      layout={{
        width: 350,
        height: 250,
        title: 'Gráfica de f(x)',
        xaxis: { title: 'x' },
        yaxis: { title: 'f(x)' },
      }}
    />
  );
};