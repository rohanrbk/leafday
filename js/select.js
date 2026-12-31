// Pure calculations over the store's data. Nothing here touches the page.
import { addDays, addMonths, monthOf, monthEnd, dayGap, fmt, today, pct } from './format.js';

export const sum = rows => rows.reduce((s, t) => s + t.amount, 0);
export const between = (txs, from, to, type) => txs.filter(t => t.date >= from && t.date <= to && (!type || t.type === type));
export const inMonth = (txs, m, type) => between(txs, m + '-01', m + '-31', type);
export const lastDay = m => m === monthOf(today()) ? today() : monthEnd(m);

export function balance(d, until = '9999') {
  return d.txs.reduce((s, t) => t.date > until ? s : s + (t.type === 'income' ? t.amount : -t.amount), d.opening);
}
export const goalSaved = (d, id) => sum(d.txs.filter(t => t.type === 'saving' && t.goal === id));

export function goalPace(d, g) {
  const saved = goalSaved(d, g.id);
  if (saved >= g.target) return { saved, label: 'Goal reached', ok: true };
  if (!g.due) return { saved, label: 'In progress', ok: true };
  const span = Math.max(1, dayGap(g.start, g.due)), gone = Math.min(span, Math.max(0, dayGap(g.start, today())));
  const ok = saved >= g.target * gone / span * .95;
  return { saved, ok, label: ok ? 'On track' : 'Behind plan' };
}

export function byCategory(rows) {
  const m = new Map();
  rows.forEach(t => m.set(t.category, (m.get(t.category) || 0) + t.amount));
  return [...m].map(([id, total]) => ({ id, total })).sort((a, b) => b.total - a.total);
}

export function months(d) {
  const now = monthOf(today()), first = d.txs.length ? monthOf(d.txs[d.txs.length - 1].date) : now, out = [];
  for (let m = now; m >= first || out.length < 6; m = addMonths(m, -1)) { out.push(m); if (out.length > 60) break; }
  return out;
}

// Bars for the rhythm card: 7 days, 6 weeks or 6 months, ending on `end`.
export function buckets(d, unit, end) {
  const out = [];
  if (unit === 'day') for (let i = 6; i >= 0; i--) {
    const s = addDays(end, -i), now = s === today();
    out.push({ from: s, to: s, top: fmt.weekday(s)[0], label: String(+s.slice(8)), title: now ? 'Today' : fmt.long(s), heading: now ? 'Today’s purchases' : fmt.day(s) + ' purchases' });
  }
  if (unit === 'week') for (let i = 5; i >= 0; i--) {
    const to = addDays(end, -7 * i), from = addDays(to, -6), t = `${fmt.day(from)} – ${fmt.day(to)}`;
    out.push({ from, to, top: fmt.mon(to), label: String(+to.slice(8)), title: t, heading: t });
  }
  if (unit === 'month') for (let i = 5; i >= 0; i--) {
    const m = addMonths(monthOf(end), -i);
    out.push({ from: m + '-01', to: monthEnd(m), top: m.slice(0, 4), label: fmt.mon(m + '-01'), title: fmt.month(m), heading: fmt.month(m) + ' purchases' });
  }
  return out.map(b => { const rows = between(d.txs, b.from, b.to, 'expense'); return { ...b, rows, total: sum(rows), cats: byCategory(rows) }; });
}

export function patterns(d, m) {
  const rows = inMonth(d.txs, m, 'expense'), end = lastDay(m), days = +end.slice(8), total = sum(rows);
  const prev = addMonths(m, -1), prevRows = between(d.txs, prev + '-01', prev + '-' + String(days).padStart(2, '0'), 'expense'), prevTotal = sum(prevRows);
  const biggest = rows.reduce((a, t) => !a || t.amount > a.amount ? t : a, null);
  const spent = new Set(rows.map(t => t.date));
  const wk = Array(7).fill(0); rows.filter(t => !t.fixed).forEach(t => wk[new Date(t.date + 'T00:00').getDay()] += t.amount);
  const top = Math.max(...wk);
  return {
    total, days, average: total / days, prevTotal, diff: total - prevTotal, diffPct: pct(Math.abs(total - prevTotal), prevTotal), biggest,
    quiet: days - spent.size,
    topDay: top ? ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][wk.indexOf(top)] : null, topDayTotal: top,
  };
}

export function running(txs, m, until) {
  const out = []; let s = 0;
  for (let i = 1; i <= until; i++) { const day = m + '-' + String(i).padStart(2, '0'); txs.forEach(t => { if (t.date === day && t.type === 'expense') s += t.amount; }); out.push(s); }
  return out;
}

export function alerts(d, bills = []) {
  const m = monthOf(today()), spent = sum(inMonth(d.txs, m, 'expense')), out = [], p = pct(spent, d.budget);
  if (d.budget && p >= 100) out.push({ id: `over-${m}`, art: 'coins', tint: '#fbd3d8', title: 'You’re over budget', text: { over: spent - d.budget }, go: 'insights' });
  else if (d.budget && p >= 50) out.push({ id: `b${p >= 80 ? 80 : 50}-${m}`, art: 'coins', tint: '#c1defe', title: `${p}% of your budget used`, text: { left: d.budget - spent }, go: 'insights' });
  bills.filter(f => f.state && f.state !== 'paid').forEach(f => out.push({ id: `f-${f.id}-${m}-${f.state}`, art: 'card', tint: '#e2d9fa', title: `${f.name} is ${{ late: 'overdue', today: 'due today', soon: 'due soon' }[f.state]}`, text: { due: f.due, amount: f.amount }, go: 'fixed' }));
  if (new Date().getHours() >= 20 && !d.txs.some(t => t.date === today() && t.type === 'expense')) out.push({ id: 'log-' + today(), art: 'receipt', tint: '#ffeec2', title: 'Nothing logged today', text: { note: 'Add today’s spending before you forget' }, go: 'daily' });
  d.txs.filter(t => t.status === 'pending').slice(0, 4).forEach(t => out.push({ id: 'p-' + t.id, tx: t, title: `${t.title} is pending`, go: 'tx-' + t.id }));
  d.goals.forEach(g => { const r = goalPace(d, g); out.push({ id: `g-${g.id}-${Math.floor(r.saved / g.target * 10)}`, art: g.art, tint: '#ffcfab', title: `${g.name}: ${pct(r.saved, g.target)}% saved`, text: { goal: g.target - r.saved, label: r.label }, go: 'savings' }); });
  const inc = d.txs.find(t => t.type === 'income' && t.date >= addDays(today(), -3));
  if (inc) out.push({ id: 'i-' + inc.id, tx: inc, title: `${inc.title} received`, go: 'tx-' + inc.id });
  return out;
}
