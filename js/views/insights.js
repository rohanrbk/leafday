import { header, num, progress, monthButton, row, $, settle } from '../ui.js';
import { art, icon } from '../art.js';
import { rhythmBars, runningChart } from '../charts.js';
import { money, pct, plural, today, addMonths, monthOf, fmt, esc } from '../format.js';
import { sum, inMonth, buckets, byCategory, patterns, running, lastDay } from '../select.js';
import { CATEGORIES } from '../config.js';

const UNIT = { day: ['Your daily rhythm', 'this month'], week: ['Your weekly rhythm', 'these 6 weeks'], month: ['Your monthly rhythm', 'these 6 months'] };

const hero = (b, unit, base) => `<p class="when">${b.title}</p><p class="big">${num('hero', b.total)}</p><p class="note">${b.rows.length ? plural(b.rows.length, 'purchase') : 'No purchases'} · ${pct(b.total, base)}% of ${UNIT[unit][1]}</p>`;
const heroArt = b => art(b.cats.length ? (CATEGORIES[b.cats[0].id] || CATEGORIES.other).art : 'coins', 'pop');
const purchases = b => `<div class="head"><h2>${b.heading}</h2>${b.rows.length > 6 ? `<button class="link" data-act="see-range" data-from="${b.from}" data-to="${b.to}">See all ${b.rows.length}</button>` : ''}</div>
  <div class="rows">${b.rows.slice(0, 6).map(t => row(t)).join('') || '<p class="none">Nothing spent. Nice and quiet.</p>'}</div>`;

function read(d, ui) {
  const bars = buckets(d, ui.unit, ui.end), sel = Math.min(ui.sel, bars.length - 1);
  const base = ui.unit === 'day' ? sum(inMonth(d.txs, monthOf(bars[sel].from), 'expense')) : bars.reduce((s, b) => s + b.total, 0);
  return { bars, sel, base };
}

export function insights(d, ui, unread) {
  const { bars, sel, base } = read(d, ui), b = bars[sel], m = ui.month, rows = inMonth(d.txs, m, 'expense'), spent = sum(rows), left = d.budget - spent;
  const cats = byCategory(rows), p = patterns(d, m), isNow = m === monthOf(today()), prev = addMonths(m, -1), first = bars[0], last = bars[bars.length - 1];
  const range = ui.unit === 'month' ? `${fmt.mon(first.from)} — ${fmt.month(last.from)}` : `${fmt.day(first.from)} — ${fmt.day(last.to)}`;
  const wkday = p.topDay ? `<li><small>Busiest day of the week</small><b>${p.topDay}</b><span>${money(p.topDayTotal)} in all, fixed costs aside</span></li>` : '';

  return `${header(unread)}<div class="title"><h1>Spending</h1>${monthButton(m)}</div><div class="cols">
  <section class="stack">
    <div class="card blue rhythm" data-vt="spend-card"><button class="disc unit" data-act="unit" aria-haspopup="menu" aria-label="Show by day, week or month">${icon('bars')}</button>
      <p class="eyebrow">${UNIT[ui.unit][0]}</p><div class="hero">${hero(b, ui.unit, base)}</div><div class="heroart">${heroArt(b)}</div>
      ${rhythmBars(bars, sel)}
      <div class="weeknav"><button class="disc" data-act="shift" data-step="-1" aria-label="Earlier">${icon('left')}</button><b>${range}</b><button class="disc" data-act="shift" data-step="1" aria-label="Later" ${ui.end >= today() ? 'disabled' : ''}>${icon('right')}</button></div></div>
    <div class="budget"><div><p class="eyebrow">Monthly spending</p><p class="mid">${num('msp', spent)}</p></div><button class="chip" data-act="budget">${d.budget ? 'Budget ' + money(d.budget) : 'Set a budget'} ${icon('pencil')}</button>
      ${progress('budget', d.budget ? spent / d.budget * 100 : 0, left < 0 ? 'over' : '')}<small>${!d.budget ? 'Set a budget to see what’s left.' : left >= 0 ? money(left) + ' left in your budget' : money(-left) + ' over your budget'}</small></div>
  </section>
  <section class="stack"><div id="purchases">${purchases(b)}</div>
    <div><div class="head"><h2>The bigger picture</h2><span class="muted">${isNow ? 'This month' : fmt.month(m)}</span></div>
    ${cats.length ? `<div class="split">${cats.map(c => `<i style="flex:${c.total};background:${CATEGORIES[c.id]?.dot || '#7d8a87'}"></i>`).join('')}</div><div class="chips">${cats.map(c => { const k = CATEGORIES[c.id] || CATEGORIES.other; return `<button data-act="cat" data-c="${esc(c.id)}"><i style="background:${k.dot}"></i><span>${esc(k.name)}</span><small>${pct(c.total, spent)}%</small><b>${money(c.total)}</b></button>`; }).join('')}</div>` : '<p class="none">No spending in this month yet.</p>'}</div></section>
  <section class="wide duo"><div><div class="head"><h2>Running total</h2><span class="muted">${fmt.mon(m)} against ${fmt.mon(prev)}</span></div>
      <div class="running"><div class="plot"></div><div class="tip" hidden></div></div><p class="key"><span><i class="nowdot" style="background:#1054b3"></i>${fmt.month(m)}</span><span><i style="background:#b9c3c0"></i>${fmt.month(prev)}</span>${d.budget ? '<span><i class="dash"></i>Budget</span>' : ''}</p></div>
    <div><div class="head"><h2>Your patterns</h2></div><ul class="patterns">
      <li><small>Average a day</small><b>${money(Math.round(p.average))}</b><span>over ${plural(p.days, 'day')}</span></li>
      <li><small>Against last month</small><b>${p.prevTotal ? money(Math.abs(p.diff)) + (p.diff > 0 ? ' more' : ' less') : 'No data'}</b><span>by the same date</span></li>
      ${wkday}<li><small>Days without spending</small><b>${p.quiet}</b><span>of ${p.days}</span></li>
      ${p.biggest ? `<li><small>Biggest purchase</small><b>${money(p.biggest.amount)}</b><span>${esc(p.biggest.title)}</span></li>` : ''}</ul></div></section></div>`;
}

export function mountInsights(root, d, ui) {
  const m = ui.month, prev = addMonths(m, -1);
  return runningChart($('.running', root), { now: running(d.txs, m, +lastDay(m).slice(8)), prev: running(d.txs, prev, +lastDay(prev).slice(8)), budget: d.budget, month: m, prevMonth: prev });
}

// Choosing a bar changes only the card's headline and the list, so the pill can slide.
export function selectBar(root, d, ui) {
  const { bars, sel, base } = read(d, ui), b = bars[sel];
  $('.bars', root).style.setProperty('--i', sel);
  root.querySelectorAll('.bar').forEach((el, i) => el.setAttribute('aria-pressed', i === sel));
  $('.hero', root).innerHTML = hero(b, ui.unit, base); $('.heroart', root).innerHTML = heroArt(b);
  $('#purchases', root).innerHTML = purchases(b); settle($('.hero', root), 500);
}
