import { subHeader, empty } from '../ui.js';
import { art, icon } from '../art.js';
import { esc, signed, fmt } from '../format.js';
import { look } from '../config.js';

export function transaction(d, id) {
  const t = d.txs.find(x => x.id === id);
  if (!t) return subHeader('Transaction') + `<div class="solo">${empty('receipt', 'This transaction is gone', 'It may have been deleted.', '<a class="btn" href="#activity">Go to activity</a>')}</div>`;
  const l = look(t), k = `tx-${t.id}`, pending = t.status === 'pending';
  return `${subHeader('Transaction')}<div class="cols even"><section><div class="receipt" style="--tint:${l.tint}" data-vt="${esc(k)}-card"><span class="pic" data-vt="${esc(k)}-art">${art(l.art, 'pop')}</span>
      <h2 data-vt="${esc(k)}-title">${esc(t.title)}</h2><p class="huge" data-vt="${esc(k)}-amt">${signed(t)}</p><span class="tag">${esc(l.name)}</span></div></section>
    <section class="stack"><dl class="lines roomy"><div><dt>Date</dt><dd>${fmt.full(t.date)}</dd></div><div><dt>Payment method</dt><dd>${esc(t.method)}</dd></div>
      ${t.note ? `<div><dt>Note</dt><dd>${esc(t.note)}</dd></div>` : ''}
      <div><dt>Status</dt><dd><button class="ok ${pending ? 'warn' : ''}" data-act="status" title="Tap to change">${icon(pending ? 'clock' : 'check')} ${pending ? 'Pending' : t.type === 'income' ? 'Received' : t.type === 'saving' ? 'Moved' : 'Paid'}</button></dd></div></dl>
      <button class="btn" data-act="back">Done</button><div class="two">${t.type === 'saving' ? '' : `<button class="btn soft" data-act="edit">${icon('pencil')} Edit</button>`}<button class="btn soft" data-act="delete">${icon('trash')} Delete</button></div></section></div>`;
}
