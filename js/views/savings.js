import { subHeader, num, progress, empty } from '../ui.js';
import { art, icon } from '../art.js';
import { esc, money, pct, fmt, today, monthOf } from '../format.js';
import { goalSaved, goalPace, balance, sum, inMonth } from '../select.js';
import { QUICK_AMOUNTS } from '../config.js';

export const currentGoal = (d, ui) => d.goals.find(g => g.id === ui.goal) || d.goals[0];
const switcher = (d, g) => d.goals.length > 1 ? `<div class="scroll cats" role="group" aria-label="Goals">${d.goals.map(x => `<button data-act="goal" data-id="${esc(x.id)}" aria-pressed="${x === g}">${esc(x.name)}</button>`).join('')}</div>` : '';
const none = `<div class="solo">${empty('camera', 'What are you saving for?', 'Set a goal, then move money into it whenever you like.', '<button class="btn" data-act="new-goal">Create a goal</button>')}</div>`;

export function savings(d, ui) {
  const g = currentGoal(d, ui);
  if (!g) return subHeader('Savings') + none;
  const saved = goalSaved(d, g.id), p = saved / g.target * 100, a = ui.transfer, quick = QUICK_AMOUNTS.includes(a);
  return `${subHeader('Savings')}${switcher(d, g)}<div class="cols even"><section class="stack">
    <button class="card peach goal" data-act="plan" data-vt="goal-card" aria-label="${esc(g.name)}, open monthly plan"><span class="eyebrow plain">Your goal</span><b class="name">${esc(g.name)}</b>
      <b class="big" id="goal-amt">${num('sv', saved)}</b><span class="of">of ${money(g.target)}</span><span class="goalart" data-vt="goal-art">${art(g.art)}</span>
      ${progress('goal' + esc(g.id), p, 'dark')}<span class="ends"><b>${pct(saved, g.target)}% saved</b><span>${saved >= g.target ? 'Goal reached' : money(g.target - saved) + ' to go'}</span></span></button></section>
  <section class="stack"><h2 class="tight">Move money</h2>
    <div class="panel wallet"><span class="tile" style="background:#cfe6b7">${icon('wallet')}</span><span><b>Available balance</b><small>Leafday wallet</small></span><strong>${num('bal', balance(d))}</strong></div>
    <div class="panel sage"><label for="amount">Transfer amount</label><div class="amount"><span>₹</span><input id="amount" inputmode="decimal" value="${a ? new Intl.NumberFormat('en-IN').format(a) : ''}" placeholder="0" autocomplete="off" maxlength="12"></div>
      <div class="quick">${QUICK_AMOUNTS.map(q => `<button data-act="quick" data-q="${q}" aria-pressed="${quick && q === a}">${money(q)}</button>`).join('')}</div><p class="err" id="terr" role="alert"></p></div>
    <button class="btn" data-act="transfer">${ui.done ? icon('check') + ' Transfer complete' : 'Confirm transfer'}</button>
    <a class="btn ghost" href="#plan">See monthly plan</a></section></div>`;
}

export function plan(d, ui) {
  const g = currentGoal(d, ui);
  if (!g) return subHeader('Monthly plan') + none;
  const { saved, label, ok } = goalPace(d, g), fill = saved / g.target * 10, spent = sum(inMonth(d.txs, monthOf(today()), 'expense')), left = d.budget - spent;
  const need = g.due && g.due > today() && saved < g.target ? (() => { const n = Math.max(1, (+g.due.slice(0, 4) - +today().slice(0, 4)) * 12 + +g.due.slice(5, 7) - +today().slice(5, 7)); return Math.ceil((g.target - saved) / n); })() : 0;
  return `${subHeader('Monthly plan')}${switcher(d, g)}<div class="cols even"><section class="stack"><div class="card peach hero-goal" data-vt="goal-card"><span data-vt="goal-art">${art(g.art)}</span></div></section>
  <section class="stack"><div class="head"><h2>${esc(g.name)}</h2><span class="ok ${ok ? '' : 'warn'}">${icon(ok ? 'check' : 'clock')} ${label}</span></div>
    <div class="panel"><small>Saved so far</small><p class="big">${num('plan', saved)}</p>
      <div class="cells" role="img" aria-label="${pct(saved, g.target)}% saved">${Array.from({ length: 10 }, (_, i) => `<span><i style="--f:${Math.max(0, Math.min(1, fill - i)) * 100}%;--d:${i * 70}ms"></i></span>`).join('')}</div>
      <span class="ends"><b>${pct(saved, g.target)}% saved</b><span>Target ${money(g.target)}</span></span></div>
    <dl class="lines"><div><dt>Monthly spending</dt><dd>${money(spent)}</dd></div>${d.budget ? `<div><dt>${left < 0 ? 'Over budget' : 'Budget remaining'}</dt><dd>${money(Math.abs(left))}</dd></div>` : ''}
      ${need ? `<div><dt>Save each month until ${fmt.month(g.due)}</dt><dd>${money(need)}</dd></div>` : ''}</dl>
    <a class="btn" href="#insights">Back to insights</a></section></div>`;
}
