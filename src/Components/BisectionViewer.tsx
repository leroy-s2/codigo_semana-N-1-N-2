// components/BisectionViewer.tsx
import React, { useMemo } from 'react';
import { calcularBiseccion } from '../ts/bisection';
import BisectionGraph from './BisectionGraph';
import BisectionTable from './BisectionTable';

interface ViewerProps {
  funcion: string;
  a: number;
  b: number;
  errorPermitido: number; // en %
}

const BisectionViewer: React.FC<ViewerProps> = ({ funcion, a, b, errorPermitido }) => {
  const { pasos, xr } = useMemo(() => {
    return calcularBiseccion(funcion, a, b, errorPermitido);
  }, [funcion, a, b, errorPermitido]);

  return (
    <div className="space-y-4">
      <BisectionGraph funcion={funcion} a={a} b={b} />
      <div className="bg-blue-50 border border-blue-200 p-3 rounded">
        <p className="text-sm">Raíz aproximada (Xr): <span className="font-semibold">{xr}</span></p>
        <p className="text-xs text-gray-600">Criterio: error relativo porcentual ≤ {errorPermitido}%</p>
      </div>
      <BisectionTable pasos={pasos} />
    </div>
  );
};

export default BisectionViewer;
