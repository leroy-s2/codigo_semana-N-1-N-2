// AppLogic.tsx
import React, { useState } from 'react';
import Header from '../Components/Header';
import Sidebar from '../Components/sidebar';
import Main from '../Components/Main';

import SlidingToast from '../Components/SlidingToast';
import IntervalExplorerModal from '../Components/IntervalExplorerModal';

import { calcularBiseccion, type PasoBiseccion } from '../ts/bisection';

// Si en tu Header exportaste el tipo, usa esta línea:
// import type { ServiceId } from '../Components/Header';

// Si no, define localmente el tipo del servicio (debe coincidir con los ids del Header).
type ServiceId = 'errors' | 'floating-point' | 'bisection' | 'future';

/* ===================== Tipos de resultados ===================== */
export interface ErrorResults {
  errorAbsoluto: number;
  errorRelativo: number | null;
  errorPorcentual: number | null;
}

export interface SistemaResults {
  numElementos: number;
  elementoMayor: string;
  elementoMenor: string;
  sistema: string;
}

/* ===================== Tipos de cálculos ===================== */
export interface ErrorCalculation {
  type: 'error';
  entryId: string;
  valorVerdadero: number;
  valorAproximado: number;
  resultados: ErrorResults;
  timestamp: string;
}

export interface FloatingPointCalculation {
  type: 'floating-point';
  entryId: string;
  beta: number;
  t: number;
  m: number;
  M: number;
  resultados: SistemaResults;
  timestamp: string;
}

export interface BisectionCalculation {
  type: 'bisection';
  entryId: string;
  funcion: string;
  a: number;
  b: number;
  errorPermitido: number; // en %
  pasos: PasoBiseccion[];
  xr: number;
  timestamp: string;
}

export type Calculation =
  | ErrorCalculation
  | FloatingPointCalculation
  | BisectionCalculation;

/* ===================== Lógica de negocio local ===================== */
export function calcularErrores(valorVerdadero: number, valorAproximado: number): ErrorResults {
  const errorAbsoluto = Math.abs(valorVerdadero - valorAproximado);
  const errorRelativo = valorVerdadero !== 0 ? errorAbsoluto / Math.abs(valorVerdadero) : null;
  const errorPorcentual = errorRelativo !== null ? errorRelativo * 100 : null;
  return { errorAbsoluto, errorRelativo, errorPorcentual };
}

export function calcularSistema(beta: number, t: number, m: number, M: number): SistemaResults {
  const numElementos = 2 * (beta - 1) * Math.pow(beta, t - 1) * (M - m + 1) + 1;
  const parteDecimalMayor = Array(t).fill(beta - 1).join('');
  const elementoMayor = `± 0.${parteDecimalMayor} × ${beta}^${M}`;
  const parteDecimalMenor = '1' + Array(t - 1).fill('0').join('');
  const elementoMenor = `± 0.${parteDecimalMenor} × ${beta}^${m}`;
  const sistema = `F(${beta}, ${t}, ${m}, ${M})`;
  return { numElementos, elementoMayor, elementoMenor, sistema };
}

/* ===================== Componente contenedor ===================== */
const AppLogic: React.FC = () => {
  const [selectedService, setSelectedService] = useState<ServiceId>('errors');
  const [calculations, setCalculations] = useState<Calculation[]>([]);

  // Estado para notificación y modal de exploración de intervalos
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<React.ReactNode>(null);
  const [explorerOpen, setExplorerOpen] = useState(false);
  const [lastFunction, setLastFunction] = useState<string>('');

  /* --------- Handlers de cálculo --------- */
  const handleCalculateError = (entryId: string, valorVerdadero: number, valorAproximado: number) => {
    const resultados = calcularErrores(valorVerdadero, valorAproximado);
    const newCalculation: ErrorCalculation = {
      type: 'error',
      entryId,
      valorVerdadero,
      valorAproximado,
      resultados,
      timestamp: new Date().toLocaleString(),
    };
    setCalculations(prev => [...prev, newCalculation]);
  };

  const handleCalculateFloatingPoint = (entryId: string, beta: number, t: number, m: number, M: number) => {
    const resultados = calcularSistema(beta, t, m, M);
    const newCalculation: FloatingPointCalculation = {
      type: 'floating-point',
      entryId,
      beta,
      t,
      m,
      M,
      resultados,
      timestamp: new Date().toLocaleString(),
    };
    setCalculations(prev => [...prev, newCalculation]);
  };

  const handleCalculateBisection = (entryId: string, funcion: string, a: number, b: number, errorPct: number) => {
    try {
      const res = calcularBiseccion(funcion, a, b, errorPct);
      const newCalculation: BisectionCalculation = {
        type: 'bisection',
        entryId,
        funcion,
        a,
        b,
        errorPermitido: errorPct,
        pasos: res.pasos,
        xr: res.xr,
        timestamp: new Date().toLocaleString(),
      };
      setCalculations(prev => [...prev, newCalculation]);
    } catch (e: unknown) {
      const msg = (e as any)?.message ? String((e as any).message) : 'No se pudo calcular la bisección.';
      setLastFunction(funcion);

      // Si es el error de signos iguales, mostramos acción para explorar intervalos
      if (msg.includes('f(a) y f(b) tienen el mismo signo')) {
        setToastMsg(
          <span>
            <strong>No hay cambio de signo en [a,b].</strong><br />
            Para usar bisección, f(a)·f(b) debe ser &lt; 0.
          </span>
        );
        setToastOpen(true);
      } else {
        // Otros errores: toast simple sin acción
        setToastMsg(msg);
        setToastOpen(true);
      }
    }
  };

  const handleDeleteEntry = (entryId: string) => {
    setCalculations(prev => prev.filter(calc => calc.entryId !== entryId));
  };

  return (
    <div className="h-screen flex flex-col bg-gray-50 overflow-hidden">
      {/* Si tu Header ya usa ServiceId en props, esto compila directo */}
      <Header selectedService={selectedService} onServiceChange={setSelectedService} />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          selectedService={selectedService}
          onCalculateError={handleCalculateError}
          onCalculateFloatingPoint={handleCalculateFloatingPoint}
          onCalculateBisection={handleCalculateBisection}
          onDeleteEntry={handleDeleteEntry}
        />
        <Main calculations={calculations} selectedService={selectedService} />
      </div>

      {/* Toast deslizante (cierra con X o clic fuera). 
          Si el error fue de signos iguales: botón abre el explorador. */}
      <SlidingToast
        show={toastOpen}
        title="Bisección: intervalo inválido"
        message={toastMsg ?? ''}
        actionLabel="Explorar intervalos"
        onAction={() => { setToastOpen(false); setExplorerOpen(true); }}
        onClose={() => setToastOpen(false)}
      />

      {/* Modal para graficar y listar sub-intervalos con cambio de signo */}
      <IntervalExplorerModal
        open={explorerOpen}
        funcion={lastFunction}
        onClose={() => setExplorerOpen(false)}
      />
    </div>
  );
};

export default AppLogic;
