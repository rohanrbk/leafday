// Routing, rendering and every action a button can trigger.
import { store } from './store.js';
import { $, $$, settle, menu, toast, confirmSheet, flyCoins, confetti, calm } from './ui.js';
import { icon } from './art.js';
import { monthOf, today, addDays, addMonths, monthEnd, fmt, money, round2 } from './format.js';
import { months, balance, lastDay, goalSaved } from './select.js';
import { look, KINDS } from './config.js';
import { home } from './views/home.js';
import { insights, mountInsights, selectBar } from './views/insights.js';
import { activity, activityList, filtered, SORTS } from './views/activity.js';
import { savings, plan, currentGoal } from './views/savings.js';
import { transaction } from './views/transaction.js';
import { daily, mountDaily } from './views/daily.js';
import { fixed } from './views/fixed.js';
import { paidTx } from './plan.js';
import { txSheet, planSheet, fixedSheet, categorySheet, theme, setTheme, budgetSheet, goalSheet, withdrawSheet, alertsSheet, profileSheet, unread, toNumber, draft } from './sheets.js';

setTheme(theme());
const view = $('#view'), nav = $('#nav');
const noFilter = () => ({ q: '', type: 'all', cat: null, range: null, all: false, sort: 'new' });
const peek = k => { try { return localStorage.getItem(k); } catch { return null; } };
const ui = { month: monthOf(today()), unit: 'day', end: today(), sel: 6, filter: noFilter(), goal: null, day: null, transfer: 0, done: false, hidden: peek('leafday.hide') === '1' };
let route = '', trail = [], returning = null, unmount = null, busy = false, stale = false;

const TABS = [['home', 'Home', 'home'], ['insights', 'Insights', 'bars'], ['add'], ['activity', 'Activity', 'receipt'], ['savings', 'Savings', 'target']];
nav.innerHTML = TABS.map(([id, name, ic]) => id === 'add' ? `<button class="add" data-act="add" aria-label="Add a transaction">${icon('plus')}</button>` : `<a href="#${id}">${icon(ic)}<span>${name}</span></a>`).join('');

const here = () => { const h = location.hash.slice(1); return h.startsWith('tx-') || ['home', 'insights', 'activity', 'savings', 'plan', 'daily', 'fixed'].includes(h) ? h : 'home'; };
const setMonth = m => { ui.month = m; ui.day = null; ui.end = lastDay(m); ui.sel = ui.unit === 'day' ? 6 : 5; };

function html() {
  const d = store.data, n = unread();
  if (route.startsWith('tx-')) return transaction(d, route.slice(3));
  return { home: () => home(d, ui, n), insights: () => insights(d, ui, n), activity: () => activity(d, ui, n), savings: () => savings(d, ui), plan: () => plan(d, ui), daily: () => daily(d, ui), fixed: () => fixed(d) }[route]();
}
function banner() {
  if (store.status === 'offline') return `<div class="banner" role="status"><span>Can’t reach your saved data right now. Changes are kept here and will be sent when it’s back.</span><button data-act="retry">Try again</button></div>`;
  if (store.status === 'full') return `<div class="banner" role="status"><span>Storage is full, so new changes aren’t being saved.</span></div>`;
  if (store.status === 'blocked') return `<div class="banner" role="status"><span>This app can’t save anything here, so entries will be lost when you close it. Open the file in Chrome instead.</span></div>`;
  if (installing() && route === 'home') return `<div class="banner" role="status"><span>${IOS ? 'Install Leafday first: tap Share, then “Add to Home Screen”, and use it from the icon. Entries made here in Safari don’t move across.' : 'Install Leafday to use it like an app, even without a connection.'}</span>${prompt ? '<button data-act="install">Install</button>' : '<button data-act="later">Hide</button>'}</div>`;
  if (checking && route === 'home') return `<div class="banner" role="status"><span>Quick check: close this tab, then open the file again. If this note comes back, this phone isn’t keeping your data.</span><button data-act="checked">Hide</button></div>`;
  return '';
}
function render(enter, ms) {
  unmount?.(); unmount = null;
  const detail = route.startsWith('tx-') || ['savings', 'plan', 'daily', 'fixed'].includes(route);
  document.body.classList.toggle('detail', detail);
  view.className = (route.startsWith('tx-') ? 'tx' : route) + (enter ? ' enter' : '');
  view.innerHTML = banner() + html();
  $$('a', nav).forEach(a => { const on = a.hash.slice(1) === (route === 'plan' ? 'savings' : route === 'daily' || route === 'fixed' ? 'home' : route.startsWith('tx-') ? 'activity' : route); a.toggleAttribute('data-on', on); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  settle(view, ms);
  if (route === 'daily') unmount = mountDaily(view, enter);
  if (route === 'insights') unmount = mountInsights(view, store.data, ui);
}

// Matching pieces of the old and new screens are paired, so a row grows into its receipt
// and the savings tile grows into the savings page.
const pairKey = (a, b) => [a, b].find(r => r.startsWith('tx-')) || ([a, b].some(r => r === 'savings' || r === 'plan') ? 'goal' : [a, b].includes('daily') ? 'day' : [a, b].includes('fixed') ? 'fixed' : [a, b].includes('insights') ? 'spend' : '');
function tag(key) {
  if (!key) return;
  const used = new Set();
  $$('[data-vt]', view).forEach(el => {
    const v = el.dataset.vt, r = el.getBoundingClientRect();
    if (v.startsWith(key + '-') && !used.has(v) && r.width && r.bottom > 0 && r.top < innerHeight) { used.add(v); el.style.viewTransitionName = v.slice(key.length + 1) + '-' + key.split('-')[0]; }
  });
}
function go() {
  const next = here(), old = route;
  if (next === old) return;
  const top = returning ?? 0;
  if (returning === null && old) trail = [...trail, { route: old, y: scrollY }].slice(-50);
  returning = null;
  const swap = () => { route = next; if (next === 'daily' && old === 'home') ui.day = null; ui.done = false; if (next !== 'savings') ui.transfer = 0; render(true); scrollTo(0, top); };
  $('.menu')?.remove();
  if (!old || !document.startViewTransition || calm() || document.hidden) return swap();
  const key = pairKey(old, next); tag(key);
  const vt = document.startViewTransition(() => { swap(); tag(key); });
  vt.finished.catch(() => {}).then(() => $$('[data-vt]', view).forEach(el => el.style.viewTransitionName = ''));
}
addEventListener('hashchange', go);
addEventListener('leafday-reset', () => { ui.unit = 'day'; ui.filter = noFilter(); ui.goal = null; setMonth(monthOf(today())); location.hash = 'home'; render(); });

function back() {
  const prev = trail.pop();
  returning = prev?.y || 0;                // go() restores this scroll position
  location.hash = prev?.route || (route === 'plan' ? 'savings' : route.startsWith('tx-') ? 'activity' : 'home');
}

function flash(id) {
  const el = $(`.row[data-id="${CSS.escape(id)}"]`, view); if (!el) return;
  el.classList.add('lit'); const r = el.getBoundingClientRect();
  if (r.bottom > innerHeight - 110 || r.top < 0) el.scrollIntoView({ block: 'center', behavior: calm() ? 'auto' : 'smooth' });
  setTimeout(() => el.classList.remove('lit'), 2400);
}
const added = (id, tx, editing) => {
  toast(editing ? 'Changes saved' : `${tx.type === 'income' ? 'Income' : 'Expense'} added`, editing || route.startsWith('tx-') ? null : 'View', () => { location.hash = 'tx-' + id; });
  if (!editing && ['home', 'insights'].includes(route)) { ui.unit = 'day'; setMonth(monthOf(tx.date)); if (tx.type === 'expense') ui.end = tx.date > addDays(ui.end, -7) ? ui.end : tx.date; const i = 6 - Math.round((new Date(ui.end) - new Date(tx.date)) / 864e5); ui.sel = i >= 0 && i < 7 ? i : 6; render(); }
  if (!editing && route === 'activity') { ui.filter = noFilter(); ui.month = monthOf(tx.date); render(); }
  requestAnimationFrame(() => flash(id));
};

function removeTx(id) {
  const t = store.data.txs.find(x => x.id === id); if (!t) return;
  const leave = route === 'tx-' + id;
  if (leave) back();
  // The row leaves after the receipt has closed.
  setTimeout(() => store.removeTx(id), leave && !calm() ? 380 : 0);
  toast(`${t.title} deleted`, 'Undo', () => { const { sample, ...x } = t; store.saveTx(x); });
}

async function exportCsv(rows = store.data.txs) {
  const cell = v => { v = String(v ?? ''); if (/^[=+\-@\t]/.test(v) && Number.isNaN(Number(v))) v = "'" + v; return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v; };
  const csv = ['Date,Type,Category,Name,Amount,Payment method,Status,Note', ...rows.map(t => [t.date, t.type, look(t).name, t.title, t.type === 'income' ? t.amount : -t.amount, t.method, t.status, t.note].map(cell).join(','))].join('\r\n');
  saveFile(`leafday-${today()}.csv`, '\ufeff' + csv, 'text/csv', `${rows.length} transactions exported`);
}
async function saveFile(filename, data, type, done) {
  try {
    if (globalThis.claude?.use) {
      const dl = await claude.use('downloads');
      if (!dl) return toast('Downloads aren’t available in this view');
      await dl.save({ filename, data });
    } else if (IOS && navigator.canShare?.({ files: [new File([data], filename, { type })] })) {
      // A home screen app on iPhone has no downloads, so hand the file to the share sheet.
      await navigator.share({ files: [new File([data], filename, { type })] }); return;
    } else {
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type })); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    }
    toast(done);
  } catch { toast('Nothing was saved'); }
}

function transfer() {
  const d = store.data, g = currentGoal(d, ui), n = ui.transfer, err = $('#terr'), bal = balance(d);
  if (busy || !g) return;
  err.textContent = !(n > 0) ? 'Choose or type an amount first.' : n > bal ? `That’s more than your ${money(bal)} balance.` : '';
  if (err.textContent) return $('#amount').focus();
  busy = true;
  const before = goalSaved(d, g.id);
  $('.goalart').classList.add('snap');
  flyCoins($('#amount'), $('#goal-amt'));
  setTimeout(() => {
    ui.done = true; busy = false;
    store.saveTx({ type: 'saving', category: 'saving', goal: g.id, title: g.name, amount: n, date: today(), method: 'Net banking', status: 'paid', note: '' });
    if (route === 'savings') { render(false, 1100); if (before < g.target && before + n >= g.target) { confetti($('.goalart')); toast(`${g.name} is fully saved!`); } }
    setTimeout(() => { ui.done = false; ui.transfer = 0; if (route === 'savings' && !$('#amount:focus')) render(); }, 3200);
  }, calm() ? 0 : 480);
}

// The offline file can't know that a browser keeps its data until it has been opened twice.
// The installable build: hosted at an address, added to the home screen, then offline.
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const standalone = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
let prompt = null, later = false;
const installing = () => globalThis.LEAFDAY_PWA && !standalone() && !later && (IOS || prompt);
if (globalThis.LEAFDAY_PWA) {
  navigator.serviceWorker?.register('sw.js').catch(() => {});
  navigator.storage?.persist?.().catch(() => {});
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt = e; if (route === 'home') render(); });
  addEventListener('appinstalled', () => { prompt = null; if (route) render(); });
}
let checking = false;
function checkSaving() {
  if (!globalThis.LEAFDAY_OFFLINE || globalThis.LEAFDAY_PWA || store.status === 'blocked') return;
  const was = peek('leafday.opened'); if (was === 'kept') return;
  try { localStorage.setItem('leafday.opened', was ? 'kept' : 'once'); } catch {}
  if (was) setTimeout(() => toast('Saving works on this phone'), 600); else checking = true;
}

const act = {
  later: () => { later = true; render(); },
  install: async () => { const p = prompt; prompt = null; await p?.prompt(); render(); },
  checked: () => { checking = false; render(); },
  add: () => txSheet(null, added),
  'add-day': el => txSheet({ date: el.dataset.d }, added),
  day: el => { ui.day = el.dataset.d; render(false); },
  carry: el => { store.setMeta({ plan: { ...store.data.plan, carry: el.dataset.k } }); },
  'edit-plan': () => planSheet(() => { location.hash = 'fixed'; }),
  'add-fixed': () => fixedSheet(null),
  'edit-fixed': el => fixedSheet(store.data.fixed.find(f => f.id === el.dataset.id)),
  pay: el => {
    const f = store.data.fixed.find(x => x.id === el.dataset.id), t = paidTx(store.data, f, monthOf(today()));
    if (t) { store.removeTx(t.id); return toast(`${f.name} marked as not paid`, 'Undo', () => { const { sample, ...x } = t; store.saveTx(x); }); }
    const id = store.saveTx({ type: 'expense', category: (KINDS[f.kind] || KINDS.other).category, title: f.name, amount: f.amount, date: today(), method: 'Net banking', status: 'paid', note: '', fixed: f.id });
    toast(`${f.name} paid`, 'Undo', () => store.removeTx(id));
  },
  back, retry: () => store.retry(),
  eye: () => { ui.hidden = !ui.hidden; try { localStorage.setItem('leafday.hide', ui.hidden ? '1' : '0'); } catch {} render(); },
  alerts: () => alertsSheet(() => render()), profile: () => profileSheet({ exportCsv: () => exportCsv(), saveFile }),
  'pick-month': el => {
    const list = months(store.data).map(m => ({ label: fmt.month(m + '-01'), on: !ui.filter.all && m === ui.month, run: () => { ui.filter.all = false; setMonth(m); render(); } }));
    menu(el, route === 'activity' ? [{ label: 'All time', on: ui.filter.all, run: () => { ui.filter.all = true; render(); } }, ...list] : list);
  },
  month: el => { setMonth(el.dataset.m); render(); },
  flow: el => { ui.filter = { ...noFilter(), type: el.dataset.t }; location.hash = 'activity'; },
  bar: el => { ui.sel = +el.dataset.i; selectBar(view, store.data, ui); },
  unit: el => menu(el, [['day', 'By day'], ['week', 'By week'], ['month', 'By month']].map(([k, label]) => ({ label, on: ui.unit === k, run: () => { ui.unit = k; ui.sel = k === 'day' ? 6 : 5; render(); } }))),
  shift: el => {
    const n = +el.dataset.step, now = today();
    let e = ui.unit === 'day' ? addDays(ui.end, n * 7) : ui.unit === 'week' ? addDays(ui.end, n * 42) : monthEnd(addMonths(monthOf(ui.end), n * 6));
    ui.end = e > now ? now : e; ui.month = monthOf(ui.end); render();
  },
  budget: () => budgetSheet(),
  cat: el => { ui.filter = { ...noFilter(), type: 'expense', cat: el.dataset.c }; location.hash = 'activity'; },
  'see-range': el => { ui.filter = { ...noFilter(), type: 'expense', range: [el.dataset.from, el.dataset.to] }; location.hash = 'activity'; },
  'clear-range': () => { ui.filter.range = null; render(); },
  type: el => { ui.filter.type = el.dataset.t; if (el.dataset.t !== 'expense') ui.filter.cat = null; render(); },
  'filter-cat': el => { const x = $('.cats', view).scrollLeft; ui.filter.cat = ui.filter.cat === el.dataset.c ? null : el.dataset.c; render(); $('.cats', view).scrollLeft = x; },
  'clear-filters': () => { ui.filter = noFilter(); render(); },
  sort: el => menu(el, SORTS.map(([k, label]) => ({ label, on: ui.filter.sort === k, run: () => { ui.filter.sort = k; render(); } }))),
  export: () => exportCsv(filtered(store.data, ui)),
  goal: el => { ui.goal = el.dataset.id; ui.transfer = 0; render(); },
  plan: () => { location.hash = 'plan'; },
  'new-goal': () => goalSheet(null, g => { ui.goal = g.id; render(); toast('Goal created'); }),
  quick: el => {
    ui.transfer = +el.dataset.q; $('#amount').value = new Intl.NumberFormat('en-IN').format(ui.transfer); $('#terr').textContent = '';
    $$('[data-q]', view).forEach(b => b.setAttribute('aria-pressed', b === el));
    if (ui.done) { ui.done = false; $('[data-act=transfer]').textContent = 'Confirm transfer'; }
  },
  transfer,
  status: () => { const { sample, ...t } = store.data.txs.find(x => x.id === route.slice(3)); store.saveTx({ ...t, status: t.status === 'pending' ? 'paid' : 'pending' }); },
  edit: () => txSheet(store.data.txs.find(x => x.id === route.slice(3)), added),
  delete: () => removeTx(route.slice(3)),
  more: el => {
    if (route.startsWith('tx-')) {
      const t = store.data.txs.find(x => x.id === route.slice(3)); if (!t) return back();
      return menu(el, [...(t.type === 'saving' ? [] : [{ label: 'Edit', icon: 'pencil', run: act.edit }, { label: 'Add again today', icon: 'copy', run: () => { const { id, sample, at, fixed: _, ...x } = t; txSheet({ ...x, date: today() }, added); } }]), { label: 'Delete', icon: 'trash', danger: true, run: act.delete }]);
    }
    const cats = { label: 'Your categories', icon: 'receipt', run: categorySheet };
    if (route === 'daily') return menu(el, [{ label: 'Salary and savings', icon: 'pencil', run: act['edit-plan'] }, { label: 'Fixed costs', icon: 'clock', run: () => { location.hash = 'fixed'; } }, cats]);
    if (route === 'fixed') return menu(el, [{ label: 'Add a fixed cost', icon: 'plus', run: act['add-fixed'] }, { label: 'Salary and savings', icon: 'pencil', run: act['edit-plan'] }]);
    const g = currentGoal(store.data, ui), saved = g ? goalSaved(store.data, g.id) : 0;
    menu(el, [{ label: 'New goal', icon: 'plus', run: act['new-goal'] }, ...(g ? [
      { label: 'Edit goal', icon: 'pencil', run: () => goalSheet(g, () => toast('Goal saved')) },
      ...(saved > 0 ? [{ label: 'Withdraw', icon: 'back', run: () => withdrawSheet(g) }] : []),
      { label: 'Transfer history', icon: 'receipt', run: () => { ui.filter = { ...noFilter(), type: 'saving', all: true }; location.hash = 'activity'; } },
      { label: 'Delete goal', icon: 'trash', danger: true, run: () => confirmSheet(`Delete ${g.name}?`, saved > 0 ? `The ${money(saved)} you saved goes back to your available balance.` : 'Nothing has been saved in it yet.', 'Delete goal', () => { ui.goal = null; store.removeGoal(g.id); toast('Goal deleted'); }) }] : [])]);
  },
};
document.addEventListener('click', e => { const el = e.target.closest('[data-act]'); if (el && act[el.dataset.act]) { e.preventDefault(); act[el.dataset.act](el); } });
nav.addEventListener('click', e => { const a = e.target.closest('a'); if (a && a.hash.slice(1) === 'activity' && route !== 'activity') ui.filter = noFilter(); });

view.addEventListener('input', e => {
  if (e.target.id === 'q') { ui.filter.q = e.target.value; $('#list').innerHTML = activityList(store.data, ui); }
  if (e.target.id === 'amount') { const n = toNumber(e.target.value || 0); ui.transfer = n > 0 ? round2(n) : 0; $('#terr').textContent = Number.isNaN(n) ? 'Use numbers only.' : ''; $$('[data-q]', view).forEach(b => b.setAttribute('aria-pressed', +b.dataset.q === ui.transfer)); }
});
view.addEventListener('focusout', () => { if (stale) { stale = false; setTimeout(() => render()); } });

store.subscribe(() => {
  if (!route || store.mode === 'loading') return;
  if (view.contains(document.activeElement) && document.activeElement.matches('input')) { stale = true; if (route === 'activity') $('#list').innerHTML = activityList(store.data, ui); return; }
  render(false, ui.done ? 1100 : 700);
});

// A page left open overnight moves on to the new day.
let day = today();
setInterval(() => { if (today() !== day) { const follow = ui.end === day; day = today(); if (follow) setMonth(monthOf(day)); if (route) render(); } }, 60000);

window.claude?.hot?.snapshot(() => ({ draft, ui: { ...ui, done: false } }));
async function start(kept) {
  if (kept?.ui) Object.assign(ui, kept.ui);
  await new Promise(r => { const off = store.subscribe(() => { if (store.mode !== 'loading') { off(); r(); } }); store.init().catch(() => {}); });
  checkSaving(); go();
  if (kept?.draft) txSheet(kept.draft, added);
}
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data);
