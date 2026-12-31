import { subHeader, num, monthButton, row, empty, $ } from '../ui.js';
import { icon } from '../art.js';
import { money, fmt, relDay, monthOf, today, plural } from '../format.js';
import { allowance, dayOf } from '../plan.js';
import { sum } from '../select.js';

const ordinal = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
const ring = (p, state) => `<span class="ring ${state}" role="img" aria-label="${Math.round(p * 100)}% used"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="41"/><circle class="val" cx="50" cy="50" r="41" pathLength="100" style="--p:${Math.min(100, p * 100)}"${p > 0 ? '' : ' visibility="hidden"'}/></svg><b>${Math.round(p * 100)}%<small>used</small></b></span>`;

// Shared by the home screen (as a link) and the daily budget screen.
export function dayCard(a, link) {
  const state = a.over ? 'over' : a.used > .8 ? 'near' : '';
  const past = a.t > a.N, mth = a.spendable ? a.counted / a.spendable : 0, stat = (k, v, c = '') => `<span><small>${k}</small><b class="${c}">${v}</b></span>`;
  const carried = Math.abs(a.carried) < .5 ? 0 : Math.round(a.carried);
  const top = past
    ? [a.remaining < 0 ? 'Over your daily budgets by' : 'Left over that month', Math.round(Math.abs(a.remaining)), `of ${money(Math.round(a.spendable))} for daily spending`, a.remaining < 0 ? 'Over budget' : 'Closed within budget', a.remaining < 0 ? 'over' : '', mth]
    : [a.over ? 'Over today’s budget by' : 'Left to spend today', Math.round(Math.abs(a.over ? a.left : Math.max(0, a.left))),
      a.t < a.s ? `Your budget starts on the ${ordinal(a.s)}` : a.budget < 0 ? 'Earlier overspending used up today’s budget' : `of ${money(Math.round(a.budget))} for today`,
      !a.full ? 'Fixed costs use up your salary' : a.over ? 'Overspent today' : a.used > .8 ? 'Almost used up' : a.today ? 'On track' : 'Nothing spent yet', a.full ? state : 'near', a.used];
  const inner = `<span class="daytop"><span><span class="cap2">${top[0]}</span><b class="big">${num('left', top[1])}</b><small>${top[2]}</small><em class="ok ${top[4] ? 'warn' : ''}">${icon(top[4] ? 'clock' : 'check')} ${top[3]}</em></span>${ring(top[5], top[4])}</span>
    <span class="stats">${stat('Daily budget', money(Math.round(a.daily)))}${past ? stat('Average a day', money(Math.round(a.counted / Math.max(1, a.elapsed)))) + stat('Days over', a.overDays) : stat('Spent today', money(a.today)) + stat(carried < 0 ? 'Overspend cut' : 'Carried over', (carried > 0 ? '+' : '') + money(carried), carried < 0 ? 'neg' : carried > 0 ? 'pos' : '')}</span>`;
  return link ? `<a class="card cream day" href="#daily" data-vt="day-card" aria-label="${top[0]} ${money(top[1])}. Open daily budget">${inner}</a>` : `<div class="card cream day" data-vt="day-card">${inner}</div>`;
}

export const setupCard = d => `<section class="card cream setup"><h2>Know what you can spend each day</h2><ol><li>Enter your monthly salary.</li><li>Add EMIs, SIPs, rent and bills.</li><li>Log what you spend. The rest becomes a daily budget.</li></ol><button class="btn" data-act="edit-plan">Set up daily budget</button></section>`;

function dayChart(a, m, sel) {
  const max = Math.max(a.daily * 1.5, ...a.byDay, 1);
  return `<div class="daychart"><div class="dbars" style="--n:${a.N}">${a.byDay.slice(1).map((v, i) => { const n = i + 1, s = dayOf(m, n);
    return `<button data-act="day" data-d="${s}" ${n > a.t ? 'disabled' : ''} aria-pressed="${s === sel}" aria-label="${fmt.day(s)}: ${money(v)}" title="${fmt.day(s)}: ${money(v)}"><i class="${v > a.daily + .5 ? 'over' : ''}" style="--h:${v ? Math.max(3, v / max * 100) : 1.5}%;--d:${i * 12}ms"></i></button>`; }).join('')}
    ${a.full ? `<span class="line" style="bottom:${a.daily / max * 100}%"><em>${money(Math.round(a.daily))} a day</em></span>` : ''}</div>
    <div class="daxis" style="--n:${a.N}">${a.byDay.slice(1).map((_, i) => `<span>${i === 0 || (i + 1) % 5 === 0 ? i + 1 : ''}</span>`).join('')}</div></div>
    <p class="key"><span><i style="background:#3383e1"></i>Within budget</span><span><i style="background:#e0662f"></i>Over budget</span></p>`;
}

export function daily(d, ui) {
  const m = ui.month, a = allowance(d, m);
  if (!a) return subHeader('Daily budget') + `<div class="solo">${setupCard(d)}</div>`;
  const bar = `<div class="title"><h2>${a.now ? 'Today' : 'How it went'}</h2>${monthButton(m)}</div>`;
  if (!a.tracked) return subHeader('Daily budget') + bar + empty('receipt', 'No budget for this month', `Your daily budget starts on ${fmt.full(d.plan.start)}.`);
  const sel = ui.day && monthOf(ui.day) === m ? ui.day : a.now ? today() : dayOf(m, a.N), rows = d.txs.filter(t => t.date === sel && t.type === 'expense');
  const parts = [['Fixed costs', a.fixed, '#8d74d6'], ['Kept aside', a.keep, '#e2a23a'], ['Spent', a.spent, '#3383e1'], [a.remaining < 0 ? 'Over budget' : 'Left to spend', Math.abs(a.remaining), a.remaining < 0 ? '#c8452f' : '#5fa77f']];
  const pace = a.remaining < 0 ? ['Over budget', 1] : a.pace > .5 ? [`${money(Math.round(a.pace))} over pace`, 1] : [a.now ? 'On track' : 'Within budget', 0];
  const choice = (k, t, s) => `<button role="radio" aria-checked="${a.carry === k}" data-act="carry" data-k="${k}"><i></i><span><b>${t}</b><small>${s}</small></span></button>`;
  return `${subHeader('Daily budget')}${bar}<div class="cols"><section class="stack">${dayCard(a)}
    <div class="strip scroll" role="group" aria-label="Days of the month">${a.byDay.slice(1).map((v, i) => { const n = i + 1, s = dayOf(m, n), future = n > a.t, c = future || n < a.s ? '' : v > a.daily + .5 ? 'over' : 'under';
      return `<button data-act="day" data-d="${s}" class="${c}" ${future ? 'disabled' : ''} aria-pressed="${s === sel}" aria-label="${fmt.long(s)}, ${future ? 'still to come' : `${money(v)} spent${c === 'over' ? ', over budget' : ''}`}"><small>${fmt.weekday(s).slice(0, 2)}</small><b>${n}</b><i></i></button>`; }).join('')}</div>
    <div><div class="head"><h2>${relDay(sel)}</h2><button class="link" data-act="add-day" data-d="${sel}">Add expense</button></div>
    <div class="rows">${rows.map(t => row(t, { showDate: false })).join('') || `<p class="none">${sel === today() ? 'Nothing spent yet today.' : 'Nothing spent on this day.'}</p>`}</div>${rows.length > 1 ? `<p class="none sumline">${plural(rows.length, 'purchase')}, ${money(sum(rows))}</p>` : ''}</div></section>
  <section class="stack"><div><div class="head"><h2>Where your salary goes</h2><span class="ok ${pace[1] ? 'warn' : ''}">${pace[0]}</span></div>
      <div class="split">${parts.filter(p => p[1] > 0 && p[0] !== 'Over budget').map(p => `<i style="flex:${p[1]};background:${p[2]}"></i>`).join('')}</div>
      <div class="legend">${parts.filter(p => p[1] > 0 || p[0] !== 'Kept aside').map(p => `<span><i style="background:${p[2]}"></i><small>${p[0]}</small><b>${money(Math.round(p[1]))}</b></span>`).join('')}</div>
      <button class="formula" data-act="edit-plan"><span>${money(a.salary)} salary − ${money(a.fixed)} fixed${a.keep ? ` − ${money(a.keep)} kept aside` : ''} = <b>${money(a.full)}</b><br>Over ${a.N} days, that’s <b>${money(Math.round(a.daily))} a day</b>${a.s > 1 ? `. You started on the ${ordinal(a.s)}, so this month covers ${plural(a.N - a.s + 1, 'day')}` : ''}</span>${icon('pencil')}</button></div>
    <div><div class="head"><h2>Day by day</h2><span class="muted">Fixed costs aside</span></div>${dayChart(a, m, sel)}</div>
    <div><div class="head"><h2>When a day goes over or under</h2></div><div class="choices" role="radiogroup" aria-label="When a day goes over or under">
      ${choice('spread', 'Spread it over the rest of the month', 'Each remaining day shifts a little.')}${choice('today', 'Put it all on today', 'Everything saved or overspent so far changes today’s amount.')}</div></div></section></div>`;
}

let at = 0;
export function mountDaily(root, enter) {
  const s = $('.strip', root), on = s && $('[aria-pressed=true]', s); if (!on) return null;
  const to = on.offsetLeft - s.clientWidth / 2 + on.offsetWidth / 2;
  s.scrollLeft = enter ? to : at;
  if (!enter) s.scrollTo({ left: to, behavior: 'smooth' });
  return () => { at = s.scrollLeft; };
}
