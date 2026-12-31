// Forms: add or edit a transaction, goals, budget, notifications and settings.
import { store } from './store.js';
import { sheet, confirmSheet, toast, $, $$ } from './ui.js';
import { art, icon, tile } from './art.js';
import { INCOME, METHODS, GOAL_ART, KINDS, QUICK_ADD, pickable, look } from './config.js';
import { esc, money, signed, today, addMonths, monthOf, monthEnd, relDay, addDays, fmt } from './format.js';
import { goalSaved, alerts } from './select.js';
import { commitments, fixedTotal } from './plan.js';

export const toNumber = s => { const n = Number(String(s).replace(/[₹,\s]/g, '')); return Number.isFinite(n) ? Math.round(n * 100) / 100 : NaN; };
const options = (list, on) => list.map(v => `<option${v === on ? ' selected' : ''}>${esc(v)}</option>`).join('');
const fail = (d, id, msg) => { const e = $('#' + id + '-err', d), i = $('#' + id, d); if (e) e.textContent = msg; i?.setAttribute('aria-invalid', 'true'); i?.focus(); };
const clearErrors = d => { $$('.err', d).forEach(e => e.textContent = ''); $$('[aria-invalid]', d).forEach(e => e.removeAttribute('aria-invalid')); };
const amountField = (id, label, v, hint = '') => `<div class="amountbox"><label for="${id}">${label}</label><div class="amount"><span>₹</span><input id="${id}" inputmode="decimal" placeholder="0" value="${v || ''}" autocomplete="off" maxlength="12"></div><p class="err" id="${id}-err" role="alert"></p>${hint}</div>`;

export let draft = null;   // what is typed in the transaction form, so a page update can put it back

export function txSheet(tx, done) {
  const editing = !!tx?.id;
  draft = { type: 'expense', category: 'food', title: '', amount: '', date: today(), method: 'UPI', status: 'paid', note: '', ...tx };
  const cats = () => (draft.type === 'income' ? Object.entries(INCOME) : pickable()).map(([k, c]) => `<button type="button" data-cat="${k}" aria-pressed="${draft.category === k}">${tile(c)}<span>${esc(c.name)}</span></button>`).join('') + (draft.type === 'income' ? '' : `<button type="button" data-newcat aria-expanded="false"><span class="tile newcat">${icon('plus')}</span><span>New</span></button>`);
  const names = [...new Set(store.data.txs.filter(t => t.type !== 'saving').map(t => t.title))].slice(0, 40);
  sheet(editing ? 'Edit transaction' : 'Add transaction', `<form id="txform" novalidate>
    <div class="seg" role="group" aria-label="Type"><button type="button" data-type="expense">Expense</button><button type="button" data-type="income">Income</button></div>
    ${amountField('tx-amount', 'Amount', draft.amount, `<div class="adders">${QUICK_ADD.map(n => `<button type="button" data-plus="${n}">+${n}</button>`).join('')}</div>`)}
    <div class="catgrid" role="group" aria-label="Category"></div>
    <div class="newrow" hidden><label class="field" for="cat-name"><span>New category</span><input id="cat-name" maxlength="24" autocomplete="off"></label><button type="button" class="btn soft" data-savecat>Add</button><p class="err" id="cat-name-err" role="alert"></p></div>
    <label class="field" for="tx-title"><span id="tx-title-l">Paid to</span><input id="tx-title" list="names" maxlength="60" value="${esc(draft.title)}" autocomplete="off"><datalist id="names">${names.map(n => `<option value="${esc(n)}">`).join('')}</datalist></label><p class="err" id="tx-title-err" role="alert"></p>
    <div class="daychips" role="group" aria-label="Quick dates"><button type="button" data-day="0">Today</button><button type="button" data-day="-1">Yesterday</button></div>
    <div class="two"><label class="field" for="tx-date"><span>Date</span><input id="tx-date" type="date" max="${today()}" value="${draft.date}"></label>
    <label class="field" for="tx-method"><span>Payment method</span><select id="tx-method">${options(METHODS, draft.method)}</select></label></div><p class="err" id="tx-date-err" role="alert"></p>
    <label class="field" for="tx-note"><span>Note (optional)</span><input id="tx-note" maxlength="140" value="${esc(draft.note)}" autocomplete="off"></label>
    <label class="switch"><input id="tx-pending" type="checkbox" ${draft.status === 'pending' ? 'checked' : ''}><i></i><span>Still pending</span></label>
    <button class="btn">${editing ? 'Save changes' : 'Add expense'}</button></form>`, (d, close) => {
    const paint = () => {
      $$('[data-type]', d).forEach(b => b.setAttribute('aria-pressed', b.dataset.type === draft.type));
      $('.catgrid', d).innerHTML = cats();
      $('#tx-title-l', d).textContent = draft.type === 'income' ? 'Received from' : 'Paid to';
      if (!editing) $('#txform>.btn', d).textContent = draft.type === 'income' ? 'Add income' : 'Add expense';
    };
    const days = () => $$('[data-day]', d).forEach(b => b.setAttribute('aria-pressed', draft.date === addDays(today(), +b.dataset.day)));
    const saveCat = () => {
      clearErrors(d); const name = $('#cat-name', d).value.trim(); if (!name) return fail(d, 'cat-name', 'Give it a name.');
      const id = store.addCategory(name); if (!id) return fail(d, 'cat-name', `${name} is already in the list.`);
      draft.category = id; draft.picked = true; $('#cat-name', d).value = ''; $('.newrow', d).hidden = true; paint();
      $(`[data-cat="${id}"]`, d).scrollIntoView({ block: 'nearest' });
    };
    $('#cat-name', d).oninput = () => clearErrors(d);
    $('#cat-name', d).onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); saveCat(); } };
    paint(); days();
    $('#tx-amount', d).focus();
    d.addEventListener('click', e => {
      const t = e.target.closest('[data-type]'), c = e.target.closest('[data-cat]');
      if (t && t.dataset.type !== draft.type) { draft.type = t.dataset.type; draft.category = draft.type === 'income' ? 'salary' : 'food'; paint(); }
      const plus = e.target.closest('[data-plus]'), day = e.target.closest('[data-day]');
      if (plus) { const n = toNumber($('#tx-amount', d).value || 0) || 0; draft.amount = $('#tx-amount', d).value = String(Math.round((n + +plus.dataset.plus) * 100) / 100); }
      if (day) { draft.date = $('#tx-date', d).value = addDays(today(), +day.dataset.day); days(); }
      if (e.target.closest('[data-newcat]')) { const r = $('.newrow', d); r.hidden = !r.hidden; if (!r.hidden) { $('#cat-name', d).focus({ preventScroll: true }); r.scrollIntoView({ block: 'center' }); } }
      if (e.target.closest('[data-savecat]')) saveCat();
      if (t) $('.newrow', d).hidden = true;
      if (c) { draft.category = c.dataset.cat; draft.picked = true; $$('[data-cat]', d).forEach(b => b.setAttribute('aria-pressed', b === c)); }
    });
    d.addEventListener('input', () => {
      Object.assign(draft, { amount: $('#tx-amount', d).value, title: $('#tx-title', d).value, date: $('#tx-date', d).value, method: $('#tx-method', d).value, note: $('#tx-note', d).value, status: $('#tx-pending', d).checked ? 'pending' : 'paid' }); days();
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
  if (store.data.plan) return planSheet();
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

// Salary and what to keep aside. Fixed costs have their own screen.
export function planSheet(done) {
  const p = store.data.plan, fx = fixedTotal(store.data);
  sheet(p ? 'Salary and savings' : 'Set up daily budget', `<form novalidate>${amountField('salary', 'Monthly salary', p?.salary)}${amountField('keep', 'Keep aside each month (optional)', p?.keep)}
    <p class="say small">Keep aside is money the daily budget never touches, such as an emergency fund or a savings goal.${fx ? ` Your ${money(fx)} of fixed costs also comes off first.` : ''}</p>
    <button class="btn">${p ? 'Save' : 'Save and add fixed costs'}</button>${p ? '<button type="button" class="btn ghost" data-none>Turn off daily budget</button>' : ''}</form>`, (d, close) => {
    if (!p) $('#salary', d).focus();
    $('form', d).onsubmit = e => {
      e.preventDefault(); clearErrors(d);
      const salary = toNumber($('#salary', d).value), keep = toNumber($('#keep', d).value || 0);
      if (!(salary > 0)) return fail(d, 'salary', 'Enter an amount above zero.');
      if (!(keep >= 0)) return fail(d, 'keep', 'Enter an amount, or leave it empty.');
      if (keep > salary) return fail(d, 'keep', 'This is more than your salary.');
      close(); store.setMeta({ plan: { carry: 'spread', start: today(), ...p, salary, keep } }); toast(p ? 'Saved' : 'Daily budget is on. Add your fixed costs next.'); if (!p) done?.();
    };
    $('[data-none]', d)?.addEventListener('click', () => { close(); store.setMeta({ plan: null }); toast('Daily budget turned off', 'Undo', () => store.setMeta({ plan: p })); });
  });
}

export function fixedSheet(f) {
  let kind = f?.kind || 'emi';
  sheet(f ? 'Edit fixed cost' : 'Add fixed cost', `<form novalidate>${amountField('fx-amount', 'Amount each month', f?.amount)}
    <div class="catgrid" role="group" aria-label="Type">${Object.entries(KINDS).map(([k, c]) => `<button type="button" data-kind="${k}" aria-pressed="${k === kind}">${tile(c)}<span>${c.name}</span></button>`).join('')}</div>
    <div class="nameday"><label class="field" for="fx-name"><span>Name</span><input id="fx-name" maxlength="40" value="${esc(f?.name || '')}" placeholder="Bike EMI" autocomplete="off"></label>
    <label class="field" for="fx-day"><span>Due day</span><input id="fx-day" inputmode="numeric" maxlength="2" value="${f?.day || ''}" placeholder="5" autocomplete="off"></label></div><p class="err" id="fx-name-err" role="alert"></p><p class="err" id="fx-day-err" role="alert"></p>
    <button class="btn">${f ? 'Save changes' : 'Add fixed cost'}</button>${f ? '<button type="button" class="btn ghost" data-drop>Remove</button>' : ''}</form>`, (d, close) => {
    if (!f) $('#fx-amount', d).focus();
    d.addEventListener('click', e => { const b = e.target.closest('[data-kind]'); if (b) { kind = b.dataset.kind; $$('[data-kind]', d).forEach(x => x.setAttribute('aria-pressed', x === b)); } });
    $('form', d).onsubmit = e => {
      e.preventDefault(); clearErrors(d);
      const amount = toNumber($('#fx-amount', d).value), name = $('#fx-name', d).value.trim(), raw = $('#fx-day', d).value.trim(), day = raw ? Number(raw) : null;
      if (!(amount > 0)) return fail(d, 'fx-amount', 'Enter an amount above zero.');
      if (!name) return fail(d, 'fx-name', 'Give it a name.');
      if (day !== null && !(Number.isInteger(day) && day >= 1 && day <= 31)) return fail(d, 'fx-day', 'Use a day from 1 to 31, or leave it empty.');
      const next = { id: f?.id || 'fx-' + Date.now().toString(36), name, kind, amount, day }, list = store.data.fixed; close();
      store.setMeta({ fixed: f ? list.map(x => x.id === f.id ? next : x) : [...list, next] }); toast(f ? 'Changes saved' : `${name} added`);
    };
    $('[data-drop]', d)?.addEventListener('click', () => { const list = store.data.fixed; close(); store.setMeta({ fixed: list.filter(x => x.id !== f.id) }); toast(`${f.name} removed`, 'Undo', () => store.setMeta({ fixed: list })); });
  });
}

export function categorySheet() {
  const own = store.data.custom.filter(c => !c.gone);
  sheet('Your categories', `<p class="say">Add anything the built-in list misses, such as pet care.</p><div class="own">${own.map(c => `<span>${esc(c.name)}<button data-drop="${esc(c.id)}" aria-label="Remove ${esc(c.name)}">${icon('close')}</button></span>`).join('')}</div>
    <form novalidate><label class="field" for="own-name"><span>New category</span><input id="own-name" maxlength="24" autocomplete="off"></label><p class="err" id="own-name-err" role="alert"></p><button class="btn">Add category</button></form>`, d => {
    $('form', d).onsubmit = e => { e.preventDefault(); clearErrors(d); const name = $('#own-name', d).value.trim(); if (!name) return fail(d, 'own-name', 'Give it a name.'); if (!store.addCategory(name)) return fail(d, 'own-name', `${name} is already in the list.`); toast(`${name} added`); categorySheet(); };
    d.addEventListener('click', e => { const b = e.target.closest('[data-drop]'); if (b) { store.dropCategory(b.dataset.drop); toast('Removed. Past expenses keep the name.'); categorySheet(); } });
  });
}

const LOOK = 'leafday.look';
export const theme = () => { try { return localStorage.getItem(LOOK) || 'light'; } catch { return 'light'; } };
export function setTheme(t) {
  try { localStorage.setItem(LOOK, t); } catch {}
  const look = document.documentElement.dataset.look = t === 'auto' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : t;
  $('meta[name=theme-color]')?.setAttribute('content', look === 'dark' ? '#111917' : '#fcfcfc');
}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (theme() === 'auto') setTheme('auto'); });

const READ = 'leafday.read';
const readIds = () => { try { return JSON.parse(localStorage.getItem(READ)) || []; } catch { return []; } };
const notes = () => alerts(store.data, commitments(store.data, monthOf(today())));
export const unread = () => { const r = readIds(); return notes().filter(a => !r.includes(a.id)).length; };
export function alertsSheet(refresh) {
  const list = notes(), r = readIds();
  const line = a => a.text?.note ? a.text.note : a.text?.due ? `${money(a.text.amount)} · ${fmt.day(a.text.due)}` : a.tx ? `${signed(a.tx)} · ${relDay(a.tx.date)}` : a.text.over ? `${money(a.text.over)} more than planned this month` : a.text.goal !== undefined ? (a.text.goal > 0 ? `${money(a.text.goal)} to go · ${a.text.label}` : 'You made it') : `${money(a.text.left)} left this month`;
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
    <div class="seg looks" role="group" aria-label="Appearance">${[['light', 'Light'], ['dark', 'Dark'], ['auto', 'Match phone']].map(([k, n]) => `<button data-look="${k}" aria-pressed="${theme() === k}">${n}</button>`).join('')}</div>
    <div class="setlist"><button data-do="budget">${icon('bars')}<span>${d0.plan ? 'Salary and savings' : 'Monthly budget'}<small>${d0.plan ? `${money(d0.plan.salary)} a month, ${money(d0.plan.keep || 0)} kept aside` : d0.budget ? money(d0.budget) : 'Not set'}</small></span>${icon('right')}</button>
    ${d0.plan ? '' : `<button data-do="plan">${icon('target')}<span>Daily budget<small>Work out what you can spend each day</small></span>${icon('right')}</button>`}
    <button data-do="fixed">${icon('clock')}<span>Fixed costs<small>${d0.fixed.length ? money(fixedTotal(d0)) + ' a month' : 'EMIs, SIPs, rent and bills'}</small></span>${icon('right')}</button>
    <button data-do="cats">${icon('plus')}<span>Your categories<small>${d0.custom.filter(c => !c.gone).length || 'None'} added</small></span>${icon('right')}</button>
    <button data-do="opening">${icon('wallet')}<span>Starting balance<small>${d0.sample && d0.opening < 0 ? 'Set by the sample data' : money(d0.opening) + ' before your first transaction'}</small></span>${icon('right')}</button>
    <button data-do="export">${icon('save')}<span>Export everything<small>A CSV file of ${d0.txs.length} transactions</small></span>${icon('right')}</button>
    <button data-do="backup">${icon('copy')}<span>Backup and restore<small>Keep a copy, or move to another device</small></span>${icon('right')}</button>
    <button data-do="reset">${icon(d0.sample ? 'trash' : 'back')}<span>${d0.sample ? 'Clear sample data and start fresh' : 'Bring back the sample data'}<small>${d0.sample ? 'You’re looking at made-up transactions' : 'Replaces what you’ve recorded'}</small></span>${icon('right')}</button></div><p class="say small">${where}</p>`, (d, close) => {
    $('#me-name', d).onchange = e => store.setMeta({ name: e.target.value.trim() });
    const run = {
      budget: () => budgetSheet(), plan: () => planSheet(() => { location.hash = 'fixed'; }), fixed: () => { location.hash = 'fixed'; }, cats: () => categorySheet(), export: exportCsv, backup: () => backupSheet({ saveFile }),
      opening: () => sheet('Starting balance', `<form novalidate>${amountField('open', 'What you had before your first transaction here', d0.sample && d0.opening < 0 ? '' : Math.round(d0.opening * 100) / 100)}<button class="btn">Save</button></form>`, (x, bye) => {
        $('#open', x).select(); $('form', x).onsubmit = e => { e.preventDefault(); const n = toNumber($('#open', x).value || 0); if (Number.isNaN(n)) return fail(x, 'open', 'Enter a number.'); bye(); store.setMeta({ opening: n }); toast('Starting balance saved'); };
      }),
      reset: () => d0.sample
        ? confirmSheet('Start fresh?', 'This removes every transaction, goal and budget here, including any you added, so you can record your own.', 'Clear everything', () => { store.reset(false); dispatchEvent(new Event('leafday-reset')); toast('All clear. Add your first transaction.'); })
        : confirmSheet('Bring back the sample?', 'This removes everything you’ve recorded and puts the made-up transactions back.', 'Replace my data', () => { store.reset(true); dispatchEvent(new Event('leafday-reset')); toast('Sample data is back'); }),
    };
    d.addEventListener('click', e => { const l = e.target.closest('[data-look]'); if (l) { setTheme(l.dataset.look); $$('[data-look]', d).forEach(x => x.setAttribute('aria-pressed', x === l)); } const b = e.target.closest('[data-do]'); if (b) { $('#me-name', d).blur(); if (b.dataset.do !== 'export') close(); run[b.dataset.do](); } });
  });
}
