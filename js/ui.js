// Shared view pieces and the small behaviours every screen uses.
import { art, icon, logo, tile } from './art.js';
import { esc, money, signed, relDay, fmt } from './format.js';
import { look } from './config.js';

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// Numbers and progress bars glide from whatever they last showed to their new value.
export const num = (key, v) => `<span data-n="${key}" data-v="${v}">${money(v)}</span>`;
export const progress = (key, p, cls = '') => `<span class="progress ${cls}"><i data-w="${key}" data-p="${Math.max(0, Math.min(100, p))}"></i></span>`;
const seen = new Map();
export function settle(root, ms = 700) {
  $$('[data-n]', root).forEach(el => {
    const to = +el.dataset.v, k = el.dataset.n, from = seen.has(k) ? seen.get(k) : to * .85;
    seen.set(k, to);
    if (from === to || calm()) return void (el.textContent = money(to));
    const t0 = performance.now(), whole = Number.isInteger(to), id = el.run = {};
    const step = t => {
      if (el.run !== id || !el.isConnected) return;
      const p = Math.min(1, Math.max(0, (t - t0) / ms)), v = from + (to - from) * (1 - (1 - p) ** 3);
      el.textContent = money(p === 1 ? to : whole ? Math.round(v) : v);
      if (p < 1) requestAnimationFrame(step);
    };
    el.textContent = money(whole ? Math.round(from) : from); requestAnimationFrame(step);
  });
  $$('[data-w]', root).forEach(el => {
    const k = 'w-' + el.dataset.w, to = +el.dataset.p;
    el.style.width = (seen.get(k) ?? 0) + '%'; seen.set(k, to);
    el.style.transitionDuration = ms + 'ms'; el.offsetWidth; el.style.width = to + '%';
  });
}

export const header = unread => `<header class="top"><a class="brand" href="#home">${logo}<span>leafday</span></a>
  <button class="round" data-act="alerts" aria-label="Notifications${unread ? `, ${unread} new` : ''}">${icon('bell')}${unread ? '<i class="dot"></i>' : ''}</button>
  <button class="avatar" data-act="profile" aria-label="Your account and settings">${art('person')}</button></header>`;

export const subHeader = title => `<header class="sub"><button class="round" data-act="back" aria-label="Back">${icon('left')}</button><h1>${title}</h1>
  <button class="round" data-act="more" aria-label="More options" aria-haspopup="menu">${icon('dots')}</button></header>`;

export const monthButton = (m, cls = '') => `<button class="month ${cls}" data-act="pick-month" aria-haspopup="menu">${fmt.month(m + '-01')}${icon('down')}</button>`;

export function row(tx, { showDate = true } = {}) {
  const l = look(tx), k = `tx-${tx.id}`, name = tx.type === 'income' ? 'Income' : l.name;
  return `<a class="row" href="#${k}" data-id="${esc(tx.id)}" style="--tint:${l.tint}"><span data-vt="${k}-art">${tile(l)}</span>
    <span class="who"><b data-vt="${k}-title">${esc(tx.title)}</b><small>${esc(name)} · ${showDate ? relDay(tx.date) : esc(tx.method)}${tx.status === 'pending' ? ' · <em>Pending</em>' : ''}</small></span>
    <strong class="${tx.type === 'income' ? 'plus' : ''}" data-vt="${k}-amt">${signed(tx)}</strong></a>`;
}
export const empty = (pic, title, text, action = '') => `<div class="empty">${art(pic)}<h3>${title}</h3><p>${text}</p>${action}</div>`;

const toastBox = () => $('#toasts');
export function toast(text, action, fn) {
  const t = document.createElement('div'); t.className = 'toast';
  t.innerHTML = `<span>${esc(text)}</span>${action ? `<button>${esc(action)}</button>` : ''}`;
  if (action) $('button', t).onclick = () => { fn(); t.remove(); };
  toastBox().replaceChildren(t);
  setTimeout(() => t.remove(), action ? 6500 : 3200);
}

export function menu(trigger, items) {
  $('.menu')?.remove();
  const m = document.createElement('div'); m.className = 'menu'; m.setAttribute('role', 'menu');
  m.innerHTML = items.map((it, i) => `<button role="menuitem" data-k="${i}" class="${it.danger ? 'danger' : ''} ${it.on ? 'on' : ''}">${it.icon ? icon(it.icon) : ''}<span>${esc(it.label)}</span>${it.on ? icon('check') : ''}</button>`).join('');
  $('#layer').append(m);
  const r = trigger.getBoundingClientRect(), w = m.offsetWidth, h = m.offsetHeight;
  m.style.left = Math.max(12, Math.min(innerWidth - w - 12, r.right - w > 12 ? r.right - w : r.left)) + 'px';
  m.style.top = (r.bottom + 8 + h > innerHeight - 8 ? Math.max(8, r.top - h - 8) : r.bottom + 8) + 'px';
  const close = focus => { m.remove(); removeEventListener('pointerdown', out, true); removeEventListener('scroll', gone, true); if (focus) trigger.focus?.(); };
  const out = e => m.contains(e.target) || close(), gone = e => m.contains(e.target) || close();
  m.onclick = e => { const b = e.target.closest('button'); if (b) { close(true); items[b.dataset.k].run(); } };
  m.onkeydown = e => {
    const all = $$('button', m), i = all.indexOf(document.activeElement);
    if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); close(true); }
    if (e.key === 'ArrowDown') { e.preventDefault(); all[(i + 1) % all.length].focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); all[(i - 1 + all.length) % all.length].focus(); }
  };
  ($('.on', m) || $('button', m)).focus({ preventScroll: true });
  setTimeout(() => { addEventListener('pointerdown', out, true); addEventListener('scroll', gone, true); });
}

// Bottom sheet on phones, centred dialog on wider screens.
export function sheet(title, body, ready, onclose) {
  $('dialog')?.remove();
  const d = document.createElement('dialog'); d.className = 'sheet'; d.setAttribute('aria-label', title);
  d.innerHTML = `<div class="grab"></div><div class="shead"><h2>${esc(title)}</h2><button class="round" data-close aria-label="Close">${icon('close')}</button></div><div class="sbody">${body}</div>`;
  const close = () => {
    if (d.classList.contains('bye')) return;
    d.classList.add('bye'); onclose?.(); setTimeout(() => { d.close(); d.remove(); }, calm() ? 0 : 200);
  };
  d.addEventListener('cancel', e => { e.preventDefault(); close(); });
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) close(); });
  $('#layer').append(d); d.showModal(); ready?.(d, close);
  return close;
}

export function confirmSheet(title, text, yes, run) {
  sheet(title, `<p class="say">${esc(text)}</p><div class="two"><button class="btn soft" data-close>Cancel</button><button class="btn danger" data-yes>${esc(yes)}</button></div>`,
    (d, close) => { $('[data-yes]', d).onclick = () => { close(); run(); }; });
}

// Coins that arc from one element to another.
export function flyCoins(from, to, n = 6) {
  if (calm() || !from || !to) return;
  const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
  for (let i = 0; i < n; i++) {
    const c = document.createElement('span'); c.className = 'fly'; c.innerHTML = art('coin'); $('#layer').append(c);
    const x0 = a.left + a.width / 2 - 18, y0 = a.top + a.height / 2 - 18, x1 = b.left + Math.min(b.width, 120) - 18, y1 = b.top + b.height / 2 - 18, side = 70 + i * 9;
    c.animate([
      { transform: `translate(${x0}px,${y0}px) scale(.4)`, opacity: 0 },
      { transform: `translate(${x0 + side}px,${y0 + (y1 - y0) * .35}px) scale(1.150)`, opacity: 1, offset: .4 },
      { transform: `translate(${x1 + side * .6}px,${y0 + (y1 - y0) * .8}px) scale(.95)`, opacity: 1, offset: .75 },
      { transform: `translate(${x1}px,${y1}px) scale(.35)`, opacity: 0 },
    ], { duration: 850, delay: i * 95, easing: 'cubic-bezier(.45,.05,.4,1)', fill: 'both' }).onfinish = () => c.remove();
  }
}
export function confetti(el) {
  if (calm() || !el) return;
  const r = el.getBoundingClientRect(), cols = ['#ffbf2e', '#35735a', '#ff7c26', '#68a6f7', '#bbda99'];
  for (let i = 0; i < 18; i++) {
    const c = document.createElement('i'); c.className = 'bit'; c.style.background = cols[i % 5]; $('#layer').append(c);
    const x = r.left + r.width / 2, y = r.top + r.height / 2, a = i / 18 * 6.283, d = 34 + (i * 37 % 46);
    c.animate([{ transform: `translate(${x}px,${y}px) scale(1)`, opacity: 1 }, { transform: `translate(${x + Math.cos(a) * d}px,${y + Math.sin(a) * d + 26}px) rotate(${i * 50}deg) scale(.5)`, opacity: 0 }], { duration: 800, easing: 'cubic-bezier(.1,.7,.4,1)' }).onfinish = () => c.remove();
  }
}
