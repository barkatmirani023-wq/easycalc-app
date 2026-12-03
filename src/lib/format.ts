import type { Calculator } from './types';
import { cleanText } from './text';
import { DEFAULT_CURRENCY_CODE, formatMoney } from './currency';

// Format one output value. Numbers keep their decimal dot, labels do not
// end with a dot anywhere in the app. Text results are dates, so they go
// through cleanText and show as words (31 Jan 2026), never as ISO dates.
// Money results show in the selected currency, symbol and code both shown.
export function formatValue(calc: Calculator, key: string, value: unknown, currencyCode = DEFAULT_CURRENCY_CODE): string {
  const out = calc.outputs.find((o) => o.key === key);
  if (out?.format === 'text') return cleanText(String(value ?? ''));
  if (typeof value !== 'number' || !Number.isFinite(value)) return '—';
  if (out?.format === 'currency') {
    return formatMoney(value, currencyCode);
  }
  if (out?.format === 'percent') return value.toFixed(2) + '%';
  return value.toLocaleString('en-US', { maximumFractionDigits: out?.decimals ?? 2 });
}

export function resultSummary(calc: Calculator, results: Record<string, number | string>, currencyCode = DEFAULT_CURRENCY_CODE): string {
  return calc.outputs.map((o) => `${o.label}: ${formatValue(calc, o.key, results[o.key], currencyCode)}`).join(' • ');
}
