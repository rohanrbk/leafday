// Sample money, generated around an anchor day so the app always opens on a lively month.
// It is never written to storage: edits to a sample row are stored under the row's id and win.
import { addDays, addMonths, monthOf, monthEnd } from './format.js';
import { KINDS } from './config.js';

const OPENING_TARGET = 133236;   // available balance on the anchor day
export const SAMPLE_GOAL = 'camera-fund';

const pad = n => String(n).padStart(2, '0');
export const samplePlan = anchor => ({ salary: 64500, keep: 6000, carry: 'spread', start: addMonths(monthOf(anchor), -5) + '-01' });

// One is overdue and one is due soon, whatever day the sample is opened on.
export function sampleFixed(anchor) {
  const day = +anchor.slice(8), late = day > 2 ? day - 2 : day, soon = Math.min(+monthEnd(monthOf(anchor)).slice(8), day + 2);
  return [
    ['rent', 'Flat rent', 'rent', 16500, 5], ['bike', 'Bike EMI', 'emi', 3500, 7], ['sip', 'Index fund SIP', 'sip', 5000, 10],
    ['power', 'Electricity bill', 'bill', 980, late], ['phone', 'Phone recharge', 'bill', 399, soon], ['spotify', 'Spotify', 'subscription', 119, 3], ['cover', 'Health insurance', 'insurance', 1250, 12],
  ].map(([id, name, kind, amount, d]) => ({ id: 'fx-' + id, name, kind, amount, day: d }));
}

// A ten-day pattern of ordinary spending, repeated through every month.
const DAYS = [
  [['groceries', 'Nature’s Basket', 860]], [['fuel', 'Indian Oil', 600], ['food', 'Chai and samosa', 80]], [['food', 'Swiggy', 450], ['transport', 'Metro card', 300]],
  [['outing', 'Cubbon Park picnic', 720], ['food', 'Third Wave Coffee', 310]], [['groceries', 'Big Basket', 1180]], [['grooming', 'Haircut', 400], ['food', 'Office lunch', 220]],
  [['shopping', 'Myntra', 1890]], [['transport', 'Uber', 265], ['food', 'Truffles', 540]], [['education', 'Crossword books', 640]], [['entertainment', 'BookMyShow', 750], ['gifts', 'Birthday gift', 700]],
];

export function sampleTx(anchor) {
  const rows = [], month = monthOf(anchor), fixed = sampleFixed(anchor);
  const add = (id, date, type, category, title, amount, method = 'UPI', extra = {}) =>
    rows.push({ id: 's-' + id, date, type, category, title, amount, method, status: 'paid', note: '', at: rows.length, sample: true, ...extra });
  const week = addDays(anchor, -6), extra = [5200, 0, 9800, 4500, 6200, 0];

  for (let i = 0; i < 6; i++) {
    const m = addMonths(month, i - 5), last = m === month ? anchor : monthEnd(m), id = n => `m${5 - i}-${n}`;
    add(id('salary'), m + '-01', 'income', 'salary', 'Monthly salary', 64500, 'Net banking');
    if (m + '-02' <= last) add(id('goal'), m + '-02', 'saving', 'saving', 'Camera fund', 6000, 'Net banking', { goal: SAMPLE_GOAL });
    fixed.forEach(f => {
      const date = m + '-' + pad(Math.min(f.day, +monthEnd(m).slice(8)));
      if (date > last || (m === month && (f.id === 'fx-power' || f.id === 'fx-phone'))) return;
      add(id(f.id), date, 'expense', KINDS[f.kind].category, f.name, f.amount, 'Net banking', { fixed: f.id });
    });
    if (extra[i]) add(id('extra'), m + '-22', 'income', 'freelance', 'Design consult', extra[i]);
    for (let n = 1; m + '-' + pad(n) <= last; n++) {
      const date = m + '-' + pad(n); if (date >= week) break;
      if ((n + i * 3) % 9 === 4) continue;            // a quiet day now and then
      DAYS[(n + i * 3) % 10].forEach(([c, t, a], k) => add(id(`d${n}-${k}`), date, 'expense', c, t, a + (n * 7 + i * 13) % 5 * 10, a > 700 ? 'Credit card' : 'UPI'));
    }
  }

  // The last seven days, set by hand
  const ago = n => addDays(anchor, -n);
  add('basket', ago(6), 'expense', 'groceries', 'Nature’s Basket', 1240);
  add('decathlon', ago(5), 'expense', 'shopping', 'Decathlon', 690, 'Debit card');
  add('metro', ago(4), 'expense', 'transport', 'Metro card', 800);
  add('toit', ago(3), 'expense', 'food', 'Toit dinner', 1320, 'Credit card');
  add('chai', ago(2), 'expense', 'food', 'Chai with the team', 120);
  add('myntra', ago(1), 'expense', 'shopping', 'Myntra', 1650, 'Credit card');
  add('studio', ago(1), 'income', 'freelance', 'Studio payment', 18000);
  add('uber', anchor, 'expense', 'transport', 'Uber', 265);
  add('coffee', anchor, 'expense', 'food', 'Blue Tokai Coffee', 340);
  return rows;
}

export const sampleOpening = rows =>
  OPENING_TARGET - rows.reduce((s, t) => s + (t.type === 'income' ? t.amount : -t.amount), 0);

export const sampleGoals = anchor => [{
  id: SAMPLE_GOAL, name: 'Camera fund', target: 60000, art: 'camera',
  start: addMonths(monthOf(anchor), -5) + '-01', due: monthEnd(addMonths(monthOf(anchor), 4)),
}];
