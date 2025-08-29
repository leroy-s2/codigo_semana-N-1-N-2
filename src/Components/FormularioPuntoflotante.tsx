import React from 'react';

interface Props {
  entryId: string;
  beta: string;
  t: string;
  m: string;
  M: string;
  onChange: (field: string, value: string) => void;
  onCalculate: () => void;
  canCalculate: boolean;
}

const FloatingPointEntryForm: React.FC<Props> = ({
  beta,
  t,
  m,
  M,
  onChange,
  onCalculate,
  canCalculate
}) => (
  <>
    <div>
      <label className="block mb-1 text-xs font-medium text-gray-700">
        β (Base):
      </label>
      <input
        type="number"
        min={2}
        value={beta}
        onChange={e => onChange('beta', e.target.value)}
        className="w-full px-2 py-1 text-sm border rounded focus:outline-none focus:ring-1 focus:border-blue-300"
        placeholder="Base (≥ 2)"
      />
    </div>
    <div>
      <label className="block mb-1 text-xs font-medium text-gray-700">
        t (Dígitos mantisa):
      </label>
      <input
        type="number"
        min={1}
        value={t}
        onChange={e => onChange('t', e.target.value)}
        className="w-full px-2 py-1 text-sm border rounded focus:outline-none focus:ring-1 focus:border-blue-300"
        placeholder="Dígitos (≥ 1)"
      />
    </div>
    <div>
      <label className="block mb-1 text-xs font-medium text-gray-700">
        m (Exponente mínimo):
      </label>
      <input
        type="number"
        value={m}
        onChange={e => onChange('m', e.target.value)}
        className="w-full px-2 py-1 text-sm border rounded focus:outline-none focus:ring-1 focus:border-blue-300"
        placeholder="Exponente mínimo"
      />
    </div>
    <div>
      <label className="block mb-1 text-xs font-medium text-gray-700">
        M (Exponente máximo):
      </label>
      <input
        type="number"
        value={M}
        onChange={e => onChange('M', e.target.value)}
        className="w-full px-2 py-1 text-sm border rounded focus:outline-none focus:ring-1 focus:border-blue-300"
        placeholder="Exponente máximo"
      />
    </div>
    <button
      onClick={onCalculate}
      disabled={!canCalculate}
      className="w-full py-2 bg-blue-600 text-white text-sm rounded font-semibold hover:bg-blue-700 transition disabled:bg-gray-400 disabled:cursor-not-allowed"
    >
      Calcular Sistema
    </button>
  </>
);

export default FloatingPointEntryForm;