// Forms: add or edit a transaction, goals, budget, notifications and settings.
import { store } from './store.js';
import { sheet, confirmSheet, toast, $, $$ } from './ui.js';
import { art, icon, tile } from './art.js';
import { CATEGORIES, INCOME, METHODS, GOAL_ART, look } from './config.js';
import { esc, money, signed, today, addMonths, monthOf, monthEnd, relDay } from './format.js';
import { goalSaved, alerts } from './select.js';

export const toNumber = s => { const n = Number(String(s).replace(/[₹,\s]/g, '')); return Number.isFinite(n) ? Math.round(n * 100) / 100 : NaN; };
const options = (list, on) => list.map(v => `<option${v === on ? ' selected' : ''}>${esc(v)}</option>`).join('');
const fail = (d, id, msg) => { const e = $('#' + id + '-err', d), i = $('#' + id, d); if (e) e.textContent = msg; i?.setAttribute('aria-invalid', 'true'); i?.focus(); };
const clearErrors = d => { $$('.err', d).forEach(e => e.textContent = ''); $$('[aria-invalid]', d).forEach(e => e.removeAttribute('aria-invalid')); };
const amountField = (id, label, v, hint = '') => `<div class="amountbox"><label for="${id}">${label}</label><div class="amount"><span>₹</span><input id="${id}" inputmode="decimal" placeholder="0" value="${v || ''}" autocomplete="off" maxlength="12"></div><p class="err" id="${id}-err" role="alert"></p>${hint}</div>`;

export let draft = null;   // what is typed in the transaction form, so a page update can put it back

export function txSheet(tx, done) {
  const editing = !!tx?.id;
  draft = { type: 'expense', category: 'food', title: '', amount: '', date: today(), method: 'UPI', status: 'paid', note: '', ...tx };
  const cats = () => Object.entries(draft.type === 'income' ? INCOME : CATEGORIES).map(([k, c]) => `<button type="button" data-cat="${k}" aria-pressed="${draft.category === k}">${tile(c)}<span>${c.name}</span></button>`).join('');
  const names = [...new Set(store.data.txs.filter(t => t.type !== 'saving').map(t => t.title))].slice(0, 40);
  sheet(editing ? 'Edit transaction' : 'Add transaction', `<form id="txform" novalidate>
    <div class="seg" role="group" aria-label="Type"><button type="button" data-type="expense">Expense</button><button type="button" data-type="income">Income</button></div>
    ${amountField('tx-amount', 'Amount', draft.amount)}
    <div class="catgrid" role="group" aria-label="Category"></div>
    <label class="field" for="tx-title"><span id="tx-title-l">Paid to</span><input id="tx-title" list="names" maxlength="60" value="${esc(draft.title)}" autocomplete="off"><datalist id="names">${names.map(n => `<option value="${esc(n)}">`).join('')}</datalist></label><p class="err" id="tx-title-err" role="alert"></p>
    <div class="two"><label class="field" for="tx-date"><span>Date</span><input id="tx-date" type="date" max="${today()}" value="${draft.date}"></label>
    <label class="field" for="tx-method"><span>Payment method</span><select id="tx-method">${options(METHODS, draft.method)}</select></label></div><p class="err" id="tx-date-err" role="alert"></p>
    <label class="field" for="tx-note"><span>Note (optional)</span><input id="tx-note" maxlength="140" value="${esc(draft.note)}" autocomplete="off"></label>
    <label class="switch"><input id="tx-pending" type="checkbox" ${draft.status === 'pending' ? 'checked' : ''}><i></i><span>Still pending</span></label>
    <button class="btn">${editing ? 'Save changes' : 'Add expense'}</button></form>`, (d, close) => {
    const paint = () => {
      $$('[data-type]', d).forEach(b => b.setAttribute('aria-pressed', b.dataset.type === draft.type));
      $('.catgrid', d).innerHTML = cats();
      $('#tx-title-l', d).textContent = draft.type === 'income' ? 'Received from' : 'Paid to';
      if (!editing) $('.btn', d).textContent = draft.type === 'income' ? 'Add income' : 'Add expense';
    };
    paint();
    $('#tx-amount', d).focus();
    d.addEventListener('click', e => {
      const t = e.target.closest('[data-type]'), c = e.target.closest('[data-cat]');
      if (t && t.dataset.type !== draft.type) { draft.type = t.dataset.type; draft.category = draft.type === 'income' ? 'salary' : 'food'; paint(); }
      if (c) { draft.category = c.dataset.cat; draft.picked = true; $$('[data-cat]', d).forEach(b => b.setAttribute('aria-pressed', b === c)); }
    });
    d.addEventListener('input', () => {
      Object.assign(draft, { amount: $('#tx-amount', d).value, title: $('#tx-title', d).value, date: $('#tx-date', d).value, method: $('#tx-method', d).value, note: $('#tx-note', d).value, status: $('#tx-pending', d).checked ? 'pending' : 'paid' });
    });
    // A name used before brings its usual category along, unless one was chosen by hand.
    $('#tx-title', d).addEventListener('change', e => {
      const was = !editing && !draft.picked && store.data.txs.find(t => t.type === draft.type && t.title.toLowerCase() === e.target.value.trim().toLowerCase());
      if (was) { draft.category = was.category; paint(); }
    });
    $('form', d).onsubmit = e => {
      e.preventDefault(); clearErrors(d);
      const amount = toNumber(draft.amount), title = draft.title.trim();
      if (!(amount > 0)) return fail(d, 'tx-amount', 'Enter an amount above zero.');
      if (!title) return fail(d, 'tx-title', draft.type === 'income' ? 'Say who it came from.' : 'Say who you paid.');
      if (!/^\d{4}-\d\d-\d\d$/.test(draft.date) || draft.date > today()) return fail(d, 'tx-date', 'Pick today or an earlier date.');
      const { picked, sample, ...rest } = draft, clean = { ...rest, title, amount, note: draft.note.trim() };
      close(); const id = store.saveTx(clean); done?.(id, clean, editing);
    };
  }, () => { draft = null; });
}

export function budgetSheet() {
  sheet('Monthly budget', `<form novalidate>${amountField('bud', 'How much do you want to spend in a month?', store.data.budget)}
    <button class="btn">Save budget</button>${store.data.budget ? '<button type="button" class="btn ghost" data-none>Remove budget</button>' : ''}</form>`, (d, close) => {
    $('#bud', d).select();
    $('form', d).onsubmit = e => { e.preventDefault(); const n = toNumber($('#bud', d).value); if (!(n > 0)) return fail(d, 'bud', 'Enter an amount above zero.'); close(); store.setMeta({ budget: n }); toast('Budget saved'); };
    $('[data-none]', d)?.addEventListener('click', () => { close(); store.setMeta({ budget: 0 }); toast('Budget removed'); });
  });
}

export function goalSheet(g, done) {
  const now = monthOf(today()); let pic = g?.art || 'camera';
  sheet(g ? 'Edit goal' : 'New goal', `<form novalidate>${amountField('goal-target', 'Target amount', g?.target)}
    <label class="field" for="goal-name"><span>Name</span><input id="goal-name" maxlength="30" value="${esc(g?.name || '')}" autocomplete="off"></label><p class="err" id="goal-name-err" role="alert"></p>
    <label class="field" for="goal-due"><span>Finish by (optional)</span><input id="goal-due" type="date" min="${today()}" value="${g ? g.due || '' : monthEnd(addMonths(now, 6))}"></label>
    <div class="pics" role="group" aria-label="Picture">${GOAL_ART.map(a => `<button type="button" data-pic="${a}" aria-label="${a}" aria-pressed="${a === pic}">${art(a)}</button>`).join('')}</div>
    <button class="btn">${g ? 'Save goal' : 'Create goal'}</button></form>`, (d, close) => {
    d.addEventListener('click', e => { const b = e.target.closest('[data-pic]'); if (b) { pic = b.dataset.pic; $$('[data-pic]', d).forEach(x => x.setAttribute('aria-pressed', x === b)); } });
    $('form', d).onsubmit = e => {
      e.preventDefault(); clearErrors(d);
      const target = toNumber($('#goal-target', d).value), name = $('#goal-name', d).value.trim();
      if (!(target > 0)) return fail(d, 'goal-target', 'Enter a target above zero.');
      if (!name) return fail(d, 'goal-name', 'Give the goal a name.');
      const next = { id: g?.id || 'g-' + Date.now().toString(36), name, target, art: pic, start: g?.start || today(), due: $('#goal-due', d).value };
      const goals = store.data.goals; close();
      store.setMeta({ goals: g ? goals.map(x => x.id === g.id ? next : x) : [...goals, next] }); done?.(next);
    };
  });
}

export function withdrawSheet(g) {
  const saved = goalSaved(store.data, g.id);
  sheet('Withdraw', `<form novalidate>${amountField('out', `From ${esc(g.name)}, ${money(saved)} saved`, '')}<button class="btn">Move to available balance</button></form>`, (d, close) => {
    $('#out', d).focus();
    $('form', d).onsubmit = e => {
      e.preventDefault(); const n = toNumber($('#out', d).value);
      if (!(n > 0)) return fail(d, 'out', 'Enter an amount above zero.');
      if (n > saved) return fail(d, 'out', `Only ${money(saved)} is saved here.`);
      close(); store.saveTx({ type: 'saving', category: 'saving', goal: g.id, title: 'From ' + g.name, amount: -n, date: today(), method: 'Net banking', status: 'paid', note: '' });
      toast(`${money(n)} moved back to your balance`);
    };
  });
}

const READ = 'leafday.read';
const readIds = () => { try { return JSON.parse(localStorage.getItem(READ)) || []; } catch { return []; } };
export const unread = () => { const r = readIds(); return alerts(store.data).filter(a => !r.includes(a.id)).length; };
export function alertsSheet(refresh) {
  const list = alerts(store.data), r = readIds();
  const line = a => a.tx ? `${signed(a.tx)} · ${relDay(a.tx.date)}` : a.text.over ? `${money(a.text.over)} more than planned this month` : a.text.goal !== undefined ? (a.text.goal > 0 ? `${money(a.text.goal)} to go · ${a.text.label}` : 'You made it') : `${money(a.text.left)} left this month`;
  sheet('Notifications', list.length ? `<div class="rows">${list.map(a => `<a class="row" href="#${a.go}" data-close>${tile(a.tx ? look(a.tx) : a)}<span class="who"><b>${esc(a.title)}</b><small>${line(a)}</small></span>${r.includes(a.id) ? '' : '<i class="dot"></i>'}</a>`).join('')}</div>` : '<p class="say">You’re all caught up.</p>');
  try { localStorage.setItem(READ, JSON.stringify([...new Set([...r, ...list.map(a => a.id)])].slice(-200))); } catch {}
  refresh();
}

function backupSheet({ saveFile }) {
  sheet('Backup and restore', `<p class="say">A backup holds every transaction, goal and setting. Use it to move to another phone, or between the offline and online apps.</p>
    <button class="btn" data-file>${icon('save')} Save a backup file</button><button class="btn ghost" data-copy>Copy backup as text</button>
    <form novalidate><label class="btn soft pick"><input id="bk-file" type="file" accept=".json,application/json,text/plain">${icon('back')} Restore from a file</label>
    <label class="field" for="bk-text"><span>Or paste backup text</span><input id="bk-text" autocomplete="off"></label><p class="err" id="bk-text-err" role="alert"></p><button class="btn soft">Restore pasted text</button></form>`, (d, close) => {
    const restore = text => {
      try { if (JSON.parse(text)?.app !== 'leafday') throw 0; } catch { return fail(d, 'bk-text', 'That isn’t a Leafday backup.'); }
      close();
      confirmSheet('Restore this backup?', 'It replaces everything in the app now.', 'Replace my data', () => { if (store.restore(text)) { dispatchEvent(new Event('leafday-reset')); toast('Backup restored'); } else toast('That backup is damaged, so nothing was changed'); });
    };
    $('[data-file]', d).onclick = () => saveFile(`leafday-backup-${today()}.json`, store.backup(), 'application/json', 'Backup sent to your downloads');
    $('[data-copy]', d).onclick = async () => {
      const text = store.backup();
      try { await navigator.clipboard.writeText(text); toast('Backup copied'); }
      catch { const t = document.createElement('textarea'); t.value = text; d.append(t); t.select(); const ok = document.execCommand('copy'); t.remove(); toast(ok ? 'Backup copied' : 'Copying isn’t allowed here. Save a file instead.'); }
    };
    $('#bk-file', d).onchange = async e => { const f = e.target.files[0]; if (f) restore(await f.text()); };
    $('form', d).onsubmit = e => { e.preventDefault(); clearErrors(d); restore($('#bk-text', d).value); };
  });
}

export function profileSheet({ exportCsv, saveFile }) {
  const d0 = store.data, where = store.mode === 'cloud' ? 'Saved privately to your account, on every device you sign in to.' : globalThis.LEAFDAY_OFFLINE ? 'Saved on this device, inside this browser. Clearing the browser’s data erases it, so save a backup now and then.' : 'Saved in this browser only.';
  sheet('Your account', `<div class="me"><span class="avatar">${art('person')}</span><label class="field" for="me-name"><span>Your name</span><input id="me-name" maxlength="40" value="${esc(d0.name)}" placeholder="Add your name" autocomplete="name"></label></div>
    <div class="setlist"><button data-do="budget">${icon('bars')}<span>Monthly budget<small>${d0.budget ? money(d0.budget) : 'Not set'}</small></span>${icon('right')}</button>
    <button data-do="opening">${icon('wallet')}<span>Starting balance<small>${d0.sample && d0.opening < 0 ? 'Set by the sample data' : money(d0.opening) + ' before your first transaction'}</small></span>${icon('right')}</button>
    <button data-do="export">${icon('save')}<span>Export everything<small>A CSV file of ${d0.txs.length} transactions</small></span>${icon('right')}</button>
    <button data-do="backup">${icon('copy')}<span>Backup and restore<small>Keep a copy, or move to another device</small></span>${icon('right')}</button>
    <button data-do="reset">${icon(d0.sample ? 'trash' : 'back')}<span>${d0.sample ? 'Clear sample data and start fresh' : 'Bring back the sample data'}<small>${d0.sample ? 'You’re looking at made-up transactions' : 'Replaces what you’ve recorded'}</small></span>${icon('right')}</button></div><p class="say small">${where}</p>`, (d, close) => {
    $('#me-name', d).onchange = e => store.setMeta({ name: e.target.value.trim() });
    const run = {
      budget: () => budgetSheet(), export: exportCsv, backup: () => backupSheet({ saveFile }),
      opening: () => sheet('Starting balance', `<form novalidate>${amountField('open', 'What you had before your first transaction here', d0.sample && d0.opening < 0 ? '' : Math.round(d0.opening * 100) / 100)}<button class="btn">Save</button></form>`, (x, bye) => {
        $('#open', x).select(); $('form', x).onsubmit = e => { e.preventDefault(); const n = toNumber($('#open', x).value || 0); if (Number.isNaN(n)) return fail(x, 'open', 'Enter a number.'); bye(); store.setMeta({ opening: n }); toast('Starting balance saved'); };
      }),
      reset: () => d0.sample
        ? confirmSheet('Start fresh?', 'This removes every transaction, goal and budget here, including any you added, so you can record your own.', 'Clear everything', () => { store.reset(false); dispatchEvent(new Event('leafday-reset')); toast('All clear. Add your first transaction.'); })
        : confirmSheet('Bring back the sample?', 'This removes everything you’ve recorded and puts the made-up transactions back.', 'Replace my data', () => { store.reset(true); dispatchEvent(new Event('leafday-reset')); toast('Sample data is back'); }),
    };
    d.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b) { $('#me-name', d).blur(); if (b.dataset.do !== 'export') close(); run[b.dataset.do](); } });
  });
}
