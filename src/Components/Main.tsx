import React from 'react';
import BisectionGraph from './BisectionGraph';
import type{ Calculation } from '../ts/types';
import {
  formatNumber,
  formatPercentFromFraction,
  formatPercentFromPercentValue,
} from '../ts/Format';

interface MainProps {
  calculations: Calculation[];
  selectedService: string;
}

const Main: React.FC<MainProps> = ({ calculations, selectedService }) => {
  const getServiceTitle = () => {
    switch (selectedService) {
      case 'errors': return 'Cálculo de Errores';
      case 'floating-point': return 'Sistema de Punto Flotante';
      case 'bisection': return 'Método de la Bisección';
      case 'future': return 'Próximamente';
      default: return 'GeoNumericos';
    }
  };

  const filteredCalculations = calculations.filter(calc => {
    if (selectedService === 'errors') return calc.type === 'error';
    if (selectedService === 'floating-point') return calc.type === 'floating-point';
    if (selectedService === 'bisection') return calc.type === 'bisection';
    return false;
  });

  const calculationsToShow =
    ['errors', 'floating-point', 'bisection'].includes(selectedService)
      ? filteredCalculations
      : [];

  // Ajusta esto según cómo almacenas paso.error:
  // true  => paso.error ya es porcentaje (0.5 significa 0.5%)
  // false => paso.error es fracción (0.005 significa 0.5%)
  const bisectionErrorIsPercentValue = true;

  return (
    <main className="flex-1 bg-gray-300 flex flex-col overflow-hidden">
      <div className="bg-gray-300 p-6 pb-3 flex-shrink-0">
        <h2 className="text-2xl font-semibold text-gray-700">
          GeoNumericos - {getServiceTitle()}
        </h2>
        {calculations.length > 0 && (
          <p className="text-sm text-gray-600 mt-1">
            Total de cálculos: {calculations.length}
            {calculationsToShow.length !== calculations.length &&
              ` (Mostrando ${calculationsToShow.length} de ${getServiceTitle()})`
            }
          </p>
        )}
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar p-6 pt-3">
        {calculationsToShow.length === 0 ? (
          <div className="h-full flex items-center justify-center">
            <div className="text-center">
              <p className="text-gray-600 max-w-md">
                {selectedService === 'future'
                  ? 'Esta funcionalidad estará disponible próximamente.'
                  : selectedService === 'bisection'
                    ? 'Agrega una entrada en el panel lateral, ingresa la función, el intervalo y el error, y verás aquí la gráfica y la tabla del método de bisección.'
                    : calculations.length > 0
                      ? `Cambia a la sección correspondiente para ver los cálculos realizados.`
                      : 'Agrega una entrada en el panel lateral y completa los valores para ver los resultados aquí.'
                }
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {calculationsToShow.map((calc, index) => (
              <div key={`${calc.entryId}-${calc.timestamp}-${index}`} className="bg-white rounded-lg p-6 shadow-md">
                {/* ====== ERRORES ====== */}
                {calc.type === 'error' && (
                  <>
                    <div className="mb-4">
                      <h3 className="text-lg font-semibold text-blue-600 mb-2">Entrada {calc.entryId}</h3>
                      <p className="text-sm text-gray-500">{calc.timestamp}</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <InfoBox label="Valor Verdadero" value={calc.valorVerdadero} />
                      <InfoBox label="Valor Aproximado" value={calc.valorAproximado} />
                    </div>

                    <div className="bg-blue-50 rounded-lg p-4">
                      <h4 className="font-bold mb-3 text-blue-700">Resultados:</h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <InfoBox
                          label="Error Absoluto"
                          value={formatNumber(calc.resultados.errorAbsoluto, { fixedDecimals: 6 })}
                          title={calc.resultados.errorAbsoluto.toString()}
                        />
                        <InfoBox
                          label="Error Relativo"
                          value={
                            calc.resultados.errorRelativo !== null
                              ? formatNumber(calc.resultados.errorRelativo, { fixedDecimals: 6 })
                              : 'N/A'
                          }
                          title={calc.resultados.errorRelativo?.toString() || ''}
                        />
                        <InfoBox
                          label="Error Porcentual"
                          value={
                            calc.resultados.errorPorcentual !== null
                              ? formatPercentFromPercentValue(
                                  calc.resultados.errorPorcentual,
                                  { fixedDecimals: 6 }
                                )
                              : 'N/A'
                          }
                          title={calc.resultados.errorPorcentual?.toString() || ''}
                        />
                      </div>
                    </div>
                  </>
                )}

                {/* ====== PUNTO FLOTANTE ====== */}
                {calc.type === 'floating-point' && (
                  <>
                    <div className="mb-4">
                      <h3 className="text-lg font-semibold text-blue-600 mb-2">Entrada {calc.entryId}</h3>
                      <p className="text-sm text-gray-500">{calc.timestamp}</p>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                      <InfoBox label="β (Base)" value={calc.beta} />
                      <InfoBox label="t (Dígitos)" value={calc.t} />
                      <InfoBox label="m (Exp. mín)" value={calc.m} />
                      <InfoBox label="M (Exp. máx)" value={calc.M} />
                    </div>

                    <div className="bg-blue-50 rounded-lg p-4">
                      <h4 className="font-bold mb-3 text-blue-700">Resultados:</h4>
                      <div className="space-y-3">
                        <InfoBox label="Sistema Aritmético" value={calc.resultados.sistema} mono />
                        <InfoBox label="Número de Elementos" value={calc.resultados.numElementos.toLocaleString()} />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <InfoBox label="Elemento Mayor" value={calc.resultados.elementoMayor} mono />
                          <InfoBox label="Elemento Menor" value={calc.resultados.elementoMenor} mono />
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {/* ====== BISECCIÓN ====== */}
                {calc.type === 'bisection' && (
                  <>
                    <div className="mb-4">
                      <h3 className="text-lg font-semibold text-blue-600 mb-2">Entrada {calc.entryId}</h3>
                      <p className="text-sm text-gray-500">{calc.timestamp}</p>
                    </div>

                    <div className="mb-4">
                      <BisectionGraph funcion={calc.funcion} a={calc.a} b={calc.b} />
                    </div>

                    <div className="mb-4 bg-blue-50 rounded-lg p-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        <InfoBox label="Función" value={calc.funcion} />
                        <InfoBox label="Intervalo" value={`[${calc.a}, ${calc.b}]`} />
                        <InfoBox label="Error permitido" value={`${calc.errorPermitido}%`} />
                        <InfoBox label="Raíz aproximada (Xr)" value={formatNumber(calc.xr, { fixedDecimals: 6 })} />
                      </div>
                    </div>

                    <div className="bg-white rounded-lg">
                      <h4 className="font-bold mb-3 text-blue-700">Pasos del Método de la Bisección:</h4>
                      <div className="overflow-x-auto">
                        <table className="min-w-full text-xs md:text-sm text-left">
                          <thead>
                            <tr>
                              <Th>i</Th>
                              <Th>Xℓ</Th>
                              <Th>Xu</Th>
                              <Th>F(Xℓ)</Th>
                              <Th>F(Xu)</Th>
                              <Th>Xr</Th>
                              <Th>F(Xr)</Th>
                              <Th>Error (%)</Th>
                            </tr>
                          </thead>
                          <tbody>
                            {calc.pasos.map(paso => (
                              <tr key={paso.i}>
                                <Td>{paso.i}</Td>
                                <Td>{formatNumber(paso.xl)}</Td>
                                <Td>{formatNumber(paso.xu)}</Td>
                                <Td>{formatNumber(paso.fx_l)}</Td>
                                <Td>{formatNumber(paso.fx_u)}</Td>
                                <Td>{formatNumber(paso.xr)}</Td>
                                <Td>{formatNumber(paso.fx_r)}</Td>
                                <Td>
                                  {bisectionErrorIsPercentValue
                                    ? formatPercentFromPercentValue(paso.error, { fixedDecimals: 6 })
                                    : formatPercentFromFraction(paso.error, { fixedDecimals: 6 })}
                                </Td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
};

const InfoBox: React.FC<{
  label: string;
  value: React.ReactNode;
  mono?: boolean;
  title?: string;
}> = ({ label, value, mono, title }) => (
  <div className="bg-gray-50 p-3 rounded text-center" title={title}>
    <p className="text-sm font-medium text-blue-600">{label}</p>
    <p className={`text-sm font-bold text-blue-800 ${mono ? 'font-mono' : ''}`}>
      {value}
    </p>
  </div>
);

const Th: React.FC<React.PropsWithChildren> = ({ children }) => (
  <th className="px-2 py-1 border-b">{children}</th>
);
const Td: React.FC<React.PropsWithChildren> = ({ children }) => (
  <td className="px-2 py-1 border-b">{children}</td>
);

export default Main;