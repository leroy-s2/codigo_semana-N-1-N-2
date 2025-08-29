// ../ts/bisection.ts
import { create, all } from 'mathjs';
const math = create(all, {});

// ------------------ Tipos ------------------
export type PasoBiseccion = {
  i: number;
  xl: number;
  xu: number;
  fx_l: number;
  fx_u: number;
  xr: number;
  fx_r: number;
  error: number; // porcentaje
};

export interface BisectionResult {
  pasos: PasoBiseccion[];
  xr: number;
}

// ------------------ Normalización ------------------

/** Protege literales en notación científica (p.ej. 1e-3) para no insertar * en medio */
function protegerCientifica(expr: string): { protegido: string; restaurar: (s: string) => string } {
  const tokens: string[] = [];
  let idx = 0;
  const protegido = expr.replace(/\b\d+(?:\.\d+)?e[+\-]?\d+\b/gi, (m) => {
    const key = `__SCI_${idx++}__`;
    tokens.push(m);
    return key;
  });
  const restaurar = (s: string) =>
    s.replace(/__SCI_(\d+)__/g, (_, i) => tokens[Number(i)]);
  return { protegido, restaurar };
}

/** Convierte |...| a abs(...) manejando pares de barras correctamente */
function barrasAAbs(expr: string): string {
  let s = expr;
  // reemplaza pares de barras de izquierda a derecha
  // Ej: |x+1| -> abs(x+1)
  while (/\|/.test(s)) {
    const i1 = s.indexOf('|');
    if (i1 === -1) break;
    const i2 = s.indexOf('|', i1 + 1);
    if (i2 === -1) break;
    s = s.slice(0, i1) + 'abs(' + s.slice(i1 + 1, i2) + ')' + s.slice(i2 + 1);
  }
  return s;
}

/**
 * Inserta multiplicación implícita básica:
 *  - número/variable/π/e/)/! seguido de ( o función o variable -> inserta '*'
 *  - ) ( -> )*(,  (x+1)(x-1) -> (x+1)*(x-1)
 *  - 2x, xπ, πx, e(x+1), x sin x, etc.
 */
function multiplicacionImplicita(expr: string): string {
  // 1) )(
  let s = expr.replace(/\)\s*\(/g, ')*(');

  // 2) número|x|pi|π|e|! seguido de ( o letra (función/variable)
  s = s.replace(/(\d|\bpi\b|π|e|x|\))\s*(?=\()/g, '$1*(');
  s = s.replace(/(\d|\bpi\b|π|e|x|\)|!)\s*(?=[a-zA-Zπ])/g, '$1*');

  // 3) variable o constante seguida de número (x2 -> x*2) — opcional, útil para polinomios escritos así
  s = s.replace(/(\bpi\b|π|e|x|\))\s*(?=\d)/g, '$1*');

  return s;
}

/**
 * - Soporta: sen->sin, tg->tan, ctg->cot, ln->log (base e), √ -> sqrt
 * - Soporta: log10, log2, abs con barras |...|
 * - Acepta π/pi/PI y e como constantes, y tau (=2π)
 * - Radianes por defecto
 */
function normalizar(fnStr: string): string {
  let s = fnStr.trim();

  // Unificar separadores y símbolos comunes
  s = s.replace(/,/g, '.'); // por si vinieran decimales con coma

  // Valor absoluto con barras
  s = barrasAAbs(s);

  // Nombres en español / aliases
  s = s
    .replace(/sen\s*\(/gi, 'sin(')
    .replace(/\btg\s*\(/gi, 'tan(')
    .replace(/\bctg\s*\(/gi, 'cot(')
    .replace(/\bln\s*\(/gi, 'log(')       // log natural
    .replace(/√\s*\(/g, 'sqrt(');

  // Logaritmos comunes (permitir log10(), log2())
  s = s.replace(/\blog10\s*\(/gi, 'log10(').replace(/\blog2\s*\(/gi, 'log2(');

  // Potencias: permitimos ^ (mathjs ya lo soporta). Si viniera **, también vale:
  s = s.replace(/\*\*/g, '^');

  // Proteger notación científica antes de insertar '*'
  const { protegido, restaurar } = protegerCientifica(s);

  // Multiplicación implícita
  const conImplicita = multiplicacionImplicita(protegido);

  // Restaurar científicos
  return restaurar(conImplicita);
}

/** Crea f(x) con mathjs (sin eval). */
export function crearFuncion(fnStr: string): (x: number) => number {
  const expr = normalizar(fnStr);
  const node = math.parse(expr);
  const compiled = node.compile();

  return (x: number) => {
    // Alcance con constantes comunes
    const scope: Record<string, number> = {
      x,
      e: Math.E,
      pi: Math.PI,
      τ: 2 * Math.PI,
      tau: 2 * Math.PI,
      π: Math.PI,
      PI: Math.PI,
      E: Math.E,
    };
    const val = compiled.evaluate(scope);
    if (typeof val !== 'number' || !isFinite(val)) {
      throw new Error('La función devolvió un valor no numérico.');
    }
    return val;
  };
}

/** Muestreo de puntos para graficar f(x) en [a,b] */
export function muestrearFuncion(
  funcion: string,
  a: number,
  b: number,
  n = 200
): { x: number[]; y: number[] } {
  const f = crearFuncion(funcion);
  const x = Array.from({ length: n }, (_, i) => a + ((b - a) * i) / (n - 1));
  const y = x.map((xi) => f(xi));
  return { x, y };
}

// --- Busca un subintervalo con cambio de signo en [a,b] (autobracketing) ---
function buscarSubintervaloConCambioDeSigno(
  funcion: string,
  a: number,
  b: number,
  subdivisiones = 400
): { xl: number; xu: number; xrRaizExacta?: number } | null {
  const f = crearFuncion(funcion);
  let xPrev = a;
  let fPrev = f(xPrev);

  for (let k = 1; k <= subdivisiones; k++) {
    const x = a + ((b - a) * k) / subdivisiones;
    const fx = f(x);

    if (fx === 0) return { xl: x, xu: x, xrRaizExacta: x }; // raíz exacta en un punto muestreado
    if (isFinite(fPrev) && isFinite(fx) && fPrev * fx < 0) return { xl: xPrev, xu: x };

    xPrev = x;
    fPrev = fx;
  }
  return null;
}

// ------------------ Bisección ------------------
/**
 * Calcula bisección hasta alcanzar error porcentual permitido.
 * errorPermitido: en %, p.ej. 0.01 => 0.01%
 * maxIter: tope de seguridad
 */
export function calcularBiseccion(
  funcion: string,
  a: number,
  b: number,
  errorPermitido: number,
  maxIter = 100
): BisectionResult {
  if (!isFinite(a) || !isFinite(b) || a >= b) {
    throw new Error('Intervalo inválido: asegúrate de que a < b.');
  }
  if (!(errorPermitido > 0)) {
    throw new Error('El error permitido debe ser mayor a 0.');
  }

  const f = crearFuncion(funcion);

  let xl = a;
  let xu = b;

  const fx_l0 = f(xl);
  const fx_u0 = f(xu);

  if (fx_l0 === 0) {
    return { pasos: [{ i: 1, xl, xu, fx_l: fx_l0, fx_u: fx_u0, xr: xl, fx_r: 0, error: 0 }], xr: xl };
  }
  if (fx_u0 === 0) {
    return { pasos: [{ i: 1, xl, xu, fx_l: fx_l0, fx_u: fx_u0, xr: xu, fx_r: 0, error: 0 }], xr: xu };
  }

  if (fx_l0 * fx_u0 > 0) {
    const sub = buscarSubintervaloConCambioDeSigno(funcion, a, b, 400);
    if (sub) {
      if (sub.xrRaizExacta !== undefined) {
        const xr = sub.xrRaizExacta;
        return {
          pasos: [{ i: 1, xl: a, xu: b, fx_l: fx_l0, fx_u: fx_u0, xr, fx_r: 0, error: 0 }],
          xr,
        };
      }
      xl = sub.xl;
      xu = sub.xu;
    } else {
      throw new Error('f(a) y f(b) tienen el mismo signo. No hay garantía de raíz en [a,b].');
    }
  }

  let xr = xl;
  let prev_xr = xl;
  let error = 100;
  const pasos: PasoBiseccion[] = [];
  let iter = 0;

  while (iter < maxIter && error > errorPermitido) {
    xr = (xl + xu) / 2;
    const fx_l = f(xl);
    const fx_u = f(xu);
    const fx_r = f(xr);

    error = iter === 0 ? 100 : Math.abs((xr - prev_xr) / xr) * 100;

    pasos.push({ i: iter + 1, xl, xu, fx_l, fx_u, xr, fx_r, error });

    if (fx_l * fx_r < 0) {
      xu = xr;
    } else if (fx_l * fx_r > 0) {
      xl = xr;
    } else {
      // Raíz exacta
      error = 0;
      break;
    }

    prev_xr = xr;
    iter++;
  }

  return { pasos, xr };
}
