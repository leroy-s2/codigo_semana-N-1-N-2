import React from 'react';

interface Props {
  entryId: string;
  valorVerdadero: string;
  valorAproximado: string;
  onChange: (field: string, value: string) => void;
  onCalculate: () => void;
  canCalculate: boolean;
}

const ErrorEntryForm: React.FC<Props> = ({
  valorVerdadero,
  valorAproximado,
  onChange,
  onCalculate,
  canCalculate
}) => (
  <>
    <div>
      <label className="block mb-1 text-xs font-medium text-gray-700">
        Valor Verdadero:
      </label>
      <input
        type="number"
        step="any"
        value={valorVerdadero}
        onChange={e => onChange('valorVerdadero', e.target.value)}
        className="w-full px-2 py-1 text-sm border rounded focus:outline-none focus:ring-1 focus:border-blue-300"
        placeholder="Ingresa el valor verdadero"
      />
    </div>
    <div>
      <label className="block mb-1 text-xs font-medium text-gray-700">
        Valor Aproximado:
      </label>
      <input
        type="number"
        step="any"
        value={valorAproximado}
        onChange={e => onChange('valorAproximado', e.target.value)}
        className="w-full px-2 py-1 text-sm border rounded focus:outline-none focus:ring-1 focus:border-blue-300"
        placeholder="Ingresa el valor aproximado"
      />
    </div>
    <button
      onClick={onCalculate}
      disabled={!canCalculate}
      className="w-full py-2 bg-blue-600 text-white text-sm rounded font-semibold hover:bg-blue-700 transition disabled:bg-gray-400 disabled:cursor-not-allowed"
    >
      Calcular Errores
    </button>
  </>
);

export default ErrorEntryForm;