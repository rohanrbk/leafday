import { header, num, monthButton, row, empty } from '../ui.js';
import { art, icon } from '../art.js';
import { sparkline, monthBars } from '../charts.js';
import { money, pct, addDays, addMonths, monthOf, today, esc, fmt } from '../format.js';
import { dayCard, setupCard } from './daily.js';
import { fixedCard } from './fixed.js';
import { allowance } from '../plan.js';
import { sum, inMonth, balance, lastDay, goalSaved, patterns, between } from '../select.js';

export function home(d, ui, unread) {
  const m = ui.month, now = monthOf(today()), end = lastDay(m), isNow = m === now;
  const income = sum(inMonth(d.txs, m, 'income')), spent = sum(inMonth(d.txs, m, 'expense'));
  const bal = balance(d, isNow ? undefined : end), g = d.goals[0], saved = g ? goalSaved(d, g.id) : 0;
  const week = Array.from({ length: 7 }, (_, i) => { const s = addDays(end, i - 6); return sum(between(d.txs, s, s, 'expense')); });
  const recent = (isNow ? d.txs : inMonth(d.txs, m)).filter(t => t.type !== 'saving').slice(0, 6), p = patterns(d, m), day = sum(between(d.txs, today(), today(), 'expense'));
  const trend = Array.from({ length: 6 }, (_, i) => addMonths(now, i - 5)).map(k => ({ m: k, on: k === m, income: sum(inMonth(d.txs, k, 'income')), expense: sum(inMonth(d.txs, k, 'expense')) }));
  const hide = v => ui.hidden ? '₹••••••' : v;

  const a = allowance(d, now), hr = new Date().getHours(), hello = hr < 5 ? 'Up late' : hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';

  return `${header(unread)}<p class="hello"><b>${hello}${d.name ? ', ' + esc(d.name.split(' ')[0]) : ''}</b> ${fmt.long(today())}</p><div class="cols home">
  <section class="stack">
    <div class="card green"><div class="walletart">${art('wallet')}</div>
      <button class="avail" data-act="eye" aria-pressed="${ui.hidden}" aria-label="${ui.hidden ? 'Show' : 'Hide'} amounts">${isNow ? 'Available now' : 'Closing balance'} ${icon(ui.hidden ? 'eyeoff' : 'eye')}</button>
      <p class="big">${hide(num('bal', bal))}</p>${monthButton(m, 'on-green')}
      <div class="flow"><button data-act="flow" data-t="income"><span class="disc">${icon('in')}</span><span>Income<b>${hide(num('inc', income))}</b></span></button>
      <button data-act="flow" data-t="expense"><span class="disc">${icon('up')}</span><span>Expenses<b>${hide(num('exp', spent))}</b></span></button></div></div>
    ${isNow ? a ? dayCard(a, true) : setupCard(d) : ''}
    <div class="pairs"><a class="card blue" href="#insights" data-vt="spend-card"><span class="cap">Spending ${icon('up')}</span><b class="mid">${num('sp', spent)}</b><small>${d.budget ? pct(spent, d.budget) + '% of budget' : 'No budget set'}</small>${sparkline(week, 'Spending over 7 days, ' + week.map(money).join(', '))}</a>
    <a class="card peach" href="#savings" data-vt="goal-card"><span class="cap">Savings ${icon('up')}</span><b class="mid">${g ? num('sv', saved) : 'Start one'}</b><small>${g ? esc(g.name) : 'Set a goal to save for'}</small><span class="goalart" data-vt="goal-art">${art(g?.art || 'camera')}</span>${g ? `<span class="gpill" style="--p:${Math.min(100, pct(saved, g.target))}%"><b>${pct(saved, g.target)}%</b></span>` : ''}</a></div>
  </section>
  <section class="stack">${isNow && (a || d.fixed.length) ? fixedCard(d) : ''}<div><div class="head"><h2>Recent activity</h2><a href="#activity" class="link">See all</a></div>
    <div class="rows">${recent.map(t => row(t)).join('') || empty('coins', 'Nothing here yet', 'Add your first expense or income and it shows up here.', '<button class="btn" data-act="add">Add a transaction</button>')}</div></div></section>
  <section class="wide"><div class="head"><h2>${isNow ? 'This month' : 'That month'}</h2><span class="muted">Income and expenses</span></div>
    <div class="summary"><div class="facts">
      <div>${isNow ? `<small>Spent today</small><b>${num('today', day)}</b>` : `<small>Kept that month</small><b>${num('kept', income - spent)}</b>`}</div>
      <div><small>Daily average</small><b>${num('avg', Math.round(p.average))}</b></div>
      <div><small>${p.prevTotal ? 'Against last month' : 'Last month'}</small><b class="${p.diff > 0 ? 'more' : 'less'}">${p.prevTotal ? `${p.diffPct}% ${p.diff > 0 ? 'more' : 'less'}` : 'No data'}</b></div></div>
      <div class="trend">${monthBars(trend)}<p class="key"><span><i style="background:#35735a"></i>Income</span><span><i style="background:#68a6f7"></i>Expenses</span></p></div></div></section></div>`;
}
