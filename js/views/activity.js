import { header, monthButton, row, empty, $ } from '../ui.js';
import { icon } from '../art.js';
import { esc, money, fmt, relDay, plural, today, addDays } from '../format.js';
import { sum, inMonth } from '../select.js';
import { CATEGORIES } from '../config.js';

const TYPES = [['all', 'All'], ['expense', 'Expenses'], ['income', 'Income'], ['saving', 'Savings']];
export const SORTS = [['new', 'Newest first'], ['old', 'Oldest first'], ['high', 'Largest first'], ['low', 'Smallest first']];

export function filtered(d, ui) {
  const f = ui.filter, q = f.q.trim().toLowerCase();
  let rows = f.range ? d.txs.filter(t => t.date >= f.range[0] && t.date <= f.range[1]) : f.all ? d.txs : inMonth(d.txs, ui.month);
  if (f.type !== 'all') rows = rows.filter(t => t.type === f.type);
  if (f.cat) rows = rows.filter(t => t.type === 'expense' && t.category === f.cat);
  if (q) rows = rows.filter(t => [t.title, t.note, t.method, CATEGORIES[t.category]?.name, String(t.amount)].join(' ').toLowerCase().includes(q));
  if (f.sort === 'old') rows = [...rows].reverse();
  if (f.sort === 'high' || f.sort === 'low') rows = [...rows].sort((a, b) => (Math.abs(b.amount) - Math.abs(a.amount)) * (f.sort === 'high' ? 1 : -1));
  return rows;
}

export function activityList(d, ui) {
  const rows = filtered(d, ui), f = ui.filter, inc = sum(rows.filter(t => t.type === 'income')), exp = sum(rows.filter(t => t.type === 'expense'));
  const top = `<p class="totals"><span>${plural(rows.length, 'transaction')}</span>${inc ? `<span class="plus">${money(inc)} in</span>` : ''}${exp ? `<span>${money(exp)} out</span>` : ''}</p>`;
  if (!rows.length) return top + empty('receipt', 'No matches', 'Try another month, or clear the filters.', '<button class="btn soft" data-act="clear-filters">Clear filters</button>');
  if (f.sort === 'high' || f.sort === 'low') return top + `<div class="rows block">${rows.map(t => row(t)).join('')}</div>`;
  const days = new Map(); rows.forEach(t => days.set(t.date, [...(days.get(t.date) || []), t]));
  return top + `<div class="days">${[...days].map(([day, list]) => { const out = sum(list.filter(t => t.type === 'expense')); return `<section><div class="dayhead"><h3>${day >= addDays(today(), -1) ? relDay(day) : fmt.long(day)}</h3>${out ? `<span>${money(out)} spent</span>` : ''}</div><div class="rows">${list.map(t => row(t, { showDate: false })).join('')}</div></section>`; }).join('')}</div>`;
}

export function activity(d, ui, unread) {
  const f = ui.filter;
  return `${header(unread)}<div class="title"><h1>Activity</h1>${f.range ? `<button class="month" data-act="clear-range">${fmt.day(f.range[0])} – ${fmt.day(f.range[1])} ${icon('close')}</button>` : f.all ? `<button class="month" data-act="pick-month" aria-haspopup="menu">All time${icon('down')}</button>` : monthButton(ui.month)}</div>
  <div class="tools"><label class="search">${icon('search')}<input id="q" type="search" placeholder="Search transactions" aria-label="Search transactions" value="${esc(f.q)}" autocomplete="off"></label>
    <button class="round" data-act="sort" aria-haspopup="menu" aria-label="Sort">${icon('sort')}</button><button class="round" data-act="export" aria-label="Export as CSV">${icon('save')}</button></div>
  <div class="seg" role="group" aria-label="Type">${TYPES.map(([k, n]) => `<button data-act="type" data-t="${k}" aria-pressed="${f.type === k}">${n}</button>`).join('')}</div>
  ${f.type === 'all' || f.type === 'expense' ? `<div class="scroll cats" role="group" aria-label="Category">${Object.entries(CATEGORIES).map(([k, c]) => `<button data-act="filter-cat" data-c="${k}" aria-pressed="${f.cat === k}"><i style="background:${c.dot}"></i>${c.name}</button>`).join('')}</div>` : ''}
  <div id="list">${activityList(d, ui)}</div>`;
}
