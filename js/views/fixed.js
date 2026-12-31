import { subHeader, num, progress, empty } from '../ui.js';
import { icon, tile, art } from '../art.js';
import { esc, money, fmt, today, monthOf, plural } from '../format.js';
import { commitments, paidSum, fixedTotal } from '../plan.js';
import { KINDS } from '../config.js';

const BADGE = { late: 'Overdue', today: 'Due today', soon: 'Due soon' };

export function fixedCard(d) {
  const m = monthOf(today()), list = commitments(d, m), open = list.filter(f => !f.tx), next = open.find(f => f.state) || open[0];
  if (!list.length) return `<a class="card lilac fixedcard" href="#fixed" data-vt="fixed-card"><span class="cap">Fixed costs ${icon('up')}</span><small>Add EMIs, SIPs, rent and bills so they come off your salary first.</small></a>`;
  return `<a class="card lilac fixedcard" href="#fixed" data-vt="fixed-card"><span class="cap">Fixed costs ${icon('up')}</span><b class="mid">${num('fx', fixedTotal(d))}</b><small>${list.length - open.length} of ${list.length} paid this month</small>
    ${progress('fxp', paidSum(list) / fixedTotal(d) * 100, 'dark')}<span class="next">${next ? `<b>${esc(next.name)}</b><span class="${next.state === 'late' ? 'late' : ''}">${BADGE[next.state] || (next.due ? 'Due ' + fmt.day(next.due) : 'To pay')} · ${money(next.amount)}</span>` : '<b>All paid. Nothing left to pay this month.</b>'}</span></a>`;
}

export function fixed(d) {
  const m = monthOf(today()), list = commitments(d, m), total = fixedTotal(d), paid = paidSum(list);
  const none = `<div class="solo">${empty('card', 'What goes out every month?', 'Add your EMIs, SIPs, rent and bills. They come off your salary before the daily budget is worked out.', '<button class="btn" data-act="add-fixed">Add a fixed cost</button>')}</div>`;
  if (!list.length) return subHeader('Fixed costs') + none;
  return `${subHeader('Fixed costs')}<div class="cols even"><section class="stack"><div class="card lilac fixedhero" data-vt="fixed-card"><span class="cap2">${fmt.month(m)}</span><b class="big">${num('fx', total)}</b><small>${money(paid)} paid · ${money(Math.max(0, total - paid))} to go</small><span class="heropic">${art('card')}</span>${progress('fxp', paid / total * 100, 'dark')}</div>
    <p class="say small">Tick one when you pay it. Leafday records the payment and takes it off your balance, but it never touches your daily budget.</p>
    <button class="btn" data-act="add-fixed">${icon('plus')} Add a fixed cost</button></section>
  <section><div class="head"><h2>This month</h2><span class="muted">${plural(list.length, 'payment')}</span></div><div class="fixedlist">${list.map(f => { const k = KINDS[f.kind] || KINDS.other; return `<div class="fx ${f.tx ? 'paid' : ''}">
      <button class="check" role="checkbox" aria-checked="${!!f.tx}" aria-label="${esc(f.name)} paid this month" data-act="pay" data-id="${esc(f.id)}">${icon('check')}</button>
      <button class="main" data-act="edit-fixed" data-id="${esc(f.id)}" aria-label="Edit ${esc(f.name)}">${tile(k)}<span class="who"><b>${esc(f.name)}</b><small>${f.tx ? 'Paid ' + fmt.day(f.tx.date) : f.due ? 'Due ' + fmt.day(f.due) : k.name}${BADGE[f.state] ? ` <em class="${f.state}">${BADGE[f.state]}</em>` : ''}</small></span><strong>${money(f.tx ? f.tx.amount : f.amount)}</strong></button></div>`; }).join('')}</div></section></div>`;
}
