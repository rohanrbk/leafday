// Sample money, generated around an anchor day so the app always opens on a lively month.
// It is never written to storage: edits to a sample row are stored under the row's id and win.
import { addDays, addMonths, monthOf, monthEnd } from './format.js';

const OPENING_TARGET = 133236;   // available balance on the anchor day
export const SAMPLE_GOAL = 'camera-fund';

export function sampleTx(anchor) {
  const rows = [], month = monthOf(anchor), day = +anchor.slice(8);
  const add = (id, date, type, category, title, amount, method = 'UPI', extra = {}) =>
    rows.push({ id: 's-' + id, date, type, category, title, amount, method, status: 'paid', note: '', at: rows.length, sample: true, ...extra });
  const early = d => month + '-' + String(Math.max(1, Math.min(d, day))).padStart(2, '0');
  const save = (id, date) => add(id, date, 'saving', 'saving', 'Camera fund', 6000, 'Net banking', { goal: SAMPLE_GOAL });

  // Earlier months, oldest first
  const past = [
    [980, 740, 1290, 640, 2480, 1100, 349, 5200], [1120, 610, 980, 1430, 1750, 860, 499, 0],
    [860, 1240, 1510, 720, 3890, 1340, 649, 9800], [1340, 930, 1160, 880, 1290, 760, 250, 4500],
    [1050, 1180, 1420, 990, 2990, 1520, 799, 6200],
  ];
  past.forEach(([a, b, c, d, e, g, h, extra], i) => {
    const m = addMonths(month, i - 5), k = m + '-', id = n => `m${5 - i}-${n}`;
    add(id(1), k + '01', 'income', 'salary', 'Monthly salary', 64500, 'Net banking');
    save(id(2), k + '02');
    add(id(3), k + '05', 'expense', 'housing', 'Flat rent', 16500, 'Net banking');
    add(id(4), k + '06', 'expense', 'food', 'Nature’s Basket', a);
    add(id(5), k + '09', 'expense', 'transport', 'Metro card', b);
    add(id(6), k + '11', 'expense', 'food', 'Third Wave Coffee', c);
    add(id(7), k + '14', 'expense', 'bills', 'Electricity bill', d, 'Net banking');
    add(id(8), k + '17', 'expense', 'shopping', 'Myntra', e, 'Credit card');
    add(id(9), k + '20', 'expense', 'food', 'Toit dinner', g, 'Credit card');
    if (extra) add(id(10), k + '22', 'income', 'freelance', 'Design consult', extra);
    add(id(11), k + '24', 'expense', 'entertainment', 'PVR Cinemas', h);
    add(id(12), k + '26', 'expense', 'health', 'Apollo Pharmacy', 420 + i * 35);
    add(id(13), monthEnd(m), 'expense', 'transport', 'Uber', 310 + i * 22);
  });

  // The anchor month
  add('salary', early(1), 'income', 'salary', 'Monthly salary', 64500, 'Net banking');
  save('goal', early(2));
  add('rent', early(5), 'expense', 'housing', 'Flat rent', 16500, 'Net banking');
  add('swiggy', early(8), 'expense', 'food', 'Swiggy', 450);
  add('bms', early(9), 'expense', 'entertainment', 'BookMyShow', 750, 'Credit card');
  const ago = n => addDays(anchor, -n);
  add('basket', ago(6), 'expense', 'food', 'Nature’s Basket', 1240);
  add('decathlon', ago(5), 'expense', 'shopping', 'Decathlon', 690, 'Debit card');
  add('metro', ago(4), 'expense', 'transport', 'Metro card', 800);
  add('toit', ago(3), 'expense', 'food', 'Toit dinner', 1320, 'Credit card');
  add('spotify', ago(2), 'expense', 'entertainment', 'Spotify', 119, 'Credit card');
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
