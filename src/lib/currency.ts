// Currency changer for EasyCalc
// Top 10 popular currencies only. USD is the default. Amounts a user types
// are in the selected currency, so no fake conversion of their input happens.
// The static rates table below is used only by the currency converter, with
// USD as the base. Rates are approximate and for reference only.
export interface Currency { code: string; name: string; symbol: string; }
export const CURRENCIES: Currency[] = [
  { code: 'USD', name: 'US Dollar', symbol: '$' },
  { code: 'PKR', name: 'Pakistani Rupee', symbol: 'Rs' },
  { code: 'EUR', name: 'Euro', symbol: '€' },
  { code: 'GBP', name: 'British Pound', symbol: '£' },
  { code: 'INR', name: 'Indian Rupee', symbol: '₹' },
  { code: 'AED', name: 'UAE Dirham', symbol: 'د.إ' },
  { code: 'SAR', name: 'Saudi Riyal', symbol: 'ر.س' },
  { code: 'CAD', name: 'Canadian Dollar', symbol: '$' },
  { code: 'AUD', name: 'Australian Dollar', symbol: '$' },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
];
export const DEFAULT_CURRENCY_CODE = 'USD';
export const CURRENCY_RATES_NOTE = 'Rates are approximate and for reference only';
// How many units of each currency one US Dollar buys, approximate.
export const RATES_PER_USD: Record<string, number> = {
  USD: 1, PKR: 280, EUR: 0.92, GBP: 0.79, INR: 88.5,
  AED: 3.67, SAR: 3.75, CAD: 1.38, AUD: 1.52, JPY: 155,
};
export function getCurrency(code: string): Currency {
  return CURRENCIES.find((c) => c.code === code) || CURRENCIES[0];
}
export function isCurrencyCode(code: string): boolean {
  return CURRENCIES.some((c) => c.code === code);
}
// Money result in the selected currency, symbol and code both shown so
// USD CAD and AUD never look the same. JPY has no decimal places.
export function formatMoney(value: number, code = DEFAULT_CURRENCY_CODE, decimals?: number): string {
  const cur = getCurrency(code);
  const d = decimals ?? (cur.code === 'JPY' ? 0 : 2);
  return `${cur.symbol}${value.toLocaleString('en-US', { maximumFractionDigits: d, minimumFractionDigits: d })} ${cur.code}`;
}
// Convert one currency to another through USD, using the static rates table.
export function convertCurrency(amount: number, fromCode: string, toCode: string): number {
  const from = RATES_PER_USD[fromCode] || 1;
  const to = RATES_PER_USD[toCode] || 1;
  return (amount / from) * to;
}
// Input keys that hold a money amount, so their labels can show the
// selected currency code. Rate, years, age and counts are not money.
export const MONEY_INPUT_KEYS = new Set([
  'principal', 'cost', 'price', 'income', 'revenue', 'monthlySalary',
  'buyPrice', 'sellPrice', 'amount', 'monthly', 'goal', 'gain', 'bill',
  'futureValue', 'hourlyRate', 'monthlyPayment',
]);
