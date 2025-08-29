// components/BisectionGraph.tsx
import React from 'react';
import Plot from 'react-plotly.js';
import { muestrearFuncion } from '../ts/bisection';

interface GraphProps {
  funcion: string;
  a: number;
  b: number;
  height?: number;
  width?: number;
}

const BisectionGraph: React.FC<GraphProps> = ({ funcion, a, b, height = 260, width = 420 }) => {
  let xVals: number[] = [];
  let yVals: number[] = [];
  let errorMsg: string | null = null;

  // Intentar muestrear; si falla, no romper el render
  try {
    const { x, y } = muestrearFuncion(funcion, a, b, 300);
    // Filtrar valores no finitos para evitar glitches en Plotly
    const pairs = x.map((xi, i) => ({ x: xi, y: y[i] }))
                   .filter(p => Number.isFinite(p.x) && Number.isFinite(p.y));
    xVals = pairs.map(p => p.x);
    yVals = pairs.map(p => p.y);
    if (xVals.length < 2) {
      errorMsg = 'No hay suficientes puntos válidos para graficar en este intervalo.';
    }
  } catch (e: any) {
    errorMsg = e?.message || 'No se pudo graficar la función en el intervalo dado.';
  }

  const hasData = xVals.length >= 2;
  const data: any[] = [];

  if (hasData) {
    data.push({
      x: xVals,
      y: yVals,
      type: 'scatter',
      mode: 'lines',
      name: `f(x) = ${funcion}`,
    });

    // Eje X (y=0) solo si hay datos y el rango tiene sentido
    data.push({
      x: [xVals[0], xVals[xVals.length - 1]],
      y: [0, 0],
      type: 'scatter',
      mode: 'lines',
      name: 'y = 0',
      hoverinfo: 'skip',
    });
  }

  return (
    <Plot
      data={data}
      layout={{
        width,
        height,
        title: 'Gráfica de f(x)',
        xaxis: { title: 'x' },
        yaxis: { title: 'f(x)' },
        margin: { l: 40, r: 10, t: 40, b: 40 },
        // Si hubo error o no hay datos, mostramos una nota visual sin romper el plot
        annotations: errorMsg
          ? [{
              text: errorMsg,
              x: 0.5,
              y: 0.5,
              xref: 'paper',
              yref: 'paper',
              showarrow: false,
              align: 'center',
              bordercolor: 'rgba(0,0,0,0.2)',
              borderwidth: 1,
              bgcolor: 'rgba(255,255,255,0.9)',
              font: { size: 12 }
            }]
          : [],
      }}
      config={{ responsive: true }}
    />
  );
};

export default BisectionGraph;
