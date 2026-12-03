export type Values = Record<string, number | string>;
export type Outputs = Record<string, number | string>;
const n = (v: unknown, d = 0) => { const x = typeof v === 'string' ? parseFloat(v) : (v as number); return Number.isFinite(x) ? x : d; };
const pmt = (principal: number, annualRate: number, years: number) => { const r = annualRate / 100 / 12; const m = years * 12; if (r === 0) return principal / m; return (principal * r) / (1 - Math.pow(1 + r, -m)); };
const fvAnnuity = (monthly: number, annualRate: number, years: number) => { const r = annualRate / 100 / 12; const m = years * 12; if (r === 0) return monthly * m; return monthly * ((Math.pow(1 + r, m) - 1) / r); };
export function compute(kind: string, v: Values, params: Record<string, number | string> = {}): Outputs {
  const P = n(v.principal), R = n(v.rate), Y = n(v.years), val = n(v.value), pct = n(v.percent);
  switch (kind) {
    case 'percent-of': return { result: val * pct / 100, plus: val + val * pct / 100, minus: val - val * pct / 100 };
    case 'percent-change': { const o = n(v.oldValue), nw = n(v.newValue); return { result: o === 0 ? 0 : (nw - o) / o * 100, difference: nw - o }; }
    case 'discount': { const price = n(v.price), d = n(v.discountPercent); return { result: price * (1 - d / 100), saved: price * d / 100 }; }
    case 'tip': { const bill = n(v.bill), t = n(v.tipPercent), ppl = Math.max(1, n(v.people, 1)); return { tip: bill * t / 100, total: bill * (1 + t / 100), perPerson: bill * (1 + t / 100) / ppl }; }
    case 'simple-interest': return { interest: P * R * Y / 100, total: P + P * R * Y / 100 };
    case 'compound-interest': { const comp = n(v.compounds, 12) || 12; const A = P * Math.pow(1 + R / 100 / comp, comp * Y); return { total: A, interest: A - P }; }
    case 'loan-payment': { const pay = pmt(P, R, Y); return { monthly: pay, total: pay * Y * 12, interest: pay * Y * 12 - P }; }
    case 'future-value': return { total: P * Math.pow(1 + R / 100, Y), interest: P * Math.pow(1 + R / 100, Y) - P };
    case 'present-value': { const fv = n(v.futureValue); return { result: fv / Math.pow(1 + R / 100, Y) }; }
    case 'monthly-savings': { const goal = n(v.goal); const r = R / 100 / 12; const m = Y * 12; const need = r === 0 ? goal / m : goal * r / (Math.pow(1 + r, m) - 1); return { monthly: need, total: need * m }; }
    case 'retirement': { const monthly = n(v.monthly); const cur = n(v.currentAge); const ret = n(v.retireAge); const yrs = Math.max(0, ret - cur); return { total: fvAnnuity(monthly, R, yrs) + P * Math.pow(1 + R / 100, yrs), years: yrs }; }
    case 'roi': { const cost = n(v.cost), gain = n(v.gain); return { result: cost === 0 ? 0 : (gain - cost) / cost * 100, profit: gain - cost }; }
    case 'profit-margin': { const rev = n(v.revenue), cost = n(v.cost); return { result: rev === 0 ? 0 : (rev - cost) / rev * 100, profit: rev - cost }; }
    case 'markup': { const cost = n(v.cost), price = n(v.price); return { result: cost === 0 ? 0 : (price - cost) / cost * 100, profit: price - cost }; }
    case 'break-even': { const f = n(v.fixedCost), price = n(v.price), vc = n(v.variableCost); return { result: price - vc === 0 ? 0 : f / (price - vc) }; }
    case 'bmi': { const w = n(v.weight), h = n(v.height) / 100; return { result: h === 0 ? 0 : w / (h * h) }; }
    case 'bmr': { const w = n(v.weight), h = n(v.height), a = n(v.age); const g = String(v.gender || 'male'); return { result: g === 'female' ? 10 * w + 6.25 * h - 5 * a - 161 : 10 * w + 6.25 * h - 5 * a + 5 }; }
    case 'tdee': { const w = n(v.weight), h = n(v.height), a = n(v.age); const g = String(v.gender || 'male'); const bmr = g === 'female' ? 10 * w + 6.25 * h - 5 * a - 161 : 10 * w + 6.25 * h - 5 * a + 5; const act = n(v.activity, 1.55); return { bmr, result: bmr * act }; }
    case 'body-fat': { const waist = n(v.waist), neck = n(v.neck), h = n(v.height), hip = n(v.hip); const g = String(v.gender || 'male'); if (g === 'female') return { result: 163.205 * Math.log10(waist + hip - neck) - 97.684 * Math.log10(h) - 78.387 }; return { result: 86.01 * Math.log10(waist - neck) - 70.041 * Math.log10(h) + 36.76 }; }
    case 'ideal-weight': { const h = n(v.height); const g = String(v.gender || 'male'); const inches = h / 2.54; const over = Math.max(0, inches - 60); return { result: g === 'female' ? 45.5 + 2.3 * over : 50 + 2.3 * over }; }
    case 'water-intake': return { result: n(v.weight) * 0.035 };
    case 'heart-rate-max': return { result: 220 - n(v.age) };
    case 'calorie-burn': return { result: n(v.met, 5) * n(v.weight) * n(v.minutes) / 60 };
    case 'area-circle': return { result: Math.PI * Math.pow(n(v.radius), 2) };
    case 'area-rect': return { result: n(v.length) * n(v.width) };
    case 'area-triangle': return { result: 0.5 * n(v.base) * n(v.height) };
    case 'area-square': return { result: Math.pow(n(v.side), 2) };
    case 'area-trapezoid': return { result: 0.5 * (n(v.base1) + n(v.base2)) * n(v.height) };
    case 'area-ellipse': return { result: Math.PI * n(v.radiusA) * n(v.radiusB) };
    case 'volume-box': return { result: n(v.length) * n(v.width) * n(v.height) };
    case 'volume-sphere': return { result: (4 / 3) * Math.PI * Math.pow(n(v.radius), 3) };
    case 'volume-cylinder': return { result: Math.PI * Math.pow(n(v.radius), 2) * n(v.height) };
    case 'volume-cone': return { result: (1 / 3) * Math.PI * Math.pow(n(v.radius), 2) * n(v.height) };
    case 'perimeter-rect': return { result: 2 * (n(v.length) + n(v.width)) };
    case 'circumference': return { result: 2 * Math.PI * n(v.radius) };
    case 'pythagorean': return { result: Math.sqrt(Math.pow(n(v.a), 2) + Math.pow(n(v.b), 2)) };
    case 'distance': return { result: n(v.speed) * n(v.time) };
    case 'speed': return { result: n(v.time) === 0 ? 0 : n(v.distance) / n(v.time) };
    case 'time-taken': return { result: n(v.speed) === 0 ? 0 : n(v.distance) / n(v.speed) };
    case 'mean3': return { result: (n(v.value1) + n(v.value2) + n(v.value3)) / 3, total: n(v.value1) + n(v.value2) + n(v.value3) };
    case 'gpa': return { result: n(v.totalCredits) === 0 ? 0 : n(v.totalPoints) / n(v.totalCredits) };
    case 'square-root': return { result: Math.sqrt(Math.max(0, val)) };
    case 'power': return { result: Math.pow(n(v.base), n(v.exponent)) };
    case 'convert-linear': return { result: val * Number(params.factor || 1) };
    case 'convert-temp-cf': return { result: val * 9 / 5 + 32 };
    case 'convert-temp-fc': return { result: (val - 32) * 5 / 9 };
    case 'paint': { const area = n(v.length) * n(v.width); return { area, result: area / Number(params.coverage || 10) }; }
    case 'material': { const area = n(v.length) * n(v.width); return { area, result: Math.ceil(area / Number(params.coverage || 1)) }; }
    case 'salary-hourly': { const hr = n(v.hourlyRate), h = n(v.hoursPerWeek); return { weekly: hr * h, monthly: hr * h * 52 / 12, annual: hr * h * 52 }; }
    case 'salary-monthly': { const m = n(v.monthlySalary); return { annual: m * 12, weekly: m * 12 / 52, hourly: m * 12 / 52 / 40 }; }
    case 'tax-simple': { const inc = n(v.income), rate = n(v.rate); return { tax: inc * rate / 100, afterTax: inc * (1 - rate / 100) }; }
    case 'fuel-cost': { const dist = n(v.distance), cons = n(v.consumption), price = n(v.price); const litres = dist * cons / 100; return { litres, result: litres * price }; }
    case 'crypto-profit': { const buy = n(v.buyPrice), sell = n(v.sellPrice), amt = n(v.amount); return { profit: (sell - buy) * amt, result: sell * amt, roi: buy === 0 ? 0 : (sell - buy) / buy * 100 }; }
    case 'mortgage-afford': { const inc = n(v.income); const monthly = inc * 0.28 / 12; const r = R / 100 / 12; const m = Y * 12; const maxLoan = r === 0 ? monthly * m : monthly * (1 - Math.pow(1 + r, -m)) / r; return { monthly, result: maxLoan }; }
    case 'age': { const b = new Date(String(v.birthDate || '2000-01-01')); const now = new Date(); let yrs = now.getFullYear() - b.getFullYear(); const md = now.getMonth() - b.getMonth(); if (md < 0 || (md === 0 && now.getDate() < b.getDate())) yrs--; const days = Math.floor((now.getTime() - b.getTime()) / 86400000); return { result: yrs, days, months: yrs * 12 + md }; }
    case 'date-diff': { const s = new Date(String(v.startDate || '2026-01-01')); const e = new Date(String(v.endDate || '2026-12-31')); const days = Math.round((e.getTime() - s.getTime()) / 86400000); return { result: days, weeks: days / 7 }; }
    case 'add-days': { const s = new Date(String(v.startDate || '2026-01-01')); const d = new Date(s); d.setDate(d.getDate() + n(v.days)); return { result: d.toISOString().slice(0, 10) }; }
    case 'pace': { const mins = n(v.minutes); const dist = n(v.distance); return { result: dist === 0 ? 0 : mins / dist, totalMinutes: mins }; }
    case 'loan-payoff': { const bal = n(v.principal), pay = n(v.monthlyPayment); const r = R / 100 / 12; if (pay <= bal * r) return { result: 0, totalInterest: 0 }; const months = -Math.log(1 - bal * r / pay) / Math.log(1 + r); return { result: months, totalInterest: pay * months - bal }; }
    case 'divide': return { result: n(v.value1) === 0 ? 0 : n(v.value2) / n(v.value1), quotient: n(v.value1) === 0 ? 0 : n(v.value2) / n(v.value1) };
    case 'multiply': return { result: n(v.value1) * n(v.value2) };
    case 'add': return { result: n(v.value1) + n(v.value2) };
    case 'subtract': return { result: n(v.value1) - n(v.value2) };
    case 'slope': return { result: n(v.x2) - n(v.x1) === 0 ? 0 : (n(v.y2) - n(v.y1)) / (n(v.x2) - n(v.x1)) };
    case 'log10': return { result: Math.log10(Math.max(0.0001, val)) };
    case 'factorial': { let f = 1; for (let i = 2; i <= Math.min(20, Math.floor(val)); i++) f *= i; return { result: f }; }
    case 'kinetic': return { result: 0.5 * n(v.mass) * Math.pow(n(v.velocity), 2) };
    case 'density': return { result: n(v.volume) === 0 ? 0 : n(v.mass) / n(v.volume) };
    case 'force': return { result: n(v.mass) * n(v.acceleration) };
    case 'work': return { result: n(v.force) * n(v.distance) };
    default: return { result: val };
  }
}
// appended simple math kinds
