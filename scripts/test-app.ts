// Verification for the EasyCalc app. Run with: npm test
import { calculators } from '../src/lib/calculators';
import { categories } from '../src/lib/categories';
import { compute } from '../src/lib/formulas';
import { formatValue } from '../src/lib/format';
import { CURRENCIES, DEFAULT_CURRENCY_CODE, convertCurrency, formatMoney } from '../src/lib/currency';
import { cleanText } from '../src/lib/text';

let failures = 0;
const check = (name: string, ok: boolean, detail = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  ' + detail : ''}`);
  if (!ok) failures++;
};

// 1. Exactly 290 calculators, no duplicate slugs
check('calculator count is 290', calculators.length === 290, `got ${calculators.length}`);
const slugs = calculators.map((c) => c.slug);
check('no duplicate slugs', new Set(slugs).size === slugs.length);

// 2. Category counts match the website
const expected: Record<string, number> = {
  finance: 52,
  math: 48,
  'health-and-fitness': 38,
  'construction-and-home': 28,
  'business-and-profit': 28,
  'date-and-time': 18,
  'unit-converters': 28,
  science: 14,
  'everyday-life': 20,
  'crypto-and-investment': 8,
  travel: 8,
};
for (const [cat, n] of Object.entries(expected)) {
  const got = calculators.filter((c) => c.category === cat).length;
  check(`category ${cat} has ${n}`, got === n, `got ${got}`);
}

// 3. Formula checks, same defaults and expected values as the website
const mortgage = compute('loan-payment', { principal: 200000, rate: 6, years: 30 });
check('Mortgage monthly payment is $1,199.10', Math.abs(Number(mortgage.monthly) - 1199.1) < 0.01, `got ${mortgage.monthly}`);
const bmi = compute('bmi', { weight: 70, height: 175 });
check('BMI is 22.86', Math.abs(Number(bmi.result) - 22.86) < 0.01, `got ${bmi.result}`);
const ci = compute('compound-interest', { principal: 1000, rate: 5, years: 5, compounds: 12 });
check('Compound Interest total is $1,283.36', Math.abs(Number(ci.total) - 1283.36) < 0.01, `got ${ci.total}`);
const addDays = calculators.find((c) => c.slug === 'add-days-calculator')!;
const addDaysRes = compute('add-days', { startDate: '2026-01-01', days: 30 });
check(
  'live date result shows as words not ISO',
  formatValue(addDays, 'result', addDaysRes.result) === '31 Jan 2026',
  `got ${formatValue(addDays, 'result', addDaysRes.result)}`,
);

// 3b. Currency changer: 10 currencies, USD is the default, money results
// show the selected symbol and code, and the static rates table converts.
const mortgageCalc = calculators.find((c) => c.slug === 'mortgage-calculator')!;
check('currency list has 10 currencies', CURRENCIES.length === 10, `got ${CURRENCIES.length}`);
check('default currency is USD', DEFAULT_CURRENCY_CODE === 'USD', `got ${DEFAULT_CURRENCY_CODE}`);
check(
  'Mortgage result is $1,199.10 USD by default',
  formatValue(mortgageCalc, 'monthly', Number(mortgage.monthly)) === '$1,199.10 USD',
  `got ${formatValue(mortgageCalc, 'monthly', Number(mortgage.monthly))}`,
);
check(
  'Mortgage result shows Rs and PKR when PKR is selected',
  formatValue(mortgageCalc, 'monthly', Number(mortgage.monthly), 'PKR') === 'Rs1,199.10 PKR',
  `got ${formatValue(mortgageCalc, 'monthly', Number(mortgage.monthly), 'PKR')}`,
);
check('100 USD converts to about 28000 PKR', Math.abs(convertCurrency(100, 'USD', 'PKR') - 28000) < 0.01, `got ${convertCurrency(100, 'USD', 'PKR')}`);
check('100 USD converts to about 92 EUR', Math.abs(convertCurrency(100, 'USD', 'EUR') - 92) < 0.01, `got ${convertCurrency(100, 'USD', 'EUR')}`);
check('formatMoney uses the PKR symbol', formatMoney(100, 'PKR') === 'Rs100.00 PKR', `got ${formatMoney(100, 'PKR')}`);

// 4. Every calculator produces a result with its default values
let bad = 0;
for (const c of calculators) {
  try {
    const vals = Object.fromEntries(c.inputs.map((i) => [i.key, i.defaultValue]));
    const out = compute(c.kind, vals, c.params || {});
    if (out === null || typeof out !== 'object') bad++;
  } catch {
    bad++;
  }
}
check('all 290 calculators compute with defaults', bad === 0, `${bad} failed`);

// 5. Punctuation audit: visible text has zero comma, dot, hyphen and
// underscore. Only number punctuation is allowed: a decimal dot or a
// thousands comma inside a number (22.86, $1,199.10). Dates are words
// (1 Jan 2026), so an ISO date in visible text is a failure too.
const stripNumbers = (s: string) => s.replace(/\d[\d,]*\.\d+/g, 'NUM').replace(/\d,\d/g, 'NUM');
const visibleTexts = (c: (typeof calculators)[number]) => [
  c.name,
  c.description,
  c.example,
  ...c.inputs.map((i) => i.label),
  ...c.outputs.map((o) => o.label),
  ...c.steps,
  ...c.faqs.flatMap((f) => [f.q, f.a]),
];
let punctBad = 0;
for (const c of calculators) {
  for (const text of visibleTexts(c)) {
    if (/[.,_-]/.test(stripNumbers(text))) {
      console.log(`  PUNCT  ${c.slug}: "${text}"`);
      punctBad++;
    }
  }
}
for (const cat of categories) {
  if (/[.,_-]/.test(stripNumbers(cat.description)) || /[.,_-]/.test(stripNumbers(cat.name))) {
    console.log(`  PUNCT  category ${cat.slug}: "${cat.description}"`);
    punctBad++;
  }
}
check('visible text has zero comma dot hyphen underscore', punctBad === 0, `${punctBad} texts still have one`);
const sample = cleanText('Work out your monthly mortgage payment in seconds. It gives a clear answer in seconds.');
check('cleanText sample splits sentences without dots', sample === 'Work out your monthly mortgage payment in seconds \u2022 It gives a clear answer in seconds', `got "${sample}"`);
check(
  'cleanText turns an ISO date into words',
  cleanText('30 days after 2026-01-01 is 2026-01-31') === '30 days after 1 Jan 2026 is 31 Jan 2026',
  `got "${cleanText('30 days after 2026-01-01 is 2026-01-31')}"`,
);

// 6. Content is specific, not templated: every worked example and every
// first FAQ question is unique to its calculator, and no example is one
// of the old generic templates.
const uniqueExamples = new Set(calculators.map((c) => c.example)).size;
check('every worked example is unique', uniqueExamples === 290, `got ${uniqueExamples} unique`);
const uniqueFaq1 = new Set(calculators.map((c) => c.faqs[0].q)).size;
check('every first FAQ question is unique', uniqueFaq1 === 290, `got ${uniqueFaq1} unique`);
const genericExample = 'enter your own numbers and the result updates at once';
check(
  'no calculator keeps the old generic example',
  !calculators.some((c) => c.example.toLowerCase().includes(genericExample)),
);
check(
  'no visible calculator text contains an underscore',
  !calculators.some((c) =>
    [c.description, c.example, ...c.steps, ...c.faqs.flatMap((f) => [f.q, f.a])].some((t) => t.includes('_')),
  ),
);

console.log(failures === 0 ? '\nAll checks passed' : `\n${failures} check(s) failed`);
process.exit(failures === 0 ? 0 : 1);
