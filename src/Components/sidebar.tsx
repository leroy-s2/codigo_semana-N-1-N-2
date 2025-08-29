import React, { useState } from 'react';
import { PlusIcon, ChevronDownIcon, ChevronRightIcon, TrashIcon } from '@heroicons/react/24/outline';
import ErrorEntryForm from './FormularioError';
import FloatingPointEntryForm from './FormularioPuntoflotante';
import BisectionForm from './Formulariobiseccion'; // <- Asegúrate que el nombre del archivo coincida

interface ErrorEntry {
  id: string;
  name: string;
  isExpanded: boolean;
  valorVerdadero: string;
  valorAproximado: string;
  type: 'error';
}

interface FloatingPointEntry {
  id: string;
  name: string;
  isExpanded: boolean;
  beta: string;
  t: string;
  m: string;
  M: string;
  type: 'floating-point';
}

interface BisectionEntry {
  id: string;
  name: string;
  isExpanded: boolean;
  funcion: string;
  a: string;
  b: string;
  error: string;
  type: 'bisection';
}

type Entry = ErrorEntry | FloatingPointEntry | BisectionEntry;

interface SidebarProps {
  selectedService: string; // 'errors' | 'floating-point' | 'bisection' | 'future' ...
  onCalculateError: (entryId: string, valorVerdadero: number, valorAproximado: number) => void;
  onCalculateFloatingPoint: (entryId: string, beta: number, t: number, m: number, M: number) => void;
  onCalculateBisection?: (entryId: string, funcion: string, a: number, b: number, error: number) => void;
  onDeleteEntry: (entryId: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  selectedService,
  onCalculateError,
  onCalculateFloatingPoint,
  onCalculateBisection,
  onDeleteEntry,
}) => {
  const [entries, setEntries] = useState<Entry[]>([]);

  const addEntry = () => {
    const baseEntry = {
      id: Date.now().toString(),
      name: `Entrada ${entries.filter(e =>
        (selectedService === 'errors' && e.type === 'error') ||
        (selectedService === 'floating-point' && e.type === 'floating-point') ||
        (selectedService === 'bisection' && e.type === 'bisection')
      ).length + 1}`,
      isExpanded: true,
    };

    let newEntry: Entry;
    if (selectedService === 'errors') {
      newEntry = {
        ...baseEntry,
        valorVerdadero: '',
        valorAproximado: '',
        type: 'error',
      } as ErrorEntry;
    } else if (selectedService === 'floating-point') {
      newEntry = {
        ...baseEntry,
        beta: '',
        t: '',
        m: '',
        M: '',
        type: 'floating-point',
      } as FloatingPointEntry;
    } else if (selectedService === 'bisection') {
      newEntry = {
        ...baseEntry,
        funcion: '',
        a: '',
        b: '',
        error: '',
        type: 'bisection',
      } as BisectionEntry;
    } else {
      return; // No agregar entradas para servicios no implementados
    }

    setEntries(prev => [...prev, newEntry]);
  };

  const deleteEntry = (entryId: string) => {
    setEntries(prev => prev.filter(entry => entry.id !== entryId));
    onDeleteEntry(entryId);
  };

  const toggleEntry = (entryId: string) => {
    setEntries(prev => prev.map(entry =>
      entry.id === entryId
        ? { ...entry, isExpanded: !entry.isExpanded }
        : entry
    ));
  };

  const updateEntryValue = (entryId: string, field: string, value: string) => {
    setEntries(prev => prev.map(entry =>
      entry.id === entryId
        ? { ...entry, [field]: value }
        : entry
    ));
  };

  const handleCalculateError = (entry: ErrorEntry) => {
    const verdadero = parseFloat(entry.valorVerdadero);
    const aproximado = parseFloat(entry.valorAproximado);
    if (!isNaN(verdadero) && !isNaN(aproximado)) {
      onCalculateError(entry.id, verdadero, aproximado);
    }
  };

  const handleCalculateFloatingPoint = (entry: FloatingPointEntry) => {
    const beta = parseInt(entry.beta);
    const t = parseInt(entry.t);
    const m = parseInt(entry.m);
    const M = parseInt(entry.M);
    if (!isNaN(beta) && !isNaN(t) && !isNaN(m) && !isNaN(M) && beta > 1 && t > 0 && M >= m) {
      onCalculateFloatingPoint(entry.id, beta, t, m, M);
    }
  };

  const handleCalculateBisection = (entry: BisectionEntry) => {
    const a = parseFloat(entry.a);
    const b = parseFloat(entry.b);
    const error = parseFloat(entry.error);
    const funcion = entry.funcion?.trim();
    if (funcion && !isNaN(a) && !isNaN(b) && !isNaN(error) && error > 0 && a < b && onCalculateBisection) {
      onCalculateBisection(entry.id, funcion, a, b, error);
    }
  };

  const isErrorEntry = (entry: Entry): entry is ErrorEntry => entry.type === 'error';
  const isFloatingPointEntry = (entry: Entry): entry is FloatingPointEntry => entry.type === 'floating-point';
  const isBisectionEntry = (entry: Entry): entry is BisectionEntry => entry.type === 'bisection';

  const canCalculate = (entry: Entry): boolean => {
    if (isErrorEntry(entry)) {
      return !!entry.valorVerdadero && !!entry.valorAproximado;
    } else if (isFloatingPointEntry(entry)) {
      return !!entry.beta && !!entry.t && !!entry.m && !!entry.M;
    } else if (isBisectionEntry(entry)) {
      const err = parseFloat(entry.error);
      return !!entry.funcion && !!entry.a && !!entry.b && !!entry.error && !isNaN(err) && err > 0;
    }
    return false;
  };

  // Filtrar entradas según el servicio seleccionado (mapeando correctamente)
  const filteredEntries = entries.filter(entry => {
    if (selectedService === 'errors') return entry.type === 'error';
    if (selectedService === 'floating-point') return entry.type === 'floating-point';
    if (selectedService === 'bisection') return entry.type === 'bisection';
    return false;
  });

  const getServiceTitle = () => {
    switch (selectedService) {
      case 'errors': return 'Cálculo de Errores';
      case 'floating-point': return 'Sistema de Punto Flotante';
      case 'bisection': return 'Método de la Bisección';
      default: return 'Servicio';
    }
  };

  const isAddEnabled =
    selectedService === 'errors' ||
    selectedService === 'floating-point' ||
    selectedService === 'bisection';

  return (
    <aside className="w-80 bg-white border-r-4 border-teal-600 flex flex-col">
      <div className="border-b border-gray-200">
        <div className="flex items-center">
          <button
            onClick={addEntry}
            disabled={!isAddEnabled}
            className="p-4 border-r border-gray-200 hover:bg-gray-50 transition-colors duration-200 disabled:bg-gray-100 disabled:cursor-not-allowed"
          >
            <PlusIcon className="w-5 h-5 text-gray-600" />
          </button>
          <div className="flex-1 px-4 py-4">
            <span className="text-gray-700 font-medium">{getServiceTitle()}</span>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar">
        {filteredEntries.map((entry) => (
          <div key={entry.id} className="border-b border-gray-100">
            {/* Header de la entrada */}
            <div className="flex items-center justify-between px-4 py-3 hover:bg-gray-50 transition-colors duration-200">
              <div
                className="flex items-center flex-1 cursor-pointer"
                onClick={() => toggleEntry(entry.id)}
              >
                <span className="text-gray-700 font-medium">{entry.name}</span>
                <div className="ml-2">
                  {entry.isExpanded ? (
                    <ChevronDownIcon className="w-4 h-4 text-gray-500" />
                  ) : (
                    <ChevronRightIcon className="w-4 h-4 text-gray-500" />
                  )}
                </div>
              </div>
              <button
                onClick={() => deleteEntry(entry.id)}
                className="p-1 text-red-500 hover:text-red-700 hover:bg-red-50 rounded transition-colors duration-200"
                title="Eliminar entrada"
              >
                <TrashIcon className="w-4 h-4" />
              </button>
            </div>

            {/* Formulario expandible */}
            {entry.isExpanded && (
              <div className="px-4 pb-4 bg-gray-50">
                <div className="space-y-3">
                  {isErrorEntry(entry) && (
                    <ErrorEntryForm
                      entryId={entry.id}
                      valorVerdadero={entry.valorVerdadero}
                      valorAproximado={entry.valorAproximado}
                      onChange={(field, value) => updateEntryValue(entry.id, field, value)}
                      onCalculate={() => handleCalculateError(entry)}
                      canCalculate={canCalculate(entry)}
                    />
                  )}

                  {isFloatingPointEntry(entry) && (
                    <FloatingPointEntryForm
                      entryId={entry.id}
                      beta={entry.beta}
                      t={entry.t}
                      m={entry.m}
                      M={entry.M}
                      onChange={(field, value) => updateEntryValue(entry.id, field, value)}
                      onCalculate={() => handleCalculateFloatingPoint(entry)}
                      canCalculate={canCalculate(entry)}
                    />
                  )}

                  {isBisectionEntry(entry) && (
                    <BisectionForm
                      funcion={entry.funcion}
                      a={entry.a}
                      b={entry.b}
                      error={entry.error}
                      onChange={(field, value) => updateEntryValue(entry.id, field, value)}
                      onSubmit={() => handleCalculateBisection(entry)}
                      canSubmit={canCalculate(entry)}
                    />
                  )}
                </div>
              </div>
            )}
          </div>
        ))}

        {filteredEntries.length === 0 && (
          <div className="p-4 text-center text-gray-500">
            <p>No hay entradas</p>
            <p className="text-sm mt-1">Haz clic en el botón "+" para agregar una entrada</p>
          </div>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
