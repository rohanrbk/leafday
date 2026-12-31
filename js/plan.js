// The daily allowance: salary, less fixed costs and money kept aside, shared over the days of a month.
import { monthOf, monthEnd, today, addDays } from './format.js';
import { inMonth, sum } from './select.js';

const p2 = n => String(n).padStart(2, '0');
export const dayOf = (m, n) => `${m}-${p2(n)}`;
export const fixedTotal = d => d.fixed.reduce((s, f) => s + f.amount, 0);

export function allowance(d, m) {
  if (!d.plan) return null;
  const { salary, keep = 0, carry = 'spread', start = '' } = d.plan, now = monthOf(today()), N = +monthEnd(m).slice(8);
  const t = m === now ? +today().slice(8) : m < now ? N + 1 : 0;
  const s = !start || monthOf(start) < m ? 1 : monthOf(start) === m ? +start.slice(8) : N + 1;
  const fixed = fixedTotal(d), full = Math.max(0, salary - fixed - keep), daily = full / N, span = Math.max(0, N - s + 1), spendable = daily * span;
  // Payments ticked off as fixed costs are already out of the allowance.
  const byDay = Array(N + 1).fill(0);
  inMonth(d.txs, m, 'expense').forEach(x => { if (!x.fixed) byDay[+x.date.slice(8)] += x.amount; });
  const spent = byDay.reduce((a, b) => a + b, 0), counted = byDay.reduce((a, b, i) => i >= s ? a + b : a, 0);
  let before = 0; for (let i = s; i < Math.min(t, N + 1); i++) before += byDay[i];
  const today_ = t >= 1 && t <= N ? byDay[t] : 0;
  const budget = t < s || t > N ? 0 : carry === 'today' ? daily * (t - s + 1) - before : (spendable - before) / (N - t + 1);
  const elapsed = Math.max(0, Math.min(t, N) - s + 1), left = budget - today_;
  return { N, t, s, salary, keep, carry, fixed, full, daily, spendable, byDay, spent, counted, today: today_, budget, left, over: left < -.5,
    used: budget > 0 ? today_ / budget : today_ > 0 ? 1 : 0, carried: t >= s && t <= N ? budget - daily : 0,
    remaining: spendable - counted, pace: counted - daily * elapsed, elapsed, now: m === now, tracked: s <= N,
    overDays: byDay.filter((v, i) => i >= s && i <= Math.min(t, N) && v > daily + .5).length };
}

export const paidTx = (d, f, m) => d.txs.find(t => t.fixed === f.id && monthOf(t.date) === m);

export function commitments(d, m) {
  const N = +monthEnd(m).slice(8), now = monthOf(today()), soon = addDays(today(), 3);
  return d.fixed.map(f => {
    const tx = paidTx(d, f, m), due = f.day ? dayOf(m, Math.min(f.day, N)) : '';
    const state = tx ? 'paid' : !due || m !== now ? '' : due < today() ? 'late' : due === today() ? 'today' : due <= soon ? 'soon' : '';
    return { ...f, tx, due, state };
  }).sort((a, b) => (a.due || '9') < (b.due || '9') ? -1 : 1);
}
export const paidSum = list => sum(list.filter(f => f.tx));
