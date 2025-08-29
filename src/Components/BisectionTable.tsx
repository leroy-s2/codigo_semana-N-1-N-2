// components/BisectionTable.tsx
import React from 'react';
import type{ PasoBiseccion } from '../ts/bisection';

interface Props {
  pasos: PasoBiseccion[];
  decimals?: number;
}

const BisectionTable: React.FC<Props> = ({ pasos, decimals = 6 }) => {
  const fmt = (v: number) => (isFinite(v) ? v.toFixed(decimals) : '—');

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-xs md:text-sm border">
        <thead>
          <tr className="bg-gray-100">
            <th className="px-2 py-1 border">i</th>
            <th className="px-2 py-1 border">Xℓ</th>
            <th className="px-2 py-1 border">Xu</th>
            <th className="px-2 py-1 border">F(Xℓ)</th>
            <th className="px-2 py-1 border">F(Xu)</th>
            <th className="px-2 py-1 border">Xr</th>
            <th className="px-2 py-1 border">F(Xr)</th>
            <th className="px-2 py-1 border">error (%)</th>
          </tr>
        </thead>
        <tbody>
          {pasos.map(p => (
            <tr key={p.i} className="odd:bg-white even:bg-gray-50">
              <td className="px-2 py-1 border text-center">{p.i}</td>
              <td className="px-2 py-1 border">{fmt(p.xl)}</td>
              <td className="px-2 py-1 border">{fmt(p.xu)}</td>
              <td className="px-2 py-1 border">{fmt(p.fx_l)}</td>
              <td className="px-2 py-1 border">{fmt(p.fx_u)}</td>
              <td className="px-2 py-1 border">{fmt(p.xr)}</td>
              <td className="px-2 py-1 border">{fmt(p.fx_r)}</td>
              <td className="px-2 py-1 border">{fmt(p.error)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default BisectionTable;
