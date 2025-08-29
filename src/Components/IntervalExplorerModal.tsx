import React, { useMemo, useState } from 'react';
import Plot from 'react-plotly.js';
import { crearFuncion } from '../ts/bisection';

type Candidate = { a: number; b: number; fa: number; fb: number };

interface IntervalExplorerModalProps {
  open: boolean;
  funcion: string;
  onClose: () => void;
}

const IntervalExplorerModal: React.FC<IntervalExplorerModalProps> = ({ open, funcion, onClose }) => {
  const [minStr, setMinStr] = useState<string>('-10');
  const [maxStr, setMaxStr] = useState<string>('10');
  const [stepsStr, setStepsStr] = useState<string>('400');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { x, y, cand } = useMemo(() => {
    const out = { x: [] as number[], y: [] as number[], cand: [] as Candidate[] };
    setErrorMsg(null);
    try {
      const f = crearFuncion(funcion);
      const min = parseFloat(minStr);
      const max = parseFloat(maxStr);
      const steps = Math.max(10, parseInt(stepsStr, 10) || 400);
      if (!isFinite(min) || !isFinite(max) || min >= max) {
        throw new Error('Rango inválido: asegúrate de que min < max.');
      }
      const xs = Array.from({ length: steps + 1 }, (_, k) => min + ((max - min) * k) / steps);
      const ys = xs.map((xi) => f(xi));
      out.x = xs; out.y = ys;

      for (let i = 0; i < xs.length - 1; i++) {
        const a = xs[i], b = xs[i + 1];
        const fa = ys[i], fb = ys[i + 1];
        if (!isFinite(fa) || !isFinite(fb)) continue;
        if (fa === 0) { out.cand.push({ a, b: a, fa, fb: 0 }); continue; }
        if (fa * fb < 0) out.cand.push({ a, b, fa, fb });
      }
    } catch (e: any) {
      setErrorMsg(e?.message ?? 'No se pudo analizar la función.');
    }
    return out;
  }, [funcion, minStr, maxStr, stepsStr]);

  if (!open) return null;

  const copy = async (text: string) => {
    try { await navigator.clipboard.writeText(text); } catch {}
  };

  return (
    <div className="fixed inset-0 z-50">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      {/* Modal card */}
      <div className="absolute inset-x-0 top-12 mx-auto w-[min(900px,95vw)] bg-white rounded-xl shadow-2xl p-5">
        <div className="flex items-start justify-between">
          <h3 className="text-lg font-semibold text-stone-800">Explorar intervalos — f(x) = {funcion}</h3>
          <button className="text-stone-500 hover:text-stone-700 text-xl" onClick={onClose} aria-label="Cerrar">×</button>
        </div>

        <div className="mt-4 grid md:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs text-gray-600 mb-1">Mínimo</label>
            <input type="number" step="any" value={minStr} onChange={e => setMinStr(e.target.value)} className="w-full px-2 py-1 text-sm border rounded" />
          </div>
          <div>
            <label className="block text-xs text-gray-600 mb-1">Máximo</label>
            <input type="number" step="any" value={maxStr} onChange={e => setMaxStr(e.target.value)} className="w-full px-2 py-1 text-sm border rounded" />
          </div>
          <div>
            <label className="block text-xs text-gray-600 mb-1">Steps</label>
            <input type="number" min={10} step={1} value={stepsStr} onChange={e => setStepsStr(e.target.value)} className="w-full px-2 py-1 text-sm border rounded" />
          </div>
        </div>

        {errorMsg && (
          <div className="mt-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded p-2">{errorMsg}</div>
        )}

        {/* Plot */}
        <div className="mt-4">
          <Plot
            data={[
              { x, y, type: 'scatter', mode: 'lines', name: 'f(x)' },
              { x: [x[0], x[x.length - 1]], y: [0, 0], type: 'scatter', mode: 'lines', name: 'y=0' },
            ]}
            layout={{
              width: 820, height: 360,
              margin: { l: 40, r: 10, t: 20, b: 40 },
              xaxis: { title: 'x' }, yaxis: { title: 'f(x)' },
            }}
            config={{ responsive: true }}
          />
        </div>

        {/* Candidates */}
        <div className="mt-4">
          <h4 className="text-sm font-semibold text-stone-800 mb-2">Intervalos con cambio de signo</h4>
          {cand.length === 0 ? (
            <p className="text-sm text-stone-600">No se halló ningún intervalo. Amplía el rango o sube los pasos.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-xs md:text-sm text-left border">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="px-2 py-1 border">#</th>
                    <th className="px-2 py-1 border">a</th>
                    <th className="px-2 py-1 border">b</th>
                    <th className="px-2 py-1 border">f(a)</th>
                    <th className="px-2 py-1 border">f(b)</th>
                    <th className="px-2 py-1 border">Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {cand.map((c, idx) => (
                    <tr key={`${c.a}-${c.b}-${idx}`} className="odd:bg-white even:bg-gray-50">
                      <td className="px-2 py-1 border">{idx + 1}</td>
                      <td className="px-2 py-1 border">{c.a}</td>
                      <td className="px-2 py-1 border">{c.b}</td>
                      <td className="px-2 py-1 border">{c.fa}</td>
                      <td className="px-2 py-1 border">{c.fb}</td>
                      <td className="px-2 py-1 border">
                        <button
                          className="px-2 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700"
                          onClick={() => copy(`a=${c.a}, b=${c.b}`)}
                        >
                          Copiar a/b
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="text-xs text-gray-500 mt-2">
                Copia un intervalo y pégalo en tu formulario de bisección. (No modificamos tu Sidebar automáticamente.)
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default IntervalExplorerModal;
