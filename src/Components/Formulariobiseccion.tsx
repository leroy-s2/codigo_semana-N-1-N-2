// components/FormularioBiseccion.tsx
import React, { useRef, useState } from 'react';

interface Props {
  funcion: string;
  a: string;
  b: string;
  error: string;
  onChange: (field: string, value: string) => void;
  onSubmit: () => void;
  canSubmit: boolean;
}

type SymbolItem = {
  label: string;          // Lo que ve el usuario
  insert: string;         // Texto a insertar
  cursorOffset?: number;  // Offset para colocar el cursor (negativo = hacia atrás)
  title?: string;         // Tooltip
};

const BASICOS: SymbolItem[] = [
  { label: 'π', insert: 'π' , title: 'Pi' },
  { label: 'e', insert: 'e', title: 'Constante de Euler' },
  { label: 'τ', insert: 'τ', title: 'Tau = 2π' },
  { label: '√()', insert: 'sqrt()', cursorOffset: -1, title: 'Raíz cuadrada' },
  { label: '| |', insert: '|x|', cursorOffset: -1, title: 'Valor absoluto' },
  { label: '^', insert: '^', title: 'Potencia (x^2)' },
  { label: '( )', insert: '()', cursorOffset: -1, title: 'Paréntesis' },
];

const AVANZADOS: SymbolItem[] = [
  { label: 'sin()', insert: 'sin()', cursorOffset: -1, title: 'Seno (radianes)' },
  { label: 'cos()', insert: 'cos()', cursorOffset: -1, title: 'Coseno (radianes)' },
  { label: 'tan()', insert: 'tan()', cursorOffset: -1, title: 'Tangente (radianes)' },
  { label: 'cot()', insert: 'cot()', cursorOffset: -1, title: 'Cotangente' },
  { label: 'sen()', insert: 'sen()', cursorOffset: -1, title: 'Alias en español → sin()' },
  { label: 'tg()',  insert: 'tg()',  cursorOffset: -1, title: 'Alias en español → tan()' },
  { label: 'ctg()', insert: 'ctg()', cursorOffset: -1, title: 'Alias en español → cot()' },
  { label: 'ln()',  insert: 'ln()',  cursorOffset: -1, title: 'Logaritmo natural' },
  { label: 'log10()', insert: 'log10()', cursorOffset: -1, title: 'Log base 10' },
  { label: 'log2()',  insert: 'log2()',  cursorOffset: -1, title: 'Log base 2' },
  { label: 'exp()', insert: 'exp()', cursorOffset: -1, title: 'e^x' },
  { label: '× impl.', insert: '(x)(x+1)', cursorOffset: -4, title: 'Ejemplo multiplicación implícita' },
];

const FormularioBiseccion: React.FC<Props> = ({
  funcion,
  a,
  b,
  error,
  onChange,
  onSubmit,
  canSubmit
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [showMore, setShowMore] = useState(false);

  const insertAtCaret = (text: string, cursorOffset = 0) => {
    const el = inputRef.current;
    if (!el) {
      onChange('funcion', (funcion || '') + text);
      return;
    }
    const start = el.selectionStart ?? el.value.length;
    const end = el.selectionEnd ?? el.value.length;
    const before = el.value.slice(0, start);
    const after = el.value.slice(end);
    const newVal = before + text + after;
    onChange('funcion', newVal);

    // Recolocar caret
    const newPos = start + text.length + cursorOffset;
    // Esperar a que React aplique el nuevo value
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(Math.max(0, newPos), Math.max(0, newPos));
    });
  };

  const SymbolPad: React.FC<{ items: SymbolItem[] }> = ({ items }) => (
    <div className="flex flex-wrap gap-1">
      {items.map((it, idx) => (
        <button
          key={idx}
          type="button"
          title={it.title}
          onClick={() => insertAtCaret(it.insert, it.cursorOffset ?? 0)}
          className="px-2 py-1 text-xs border rounded hover:bg-gray-100 active:scale-[0.98] transition"
        >
          {it.label}
        </button>
      ))}
    </div>
  );

  return (
    <form
      className="space-y-3"
      onSubmit={e => { e.preventDefault(); onSubmit(); }}
    >
      <div>
        <label className="block mb-1 text-xs font-medium text-gray-700">
          Función f(x) a analizar:
        </label>

        {/* Barra de símbolos básicos */}
        <div className="mb-1">
          <SymbolPad items={BASICOS} />
          <div className="mt-1">
            <button
              type="button"
              className="text-xs text-blue-600 hover:underline"
              onClick={() => setShowMore(v => !v)}
            >
              {showMore ? 'Ocultar símbolos avanzados' : 'Más…'}
            </button>
          </div>
          {showMore && (
            <div className="mt-2 p-2 border rounded bg-gray-50">
              <SymbolPad items={AVANZADOS} />
              
            </div>
          )}
        </div>

        <input
          ref={inputRef}
          type="text"
          value={funcion}
          onChange={e => onChange('funcion', e.target.value)}
          className="w-full px-2 py-1 text-sm border rounded focus:outline-none focus:ring-1 focus:border-blue-300"
          placeholder="Ej: (x+1)(x-2) + πx - e^(x/2)"
          required
          autoComplete="off"
          inputMode="text"
        />
      </div>

      <div className="flex space-x-2">
        <div className="flex-1">
          <label className="block mb-1 text-xs font-medium text-gray-700">
            a (Límite inferior):
          </label>
          <input
            type="number"
            step="any"
            value={a}
            onChange={e => onChange('a', e.target.value)}
            className="w-full px-2 py-1 text-sm border rounded focus:outline-none focus:ring-1 focus:border-blue-300"
            placeholder="Ej: 1"
            required
          />
        </div>
        <div className="flex-1">
          <label className="block mb-1 text-xs font-medium text-gray-700">
            b (Límite superior):
          </label>
          <input
            type="number"
            step="any"
            value={b}
            onChange={e => onChange('b', e.target.value)}
            className="w-full px-2 py-1 text-sm border rounded focus:outline-none focus:ring-1 focus:border-blue-300"
            placeholder="Ej: 2"
            required
          />
        </div>
      </div>

      <div>
        <label className="block mb-1 text-xs font-medium text-gray-700">
          Error permitido (%):
        </label>
        <input
          type="number"
          step="any"
          min={0.000000000001}
          max={100}
          value={error}
          onChange={e => onChange('error', e.target.value)}
          className="w-full px-2 py-1 text-sm border rounded focus:outline-none focus:ring-1 focus:border-blue-300"
          placeholder="Ej: 0.01"
          required
        />
        <span className="text-xs text-gray-500">
          Usa porcentajes (p. ej., 0.01 = 0.01%).
        </span>
      </div>

      <button
        type="submit"
        disabled={!canSubmit}
        className="w-full py-2 bg-blue-600 text-white text-sm rounded font-semibold hover:bg-blue-700 transition disabled:bg-gray-400 disabled:cursor-not-allowed"
      >
        Calcular Bisección y Graficar
      </button>
    </form>
  );
};

export default FormularioBiseccion;
