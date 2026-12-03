// Regenerate per-calculator content for the EasyCalc app.
// Run with: npx tsx scripts/generate-content.ts
// It rewrites src/lib/calculators.ts in place, replacing only the
// example, steps and faqs of each calculator. Slugs, names, categories,
// descriptions, kinds, params, inputs and outputs are never touched.
// Every worked example uses the calculator's own input labels and the
// real result computed from its default values, so each example is
// specific to that calculator instead of a shared template.
// Text rules: no sentence dots, no commas outside numbers, no hyphens
// between words and no underscores. Numbers keep their decimal dot.
import { calculators } from '../src/lib/calculators';
import { compute } from '../src/lib/formulas';
import { formatValue } from '../src/lib/format';
import { cleanText } from '../src/lib/text';
import type { Calculator, CalcInput, Faq } from '../src/lib/types';
import { writeFileSync } from 'fs';

const MONEY_KEYS = new Set([
  'principal', 'cost', 'gain', 'price', 'bill', 'income', 'goal',
  'monthlySalary', 'monthly', 'monthlyPayment', 'revenue', 'fixedCost',
  'variableCost', 'buyPrice', 'sellPrice', 'futureValue',
]);

const fmtNum = (v: number) => v.toLocaleString('en-US', { maximumFractionDigits: 2 });

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
// Dates in visible text are written as words (1 Jan 2026) so no hyphen
// ever appears in a sentence. The stored input value stays ISO.
const fmtDate = (iso: string): string => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso));
  if (!m) return String(iso);
  return `${Number(m[3])} ${MONTHS[Number(m[2]) - 1]} ${m[1]}`;
};

function fmtInput(inp: CalcInput): string {
  if (inp.type === 'select') {
    const opt = (inp.options || []).find((o) => String(o.value) === String(inp.defaultValue));
    return opt ? String(opt.label) : String(inp.defaultValue);
  }
  if (inp.type === 'date') return fmtDate(String(inp.defaultValue));
  const n = Number(inp.defaultValue);
  let s = Number.isFinite(n) ? fmtNum(n) : String(inp.defaultValue);
  if (MONEY_KEYS.has(inp.key)) s = '$' + s;
  if (inp.unit === '%') return s + '%';
  if (inp.unit) return s + ' ' + inp.unit;
  return s;
}

const art = (w: string) => (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w;

interface Ctx {
  calc: Calculator;
  vals: Record<string, number | string>;
  res: Record<string, number | string>;
  nameLower: string;
  topic: string;
  I: (key: string) => string;
  L: (key: string) => string;
  O: (key: string) => string;
  // Years with a unit even when the input data has none ("5 years").
  Y: () => string;
  inPhrases: string;
}

function makeCtx(calc: Calculator): Ctx {
  const vals = Object.fromEntries(calc.inputs.map((i) => [i.key, i.defaultValue]));
  const res = compute(calc.kind, vals, calc.params || {});
  const inp = (key: string) => calc.inputs.find((i) => i.key === key)!;
  const nameLower = calc.name.toLowerCase();
  const topic = calc.name.replace(/ calculator$/i, '').toLowerCase();
  return {
    calc,
    vals,
    res,
    nameLower,
    topic,
    I: (key: string) => fmtInput(inp(key)),
    L: (key: string) => inp(key).label.toLowerCase(),
    O: (key: string) => {
      const v = formatValue(calc, key, res[key]);
      // A computed date result is shown as words, never as an ISO date.
      return fmtDate(v);
    },
    Y: () => {
      const yi = calc.inputs.find((i) => i.key === 'years');
      if (!yi) return '';
      const s = fmtInput(yi);
      return yi.unit ? s : s + ' years';
    },
    inPhrases: calc.inputs
      .map((i) => `${i.label.toLowerCase()} of ${fmtInput(i)}`)
      .join(' and '),
  };
}

interface Built {
  example: string;
  steps: string[];
  faq1: Faq;
  tip: Faq;
}

const shapeOf = (c: Ctx): string =>
  c.topic
    .replace(/^area of /, '')
    .replace(/^volume of /, '')
    .replace(/^perimeter of /, '')
    .replace(/^circumference of /, '')
    .replace(/^a /, '');

const genericSteps = (c: Ctx): string[] => [
  ...c.calc.inputs.slice(0, 3).map((i) => `Type your ${i.label.toLowerCase()}`),
  'Read your result at once',
];

const DECIMALS_TIP: Faq = {
  q: 'Can I use decimals here',
  a: 'Yes type any number with a dot for decimals and the answer updates at once',
};

function build(c: Ctx, index: number): Built & { faq2: Faq } {
  const k = c.calc.kind;
  const t = c.topic;
  const withName = (sentence: string) => `With the ${c.nameLower} ${sentence}`;
  let b: Built;

  switch (k) {
    case 'loan-payment': {
      const loanWord = t.endsWith('loan') ? t : `${t} loan`;
      b = {
        example: withName(
          `${art(loanWord)} of ${c.I('principal')} at ${c.I('rate')} for ${c.I('years')} costs ${c.O('monthly')} a month and ${c.O('total')} in total`,
        ),
        steps: [
          `Type the ${loanWord} amount you want to borrow`,
          'Type the yearly rate from your lender',
          'Type how many years you will take to repay',
          'Read the monthly payment at the top of the result card',
        ],
        faq1: {
          q: `What is the monthly payment on ${art(loanWord)} of ${c.I('principal')} at ${c.I('rate')} for ${c.I('years')}`,
          a: `About ${c.O('monthly')} a month with ${c.O('interest')} interest in total`,
        },
        tip: {
          q: `How can I pay less interest on my ${loanWord}`,
          a: 'A shorter term or a lower rate cuts the total interest a lot even if the monthly payment rises a little',
        },
      };
      break;
    }
    case 'loan-payoff':
      b = {
        example: withName(
          `a balance of ${c.I('principal')} at ${c.I('rate')} with a monthly payment of ${c.I('monthlyPayment')} takes about ${c.O('result')} months to clear`,
        ),
        steps: [
          'Type the balance you owe today',
          'Type the yearly rate on the account',
          'Type the amount you can pay each month',
          'Read how many months it takes to be clear',
        ],
        faq1: {
          q: `How long to clear a ${c.I('principal')} balance at ${c.I('rate')} paying ${c.I('monthlyPayment')} a month`,
          a: `About ${c.O('result')} months with ${c.O('totalInterest')} interest in total`,
        },
        tip: {
          q: 'What if my payment only covers the interest',
          a: 'Then the balance never falls so raise the payment above the monthly interest charge',
        },
      };
      break;
    case 'mortgage-afford':
      b = {
        example: withName(
          `a yearly income of ${c.I('income')} at ${c.I('rate')} for ${c.I('years')} affords about ${c.O('monthly')} a month and a loan near ${c.O('result')}`,
        ),
        steps: [
          'Type your yearly income before tax',
          'Type the yearly rate you expect',
          'Type the loan term in years',
          'Read the loan amount you can afford',
        ],
        faq1: {
          q: `How much home can I afford on ${c.I('income')} a year`,
          a: `About ${c.O('result')} with a monthly payment near ${c.O('monthly')}`,
        },
        tip: {
          q: 'Why is the affordable payment lower than my income suggests',
          a: 'Lenders keep the payment near 28 percent of income so the loan stays safe to repay',
        },
      };
      break;
    case 'compound-interest':
      b = {
        example: withName(
          `${c.I('principal')} at ${c.I('rate')} for ${c.Y()} grows to ${c.O('total')} and earns ${c.O('interest')} in interest`,
        ),
        steps: [
          'Type the amount you start with',
          'Type the yearly rate you expect',
          'Type how many years the money stays invested',
          'Pick yearly or monthly compounding and read the future value',
        ],
        faq1: {
          q: `What is ${c.I('principal')} worth after ${c.Y()} at ${c.I('rate')}`,
          a: `About ${c.O('total')} with ${c.O('interest')} earned in interest`,
        },
        tip: {
          q: 'Why does compounding beat simple interest over time',
          a: 'You earn interest on your interest so growth speeds up every year',
        },
      };
      break;
    case 'simple-interest':
      b = {
        example: withName(
          `${c.I('principal')} at ${c.I('rate')} for ${c.Y()} earns ${c.O('interest')} in interest and totals ${c.O('total')}`,
        ),
        steps: [
          'Type the starting amount',
          'Type the yearly rate',
          'Type the number of years',
          'Read the interest and the total',
        ],
        faq1: {
          q: `How much interest does ${c.I('principal')} earn at ${c.I('rate')} for ${c.Y()}`,
          a: `About ${c.O('interest')} in interest for a total of ${c.O('total')}`,
        },
        tip: {
          q: 'When is simple interest used',
          a: 'Short loans and simple savings often use it because the interest stays flat every year',
        },
      };
      break;
    case 'future-value': {
      if (/inflation/i.test(c.calc.name)) {
        b = {
          example: withName(
            `if prices rise ${c.I('rate')} a year then ${c.I('principal')} of shopping costs about ${c.O('total')} in ${c.Y()}`,
          ),
          steps: [
            'Type the amount today',
            'Type the yearly inflation rate',
            'Type how many years ahead to look',
            'Read what the same shopping will cost',
          ],
          faq1: {
            q: `What will ${c.I('principal')} of shopping cost in ${c.Y()} at ${c.I('rate')} inflation`,
            a: `About ${c.O('total')}`,
          },
          tip: {
            q: 'Does inflation ever fall',
            a: 'Yes prices can fall too and then the same money buys more',
          },
        };
      } else {
        b = {
          example: withName(
            `${c.I('principal')} at ${c.I('rate')} for ${c.Y()} grows to ${c.O('total')} with ${c.O('interest')} growth`,
          ),
          steps: [
            'Type the amount you start with',
            'Type the yearly rate',
            'Type how many years it grows',
            'Read the future value and the growth',
          ],
          faq1: {
            q: `What is ${c.I('principal')} worth in ${c.Y()} at ${c.I('rate')}`,
            a: `About ${c.O('total')}`,
          },
          tip: {
            q: 'What makes the future value grow fastest',
            a: 'More years and a higher rate both help and time matters more than most people expect',
          },
        };
      }
      break;
    }
    case 'present-value':
      b = {
        example: withName(
          `${c.I('futureValue')} in ${c.Y()} at ${c.I('rate')} is worth ${c.O('result')} today`,
        ),
        steps: [
          'Type the future amount',
          'Type the yearly rate',
          'Type how many years away it is',
          'Read what it is worth today',
        ],
        faq1: {
          q: `What is ${c.I('futureValue')} in ${c.Y()} worth today at ${c.I('rate')}`,
          a: `About ${c.O('result')} today`,
        },
        tip: {
          q: 'Why is a future sum worth less today',
          a: 'Money today can earn interest so a later payment is always worth a little less',
        },
      };
      break;
    case 'monthly-savings':
      b = {
        example: withName(
          `to reach ${c.I('goal')} in ${c.Y()} at ${c.I('rate')} save about ${c.O('monthly')} a month`,
        ),
        steps: [
          'Type your savings goal',
          'Type the yearly rate you expect',
          'Type how many years you have',
          'Read the monthly amount to save',
        ],
        faq1: {
          q: `How much a month to save ${c.I('goal')} in ${c.Y()}`,
          a: `About ${c.O('monthly')} a month`,
        },
        tip: {
          q: 'What if I start a year later',
          a: 'The monthly amount jumps a lot so starting early is the easiest way to reach a goal',
        },
      };
      break;
    case 'retirement':
      b = {
        example: withName(
          `starting with ${c.I('principal')} and saving ${c.I('monthly')} a month from age ${c.I('currentAge')} to ${c.I('retireAge')} at ${c.I('rate')} gives about ${c.O('total')}`,
        ),
        steps: [
          'Type the savings you have now',
          'Type what you can save each month',
          'Type your current age and your retirement age',
          'Read your savings at retirement',
        ],
        faq1: {
          q: `What will I have at age ${c.I('retireAge')} if I save ${c.I('monthly')} a month from age ${c.I('currentAge')}`,
          a: `About ${c.O('total')} at a ${c.I('rate')} yearly return`,
        },
        tip: {
          q: 'What matters most for retirement savings',
          a: 'Starting early beats saving more later because growth has more years to work',
        },
      };
      break;
    case 'salary-monthly':
      b = {
        example: withName(
          `${c.I('monthlySalary')} a month means ${c.O('annual')} a year and about ${c.O('hourly')} an hour`,
        ),
        steps: [
          'Type your monthly salary',
          'Read the yearly weekly and hourly pay at once',
          'Change the salary to compare a new job offer',
        ],
        faq1: {
          q: `What is ${c.I('monthlySalary')} a month in yearly pay`,
          a: `About ${c.O('annual')} a year or ${c.O('hourly')} an hour`,
        },
        tip: {
          q: 'Is overtime included in the hourly rate',
          a: 'No it uses a plain 40 hour week so add overtime on top if you earn it',
        },
      };
      break;
    case 'salary-hourly':
      b = {
        example: withName(
          `${c.I('hourlyRate')} an hour for ${c.I('hoursPerWeek')} hours a week means ${c.O('weekly')} a week and ${c.O('annual')} a year`,
        ),
        steps: [
          'Type your hourly rate',
          'Type your hours each week',
          'Read the weekly monthly and yearly pay',
        ],
        faq1: {
          q: `What is ${c.I('hourlyRate')} an hour for ${c.I('hoursPerWeek')} hours a week`,
          a: `About ${c.O('annual')} a year`,
        },
        tip: {
          q: 'How many weeks does the year use',
          a: 'It uses 52 weeks so holidays and unpaid leave are not taken out',
        },
      };
      break;
    case 'tax-simple':
      b = {
        example: withName(
          `an income of ${c.I('income')} at ${c.I('rate')} the tax is ${c.O('tax')} and you keep ${c.O('afterTax')}`,
        ),
        steps: [
          'Type your income',
          'Type the tax rate that applies to you',
          'Read the tax and the amount you keep',
        ],
        faq1: {
          q: `How much tax on ${c.I('income')} at ${c.I('rate')}`,
          a: `About ${c.O('tax')} in tax and ${c.O('afterTax')} left after tax`,
        },
        tip: {
          q: 'Is this the exact tax I will pay',
          a: 'No it is a flat rate estimate so real tax bands and allowances can change it',
        },
      };
      break;
    case 'tip':
      b = {
        example: withName(
          `a bill of ${c.I('bill')} with a ${c.I('tipPercent')} tip is ${c.O('total')} in total and ${c.O('perPerson')} each for ${c.I('people')} people`,
        ),
        steps: [
          'Type the bill total',
          'Type the tip you want to leave',
          'Type how many people share the bill',
          'Read the tip and what each person pays',
        ],
        faq1: {
          q: `What is the tip on a ${c.I('bill')} bill at ${c.I('tipPercent')}`,
          a: `About ${c.O('tip')} in tip for a total of ${c.O('total')}`,
        },
        tip: {
          q: 'How do I split a bill fairly',
          a: 'Split the total with the tip included so everyone pays the same share',
        },
      };
      break;
    case 'discount':
      b = {
        example: withName(
          `${c.I('price')} with ${c.I('discountPercent')} off costs ${c.O('result')} and you save ${c.O('saved')}`,
        ),
        steps: [
          'Type the price before the discount',
          'Type the discount percent',
          'Read the sale price and what you save',
        ],
        faq1: {
          q: `What is ${c.I('price')} with ${c.I('discountPercent')} off`,
          a: `About ${c.O('result')} and you save ${c.O('saved')}`,
        },
        tip: {
          q: 'How do I check a sale price fast',
          a: 'Take the discount off 100 and multiply it by the price',
        },
      };
      break;
    case 'percent-of':
      b = {
        example: withName(
          `${c.I('percent')} of ${c.I('value')} is ${c.O('result')} and ${c.I('value')} plus ${c.I('percent')} is ${c.O('plus')}`,
        ),
        steps: ['Type the amount', 'Type the percent you need', 'Read the result at once'],
        faq1: {
          q: `What is ${c.I('percent')} of ${c.I('value')}`,
          a: `About ${c.O('result')}`,
        },
        tip: {
          q: 'How do I find 10 percent fast',
          a: 'Move the dot one place left in the number',
        },
      };
      break;
    case 'percent-change':
      b = {
        example: withName(
          `from ${c.I('oldValue')} to ${c.I('newValue')} is a change of ${c.O('result')} and a difference of ${c.O('difference')}`,
        ),
        steps: ['Type the old value', 'Type the new value', 'Read the percent change and the difference'],
        faq1: {
          q: `What is the change from ${c.I('oldValue')} to ${c.I('newValue')}`,
          a: `About ${c.O('result')}`,
        },
        tip: {
          q: 'What does a minus result mean',
          a: 'The value fell instead of rising',
        },
      };
      break;
    case 'roi':
      b = {
        example: withName(
          `spend ${c.I('cost')} and gain ${c.I('gain')} for a profit of ${c.O('profit')} and a return of ${c.O('result')}`,
        ),
        steps: ['Type what it cost', 'Type what you gained', 'Read the return and the profit'],
        faq1: {
          q: `What is the return on ${c.I('cost')} spent for ${c.I('gain')} gained`,
          a: `About ${c.O('result')} with a profit of ${c.O('profit')}`,
        },
        tip: {
          q: 'What is a good ROI',
          a: 'Any return above zero beats losing money and higher is better if the risk is fair',
        },
      };
      break;
    case 'profit-margin':
      b = {
        example: withName(
          `revenue of ${c.I('revenue')} with costs of ${c.I('cost')} leaves ${c.O('profit')} profit and a margin of ${c.O('result')}`,
        ),
        steps: ['Type the revenue', 'Type the costs', 'Read the profit and the margin'],
        faq1: {
          q: `What is the margin on ${c.I('revenue')} revenue with ${c.I('cost')} costs`,
          a: `About ${c.O('result')} with ${c.O('profit')} profit`,
        },
        tip: {
          q: 'Margin or markup which one should I use',
          a: 'Margin shows profit as a share of price and markup shows it as a share of cost',
        },
      };
      break;
    case 'markup':
      b = {
        example: withName(
          `buy at ${c.I('cost')} and sell at ${c.I('price')} for a profit of ${c.O('profit')} and a markup of ${c.O('result')}`,
        ),
        steps: ['Type the cost', 'Type the selling price', 'Read the markup and the profit'],
        faq1: {
          q: `What is the markup from ${c.I('cost')} to ${c.I('price')}`,
          a: `About ${c.O('result')} with ${c.O('profit')} profit`,
        },
        tip: {
          q: 'How do I set a price from a markup',
          a: 'Multiply the cost by one plus the markup you want',
        },
      };
      break;
    case 'break-even':
      b = {
        example: withName(
          `with fixed costs of ${c.I('fixedCost')} and a price of ${c.I('price')} and a cost of ${c.I('variableCost')} per unit you break even at ${c.O('result')} units`,
        ),
        steps: [
          'Type your fixed costs',
          'Type the price per unit',
          'Type the cost to make one unit',
          'Read how many units you must sell',
        ],
        faq1: {
          q: `How many units to break even with ${c.I('fixedCost')} fixed costs`,
          a: `About ${c.O('result')} units`,
        },
        tip: {
          q: 'What lowers the break even point',
          a: 'Lower fixed costs or a higher price per unit both help',
        },
      };
      break;
    case 'bmi': {
      const r = Number(c.res.result);
      const band = r < 18.5 ? 'underweight' : r < 25 ? 'in the healthy range' : r < 30 ? 'overweight' : 'in the obese range';
      b = {
        example: withName(`at ${c.I('weight')} and ${c.I('height')} your BMI is ${c.O('result')} which is ${band}`),
        steps: ['Type your weight in kilograms', 'Type your height in centimetres', 'Read your BMI at once'],
        faq1: {
          q: `What is my BMI at ${c.I('weight')} and ${c.I('height')}`,
          a: `About ${c.O('result')} which is ${band}`,
        },
        tip: {
          q: 'What is a healthy BMI',
          a: 'Between 18.5 and 25 is the usual healthy range for most adults',
        },
      };
      break;
    }
    case 'bmr':
      b = {
        example: withName(
          `at ${c.I('weight')} and ${c.I('height')} and age ${c.I('age')} your body burns about ${c.O('result')} calories a day at rest`,
        ),
        steps: ['Type your weight', 'Type your height', 'Type your age and pick your gender', 'Read the calories you burn at rest'],
        faq1: {
          q: 'How many calories do I burn at rest',
          a: `About ${c.O('result')} a day`,
        },
        tip: {
          q: 'Does BMR include exercise',
          a: 'No it is only the energy for rest so add activity on top',
        },
      };
      break;
    case 'tdee':
      b = {
        example: withName(
          `at ${c.I('weight')} and ${c.I('height')} and age ${c.I('age')} you burn about ${c.O('result')} calories a day with your activity level`,
        ),
        steps: ['Type your weight and height', 'Type your age and pick your gender', 'Pick your activity level', 'Read your daily calories'],
        faq1: {
          q: 'How many calories do I need each day',
          a: `About ${c.O('result')} a day to hold your weight steady`,
        },
        tip: {
          q: 'How do I lose weight with this number',
          a: 'Eat a few hundred calories less a day and move a little more',
        },
      };
      break;
    case 'body-fat':
      b = {
        example: withName(`with a waist of ${c.I('waist')} and a neck of ${c.I('neck')} your body fat is about ${c.O('result')}`),
        steps: [
          'Measure your waist at the belly button',
          'Measure your neck just below the chin',
          'Type your height and pick your gender',
          'Read your body fat percent',
        ],
        faq1: {
          q: 'What is my body fat percent',
          a: `About ${c.O('result')}`,
        },
        tip: {
          q: 'How exact is this estimate',
          a: 'It is a tape measure estimate so a scan is more exact but this is a good guide',
        },
      };
      break;
    case 'ideal-weight':
      b = {
        example: withName(`at a height of ${c.I('height')} the ideal weight is about ${c.O('result')} kg`),
        steps: ['Type your height in centimetres', 'Pick your gender', 'Read your ideal weight'],
        faq1: {
          q: `What is the ideal weight for ${c.I('height')}`,
          a: `About ${c.O('result')} kg`,
        },
        tip: {
          q: 'Is ideal weight the same for everyone',
          a: 'No frame size and muscle change it so use it as a guide only',
        },
      };
      break;
    case 'water-intake':
      b = {
        example: withName(`at ${c.I('weight')} you need about ${c.O('result')} litres of water a day`),
        steps: ['Type your weight in kilograms', 'Read how much water to drink each day'],
        faq1: {
          q: `How much water should I drink at ${c.I('weight')}`,
          a: `About ${c.O('result')} litres a day`,
        },
        tip: {
          q: 'Do I need more water on hot days',
          a: 'Yes heat and exercise both raise how much you need',
        },
      };
      break;
    case 'heart-rate-max':
      b = {
        example: withName(`at age ${c.I('age')} your top heart rate is about ${c.O('result')} beats a minute`),
        steps: ['Type your age', 'Read your top heart rate'],
        faq1: {
          q: `What is my top heart rate at age ${c.I('age')}`,
          a: `About ${c.O('result')} beats a minute`,
        },
        tip: {
          q: 'Should I train at my top rate',
          a: 'No most training stays well below it and a doctor can advise safe limits',
        },
      };
      break;
    case 'calorie-burn':
      b = {
        example: withName(
          `${c.I('minutes')} at this effort burns about ${c.O('result')} calories for a weight of ${c.I('weight')}`,
        ),
        steps: ['Type your weight', 'Type how many minutes you move', 'Type the activity effort', 'Read the calories burned'],
        faq1: {
          q: `How many calories do I burn in ${c.I('minutes')}`,
          a: `About ${c.O('result')} calories`,
        },
        tip: {
          q: 'What raises the calories burned',
          a: 'More time more effort and more body weight all raise it',
        },
      };
      break;
    case 'pace':
      b = {
        example: withName(`${c.I('minutes')} for ${c.I('distance')} gives a pace of ${c.O('result')} minutes per km`),
        steps: ['Type your total minutes', 'Type the distance in kilometres', 'Read your pace per kilometre'],
        faq1: {
          q: `What is my pace for ${c.I('distance')} in ${c.I('minutes')}`,
          a: `About ${c.O('result')} minutes per km`,
        },
        tip: {
          q: 'How do I run faster',
          a: 'Short fast runs mixed with easy long runs build pace over weeks',
        },
      };
      break;
    case 'area-circle':
    case 'area-rect':
    case 'area-triangle':
    case 'area-square':
    case 'area-trapezoid':
    case 'area-ellipse': {
      const shape = shapeOf(c);
      b = {
        example: withName(`a ${shape} with ${c.inPhrases} has an area of ${c.O('result')}`),
        steps: [...c.calc.inputs.map((i) => `Type the ${i.label.toLowerCase()}`), 'Read the area at once'],
        faq1: {
          q: `What is the area of a ${shape} with ${c.inPhrases}`,
          a: `About ${c.O('result')}`,
        },
        tip: {
          q: 'How do I measure this in real life',
          a: 'Measure twice in the same unit and the area comes out right',
        },
      };
      break;
    }
    case 'volume-box':
    case 'volume-sphere':
    case 'volume-cylinder':
    case 'volume-cone': {
      const shape = shapeOf(c);
      const label = /^area of |^volume of |^perimeter of /.test(t) ? `a ${shape}` : `the ${t} calculator`;
      b = {
        example: `${label.charAt(0).toUpperCase() + label.slice(1)} with ${c.inPhrases} has a volume of ${c.O('result')}`,
        steps: [...c.calc.inputs.map((i) => `Type the ${i.label.toLowerCase()}`), 'Read the volume at once'],
        faq1: {
          q: `What is the volume of ${label} with ${c.inPhrases}`,
          a: `About ${c.O('result')}`,
        },
        tip: {
          q: 'What unit is the volume in',
          a: 'Volume is in cubic units so keep every side in the same unit',
        },
      };
      break;
    }
    case 'perimeter-rect': {
      const shape = shapeOf(c);
      b = {
        example: withName(`a ${shape} with ${c.inPhrases} has a perimeter of ${c.O('result')}`),
        steps: [...c.calc.inputs.map((i) => `Type the ${i.label.toLowerCase()}`), 'Read the perimeter at once'],
        faq1: {
          q: `What is the perimeter of a ${shape} with ${c.inPhrases}`,
          a: `About ${c.O('result')}`,
        },
        tip: {
          q: 'How do I measure this in real life',
          a: 'Measure twice in the same unit and the answer comes out right',
        },
      };
      break;
    }
    case 'circumference':
      b = {
        example: withName(`a circle with ${c.inPhrases} has a circumference of ${c.O('result')}`),
        steps: ['Type the radius', 'Read the circumference at once'],
        faq1: {
          q: `What is the circumference of a circle with ${c.inPhrases}`,
          a: `About ${c.O('result')}`,
        },
        tip: {
          q: 'How do I measure this in real life',
          a: 'Measure twice in the same unit and the answer comes out right',
        },
      };
      break;
    case 'pythagorean':
      b = {
        example: withName(`with ${c.inPhrases} the longest side is ${c.O('result')}`),
        steps: ['Type side A', 'Type side B', 'Read the longest side'],
        faq1: {
          q: `What is the longest side with ${c.inPhrases}`,
          a: `About ${c.O('result')}`,
        },
        tip: {
          q: 'When do I use this',
          a: 'It finds the long side of a right angle triangle from the two short sides',
        },
      };
      break;
    case 'slope':
      b = {
        example: withName(
          `from ${c.I('x1')} and ${c.I('y1')} to ${c.I('x2')} and ${c.I('y2')} the slope is ${c.O('result')}`,
        ),
        steps: ['Type the first point', 'Type the second point', 'Read the slope'],
        faq1: {
          q: `What is the slope from ${c.I('x1')} and ${c.I('y1')} to ${c.I('x2')} and ${c.I('y2')}`,
          a: `About ${c.O('result')}`,
        },
        tip: {
          q: 'What does the slope tell me',
          a: 'It tells how steep a line is and which way it climbs',
        },
      };
      break;
    case 'mean3':
      b = {
        example: withName(
          `the average of ${c.I('value1')} and ${c.I('value2')} and ${c.I('value3')} is ${c.O('result')} and the total is ${c.O('total')}`,
        ),
        steps: ['Type the first number', 'Type the second number', 'Type the third number', 'Read the average and the total'],
        faq1: {
          q: `What is the average of ${c.I('value1')} and ${c.I('value2')} and ${c.I('value3')}`,
          a: `About ${c.O('result')}`,
        },
        tip: {
          q: 'Is the average the same as the middle value',
          a: 'No the average adds all values and shares them out evenly',
        },
      };
      break;
    case 'gpa':
      b = {
        example: withName(
          `with ${c.I('totalPoints')} grade points across ${c.I('totalCredits')} credits your GPA is ${c.O('result')}`,
        ),
        steps: ['Type your total grade points', 'Type your total credits', 'Read your GPA'],
        faq1: {
          q: `What is my GPA with ${c.I('totalPoints')} points and ${c.I('totalCredits')} credits`,
          a: `About ${c.O('result')}`,
        },
        tip: {
          q: 'What is a good GPA',
          a: 'It depends on your school but near the top of the scale is strong',
        },
      };
      break;
    case 'square-root':
      b = {
        example: withName(`the square root of ${c.I('value')} is ${c.O('result')}`),
        steps: ['Type the number', 'Read the square root at once'],
        faq1: {
          q: `What is the square root of ${c.I('value')}`,
          a: `About ${c.O('result')}`,
        },
        tip: DECIMALS_TIP,
      };
      break;
    case 'power':
      b = {
        example: withName(`${c.I('base')} to the power of ${c.I('exponent')} is ${c.O('result')}`),
        steps: ['Type the base number', 'Type the exponent', 'Read the answer at once'],
        faq1: {
          q: `What is ${c.I('base')} to the power of ${c.I('exponent')}`,
          a: `About ${c.O('result')}`,
        },
        tip: {
          q: 'What does the exponent mean',
          a: 'It tells how many times to multiply the base by itself',
        },
      };
      break;
    case 'log10':
      b = {
        example: withName(`the log of ${c.I('value')} is ${c.O('result')}`),
        steps: ['Type the number', 'Read the log at once'],
        faq1: {
          q: `What is the log of ${c.I('value')}`,
          a: `About ${c.O('result')}`,
        },
        tip: {
          q: 'What is a log used for',
          a: 'It turns big ranges into small steps so huge numbers stay easy to compare',
        },
      };
      break;
    case 'factorial':
      b = {
        example: withName(`${c.I('value')} factorial is ${c.O('result')}`),
        steps: ['Type a whole number', 'Read the factorial at once'],
        faq1: {
          q: `What is ${c.I('value')} factorial`,
          a: `About ${c.O('result')}`,
        },
        tip: {
          q: 'What does factorial mean',
          a: 'It multiplies every whole number from one up to your number',
        },
      };
      break;
    case 'add':
      b = {
        example: withName(`${c.I('value1')} plus ${c.I('value2')} is ${c.O('result')}`),
        steps: ['Type the first number', 'Type the second number', 'Read the answer at once'],
        faq1: {
          q: `What is ${c.I('value1')} plus ${c.I('value2')}`,
          a: `About ${c.O('result')}`,
        },
        tip: DECIMALS_TIP,
      };
      break;
    case 'subtract':
      b = {
        example: withName(`${c.I('value1')} minus ${c.I('value2')} is ${c.O('result')}`),
        steps: ['Type the first number', 'Type the second number', 'Read the answer at once'],
        faq1: {
          q: `What is ${c.I('value1')} minus ${c.I('value2')}`,
          a: `About ${c.O('result')}`,
        },
        tip: {
          q: 'What if the answer is minus',
          a: 'It means the second number is bigger than the first',
        },
      };
      break;
    case 'multiply':
      b = {
        example: withName(`${c.I('value1')} times ${c.I('value2')} is ${c.O('result')}`),
        steps: ['Type the first number', 'Type the second number', 'Read the answer at once'],
        faq1: {
          q: `What is ${c.I('value1')} times ${c.I('value2')}`,
          a: `About ${c.O('result')}`,
        },
        tip: DECIMALS_TIP,
      };
      break;
    case 'divide':
      b = {
        example: withName(`${c.I('value2')} divided by ${c.I('value1')} is ${c.O('result')}`),
        steps: ['Type the first number', 'Type the second number', 'Read the answer at once'],
        faq1: {
          q: `What is ${c.I('value2')} divided by ${c.I('value1')}`,
          a: `About ${c.O('result')}`,
        },
        tip: {
          q: 'What if I divide by zero',
          a: 'The answer is zero here so use a number above zero',
        },
      };
      break;
    case 'convert-linear': {
      const inLab = c.L('value');
      const outLab = c.calc.outputs[0].label.toLowerCase();
      b = {
        example: withName(`${c.I('value')} ${inLab} is ${c.O('result')} ${outLab}`),
        steps: ['Type the value to convert', 'Read the converted value at once', 'Change the value to convert another one'],
        faq1: {
          q: `What is ${c.I('value')} ${inLab} in ${outLab}`,
          a: `About ${c.O('result')} ${outLab}`,
        },
        tip: {
          q: 'Why does the result show two decimals',
          a: 'Two decimals keep the answer tidy and easy to read',
        },
      };
      break;
    }
    case 'convert-temp-cf':
      b = {
        example: withName(`${c.I('value')} celsius is ${c.O('result')} fahrenheit`),
        steps: ['Type the value in celsius', 'Read the fahrenheit value at once'],
        faq1: {
          q: `What is ${c.I('value')} celsius in fahrenheit`,
          a: `About ${c.O('result')} fahrenheit`,
        },
        tip: {
          q: 'What is the freezing point of water',
          a: 'It is 0 celsius which is 32 fahrenheit',
        },
      };
      break;
    case 'convert-temp-fc':
      b = {
        example: withName(`${c.I('value')} fahrenheit is ${c.O('result')} celsius`),
        steps: ['Type the value in fahrenheit', 'Read the celsius value at once'],
        faq1: {
          q: `What is ${c.I('value')} fahrenheit in celsius`,
          a: `About ${c.O('result')} celsius`,
        },
        tip: {
          q: 'What is the boiling point of water',
          a: 'It is 100 celsius which is 212 fahrenheit',
        },
      };
      break;
    case 'paint':
      b = {
        example: withName(
          `a wall ${c.I('length')} by ${c.I('width')} has an area of ${c.O('area')} and needs about ${c.O('result')} litres of paint`,
        ),
        steps: ['Type the length of the wall', 'Type the width of the wall', 'Read the paint needed in litres'],
        faq1: {
          q: `How much paint for a ${c.I('length')} by ${c.I('width')} wall`,
          a: `About ${c.O('result')} litres for one coat`,
        },
        tip: {
          q: 'Should I buy extra paint',
          a: 'Yes buy a little extra for touch ups and a second coat',
        },
      };
      break;
    case 'material':
      b = {
        example: withName(
          `a length of ${c.I('length')} and a width of ${c.I('width')} gives an area of ${c.O('area')} and you need about ${c.O('result')} units`,
        ),
        steps: ['Type the length of the area', 'Type the width of the area', 'Read how many units you need'],
        faq1: {
          q: `How many units for a ${c.I('length')} by ${c.I('width')} area`,
          a: `About ${c.O('result')} units`,
        },
        tip: {
          q: 'Should I buy extra units',
          a: 'Yes buy about 10 percent extra for cuts and breakage',
        },
      };
      break;
    case 'age':
      b = {
        example: withName(`born on ${c.I('birthDate')} you are ${c.O('result')} years old which is ${c.O('days')} days`),
        steps: ['Type your date of birth', 'Read your age in years months and days'],
        faq1: {
          q: `How old am I if I was born on ${c.I('birthDate')}`,
          a: `About ${c.O('result')} years old`,
        },
        tip: {
          q: 'Does it count leap years',
          a: 'Yes the count uses real calendar dates',
        },
      };
      break;
    case 'date-diff': {
      b = {
        example: withName(
          `from ${c.I('startDate')} to ${c.I('endDate')} is ${c.O('result')} days which is about ${c.O('weeks')} weeks`,
        ),
        steps: ['Pick the start date', 'Pick the end date', 'Read the days and weeks between them'],
        faq1: {
          q: `How many days from ${c.I('startDate')} to ${c.I('endDate')}`,
          a: `About ${c.O('result')} days`,
        },
        tip: {
          q: 'Are both end dates counted',
          a: 'The count is the gap between the dates so the end date itself is not added',
        },
      };
      break;
    }
    case 'add-days': {
      b = {
        example: withName(`${c.I('days')} days after ${c.I('startDate')} is ${c.O('result')}`),
        steps: ['Pick the start date', 'Type how many days to add', 'Read the new date'],
        faq1: {
          q: `What date is ${c.I('days')} days after ${c.I('startDate')}`,
          a: `${c.O('result')}`,
        },
        tip: {
          q: 'Can I use a minus number to go back in time',
          a: 'Yes a minus number counts back to an earlier date',
        },
      };
      break;
    }
    case 'distance':
      b = {
        example: withName(`at a speed of ${c.I('speed')} for ${c.I('time')} you travel ${c.O('result')}`),
        steps: ['Type your speed', 'Type the time you travel', 'Read the distance'],
        faq1: {
          q: `How far at a speed of ${c.I('speed')} for ${c.I('time')}`,
          a: `About ${c.O('result')}`,
        },
        tip: {
          q: 'Do the units have to match',
          a: 'Yes keep speed and time in the same units or the answer will be off',
        },
      };
      break;
    case 'speed':
      b = {
        example: withName(`cover ${c.I('distance')} in ${c.I('time')} and your speed is ${c.O('result')}`),
        steps: ['Type the distance', 'Type the time it takes', 'Read your speed'],
        faq1: {
          q: `What is my speed for ${c.I('distance')} in ${c.I('time')}`,
          a: `About ${c.O('result')}`,
        },
        tip: {
          q: 'Do the units have to match',
          a: 'Yes keep distance and time in the same units or the answer will be off',
        },
      };
      break;
    case 'time-taken':
      b = {
        example: withName(`cover ${c.I('distance')} at a speed of ${c.I('speed')} and it takes ${c.O('result')}`),
        steps: ['Type the distance', 'Type your speed', 'Read how long it takes'],
        faq1: {
          q: `How long to cover ${c.I('distance')} at a speed of ${c.I('speed')}`,
          a: `About ${c.O('result')}`,
        },
        tip: {
          q: 'Do the units have to match',
          a: 'Yes keep distance and speed in the same units or the answer will be off',
        },
      };
      break;
    case 'kinetic':
      b = {
        example: withName(`a mass of ${c.I('mass')} at ${c.I('velocity')} has ${c.O('result')} joules of energy`),
        steps: ['Type the mass in kilograms', 'Type the velocity', 'Read the energy'],
        faq1: {
          q: `What is the energy of ${c.I('mass')} at ${c.I('velocity')}`,
          a: `About ${c.O('result')} joules`,
        },
        tip: {
          q: 'What raises kinetic energy most',
          a: 'Speed matters most because it is squared in the formula',
        },
      };
      break;
    case 'density':
      b = {
        example: withName(`${c.I('mass')} in a volume of ${c.I('volume')} gives a density of ${c.O('result')}`),
        steps: ['Type the mass', 'Type the volume', 'Read the density'],
        faq1: {
          q: `What is the density of ${c.I('mass')} in ${c.I('volume')}`,
          a: `About ${c.O('result')}`,
        },
        tip: {
          q: 'What floats on water',
          a: 'Anything with a density below water floats and the rest sinks',
        },
      };
      break;
    case 'force':
      b = {
        example: withName(
          `a mass of ${c.I('mass')} with an acceleration of ${c.I('acceleration')} gives a force of ${c.O('result')}`,
        ),
        steps: ['Type the mass in kilograms', 'Type the acceleration', 'Read the force'],
        faq1: {
          q: `What force does ${c.I('mass')} need at ${c.I('acceleration')} acceleration`,
          a: `About ${c.O('result')}`,
        },
        tip: {
          q: 'What is the force of gravity on Earth',
          a: 'It pulls with an acceleration near 9.8',
        },
      };
      break;
    case 'work':
      b = {
        example: withName(`a force of ${c.I('force')} over ${c.I('distance')} does ${c.O('result')} joules of work`),
        steps: ['Type the force', 'Type the distance', 'Read the work done'],
        faq1: {
          q: `How much work does ${c.I('force')} do over ${c.I('distance')}`,
          a: `About ${c.O('result')} joules`,
        },
        tip: {
          q: 'Is holding a heavy box work',
          a: 'No work needs movement so holding still does no work in physics',
        },
      };
      break;
    case 'crypto-profit': {
      const coin = c.calc.slug.split('-')[0];
      b = {
        example: withName(
          `buy ${c.I('amount')} ${coin} at ${c.I('buyPrice')} and sell at ${c.I('sellPrice')} for a profit of ${c.O('profit')} and a return of ${c.O('roi')}`,
        ),
        steps: ['Type the price you bought at', 'Type the price you sell at', 'Type how much you hold', 'Read the profit and the return'],
        faq1: {
          q: `What is my profit if I buy ${coin} at ${c.I('buyPrice')} and sell at ${c.I('sellPrice')}`,
          a: `About ${c.O('profit')} profit with a return of ${c.O('roi')}`,
        },
        tip: {
          q: 'Do fees change the profit',
          a: 'Yes trading fees and tax take a share so take them off the profit',
        },
      };
      break;
    }
    case 'fuel-cost':
      b = {
        example: withName(
          `drive ${c.I('distance')} using ${c.I('consumption')} per 100 km at ${c.I('price')} and the fuel costs ${c.O('result')}`,
        ),
        steps: [
          'Type the trip distance in kilometres',
          'Type the fuel use per 100 km',
          'Type the fuel price',
          'Read the fuel needed and the trip cost',
        ],
        faq1: {
          q: `What does fuel cost for a ${c.I('distance')} trip`,
          a: `About ${c.O('result')} with ${c.O('litres')} of fuel`,
        },
        tip: {
          q: 'How do I spend less on fuel',
          a: 'Steady speed and light packing both cut fuel use',
        },
      };
      break;
    default: {
      const first = c.calc.outputs[0];
      b = {
        example: withName(`with the default values the main result is ${c.O(first.key)}`),
        steps: genericSteps(c),
        faq1: {
          q: `What does the ${c.calc.name} do`,
          // Description goes through cleanText so a trailing dot in the
          // source data can never resurface here as ". The main result".
          a: `${cleanText(c.calc.description)} The main result with the default values is ${c.O(first.key)}`,
        },
        tip: {
          q: 'Is the answer exact',
          a: 'It uses a standard formula so check your inputs for the best result',
        },
      };
      break;
    }
  }

  // Second FAQ rotates between three wordings so it is not identical everywhere.
  const freeFaqs: Faq[] = [
    { q: `Is the ${c.calc.name} free to use`, a: 'Yes it is free and it works offline on your phone' },
    { q: `Do I need an account to use the ${c.calc.name}`, a: 'No account and no sign up it just works' },
    { q: `Does the ${c.calc.name} work without the internet`, a: 'Yes every calculator in this app works offline' },
  ];
  return { ...b, faq2: freeFaqs[index % 3] } as Built & { faq2: Faq };
}

const seenExamples = new Set<string>();
const seenFaq1 = new Set<string>();
const out: Calculator[] = calculators.map((calc, index) => {
  const ctx = makeCtx(calc);
  const built = build(ctx, index);
  // Safety net: if two calculators still share an example or a first
  // question, name the calculator in the duplicate so every entry stays
  // unique and specific.
  let example = built.example;
  if (seenExamples.has(example)) example += ` with the ${calc.name.toLowerCase()}`;
  seenExamples.add(example);
  let faq1 = built.faq1;
  if (seenFaq1.has(faq1.q)) faq1 = { ...faq1, q: `${faq1.q} with the ${calc.name.toLowerCase()}` };
  seenFaq1.add(faq1.q);
  return {
    ...calc,
    example,
    steps: built.steps,
    faqs: [faq1, built.faq2, built.tip],
  };
});

// Self audit: same zero-punctuation rules as the test suite. Visible text
// must have no comma, dot, hyphen or underscore in the raw source either,
// except decimal dots and thousands commas inside numbers. Dates are
// written as words (1 Jan 2026), so an ISO date in visible text is a
// failure, not an exception. Descriptions are never regenerated here, but
// they are audited too, so a re-run can never bring a dot back.
let failures = 0;
const fail = (msg: string) => {
  console.log('FAIL  ' + msg);
  failures++;
};
const dotty = (s: string) => {
  const cleaned = cleanText(s);
  return cleaned.endsWith('.') || cleaned.includes('. ');
};
const stripAllowed = (s: string) =>
  s
    .replace(/\d\.\d/g, '')
    .replace(/\d,\d/g, '');
const badPunct = (s: string) =>
  s.includes('_') ||
  /[^0-9]\.[^0-9]/.test(s) ||
  s.includes(' - ') ||
  s.includes(', ') ||
  /[A-Za-z]-[A-Za-z]/.test(s);
for (const c of out) {
  for (const text of [c.description, c.example, ...c.steps, ...c.faqs.flatMap((f) => [f.q, f.a])]) {
    if (dotty(text)) fail(`dotty text in ${c.slug}: "${text}"`);
    if (badPunct(text)) fail(`bad punctuation in ${c.slug}: "${text}"`);
    if (/[.,_-]/.test(stripAllowed(text))) fail(`raw punctuation in ${c.slug}: "${text}"`);
  }
}
const uniqueExamples = new Set(out.map((c) => c.example)).size;
const uniqueFaq1 = new Set(out.map((c) => c.faqs[0].q)).size;
console.log(`unique examples: ${uniqueExamples} / ${out.length}`);
console.log(`unique first FAQs: ${uniqueFaq1} / ${out.length}`);
if (uniqueExamples < 280) fail(`too few unique examples: ${uniqueExamples}`);
if (uniqueFaq1 < 280) fail(`too few unique first FAQs: ${uniqueFaq1}`);
if (failures > 0) {
  console.log(`${failures} problem(s), not writing file`);
  process.exit(1);
}

const lines = out.map((c) => JSON.stringify(c));
const content =
  `import type { Calculator } from './types';\n` +
  `export const calculators: Calculator[] = [\n` +
  lines.join(',\n') +
  `\n];\n`;
writeFileSync('src/lib/calculators.ts', content);
console.log('Wrote src/lib/calculators.ts with fresh example, steps and faqs for all 290 calculators');
