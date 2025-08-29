// Utilidades mínimas para formatear números muy pequeños sin que aparezcan "0"
export function formatNumber(
  x: number,
  options?: {
    // cantidad de decimales cuando se usa formato fijo
    fixedDecimals?: number;
    // umbral: si |x| < 10^-thresholdExp => usar notación científica
    thresholdExp?: number;
    // cifras significativas en notación científica
    sciSignificant?: number;
    // quitar ceros sobrantes al final
    trim?: boolean;
  }
): string {
  const {
    fixedDecimals = 6,
    thresholdExp = fixedDecimals, // por defecto 10^-decimales
    sciSignificant = 6,
    trim = true,
  } = options || {};

  if (x === 0) return '0';

  const ax = Math.abs(x);
  if (ax < Math.pow(10, -thresholdExp)) {
    return x.toExponential(sciSignificant - 1); // ej: 1.74621e-7
  }

  let out = x.toFixed(fixedDecimals);

  if (trim) {
    // quitar ceros y punto final si sobran
    out = out.replace(/(\.\d*?[1-9])0+$/, '$1').replace(/\.0+$/, '');
  }
  return out;
}

export function formatPercentFromPercentValue(
  percentValue: number, // ya es porcentaje (ej: 0.000017 -> 0.000017%)
  opts?: Parameters<typeof formatNumber>[1]
): string {
  return formatNumber(percentValue, opts) + '%';
}

export function formatPercentFromFraction(
  fraction: number, // fracción (ej: 0.0000001746 -> 1.746e-5%)
  opts?: Parameters<typeof formatNumber>[1]
): string {
  return formatNumber(fraction * 100, opts) + '%';
}