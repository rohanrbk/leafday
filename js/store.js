// One store, two back ends. Signed in on claude.ai: a private per-person document collection that
// follows the person across devices. Anywhere else: this browser's localStorage.
// Every change goes through a queue that is itself saved, so a dropped connection loses nothing.
import { sampleTx, sampleOpening, sampleGoals, samplePlan, sampleFixed } from './sample.js';
import { firstSampleTx } from './sample-first.js';
import { today, round2 } from './format.js';
import { DEFAULT_BUDGET, CATEGORIES, setCustom } from './config.js';

const META = 'meta', KEY = 'leafday.v1';
const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };

let docs = {};            // id -> document as last read from the back end
let queue = [];           // [{ id, data }] in order; data null means delete
let remote = null;        // db collection, once there is one
let scope = '';           // keeps one person's cache apart from another's
let mode = 'loading';     // loading | local | cloud
let status = 'ok';        // ok | saving | offline | full
let cache = null;         // derived rows, dropped on every change
let wait = 1500, timer = 0, flushing = false;
const listeners = new Set();

const cacheKey = () => KEY + scope + '.docs', queueKey = () => KEY + scope + '.queue';
const view = () => { const o = { ...docs }; for (const q of queue) q.data ? o[q.id] = q.data : delete o[q.id]; return o; };

function changed() { cache = null; listeners.forEach(fn => fn()); }
function setStatus(s) { if (s !== status) { status = s; changed(); } }

function put(id, data) {
  queue = queue.filter(q => q.id !== id || q.busy);
  queue.push({ id, data });
}
function commit() {
  if (mode === 'local') {
    docs = view(); queue = [];
    status = write(cacheKey(), docs) ? 'ok' : status === 'blocked' ? 'blocked' : 'full';
  } else {
    write(queueKey(), queue.map(({ id, data }) => ({ id, data })));
    status = 'saving';
    flush();
  }
  changed();
}

async function flush() {
  if (flushing || !remote) return;
  flushing = true; clearTimeout(timer);
  while (queue.length) {
    const q = queue[0]; q.busy = true;
    try {
      const ref = remote.doc(q.id);
      q.data ? await ref.set(q.data) : await ref.delete();
      if (q.data) docs[q.id] = q.data; else delete docs[q.id];
      queue.shift(); wait = 1500;
      write(queueKey(), queue.map(({ id, data }) => ({ id, data })));
    } catch (e) {
      q.busy = false; flushing = false;
      setStatus(e?.code === 'quota_exceeded' ? 'full' : 'offline');
      timer = setTimeout(flush, wait); wait = Math.min(wait * 2, 60000);
      return;
    }
  }
  flushing = false; write(cacheKey(), docs); setStatus('ok');
}

function startLocal() {
  docs = read(cacheKey()) || {}; queue = read(queueKey()) || [];
  mode = 'local';
  if (!write(KEY + '.test', 1)) status = 'blocked';
  if (queue.length) commit(); else changed();
  addEventListener('storage', e => { if (e.key === cacheKey()) { docs = read(cacheKey()) || {}; changed(); } });
}

function startCloud(db, uid) {
  scope = '.' + uid;
  const saved = read(cacheKey());
  queue = read(queueKey()) || [];
  const col = db.collection('data/users/' + uid);
  if (saved) { docs = saved; mode = 'cloud'; changed(); }
  // Nothing here is worth blocking on for long: after 10 s show what we have and say so.
  const slow = setTimeout(() => { mode = 'cloud'; setStatus('offline'); changed(); }, 10000);
  col.onSnapshot(snap => {
    if (snap.metadata.fromCache && !snap.size) return;
    const next = {}; snap.docs.forEach(d => { next[d.id] = d.data(); });
    docs = next; mode = 'cloud';
    if (!snap.metadata.fromCache) {
      clearTimeout(slow); remote = col; write(cacheKey(), docs);
      status = queue.length ? 'saving' : 'ok';
      flush();
    }
    changed();
  }, () => { clearTimeout(slow); mode = 'cloud'; status = 'offline'; changed(); });
}

function model() {
  if (cache) return cache;
  const all = view(), meta = all[META] || {}, sample = meta.sample !== false;
  const anchor = meta.anchor || today();
  let base = sample ? sampleTx(anchor) : [];
  // Anyone who edited rows only the first release had, or set a budget there, keeps that release's sample.
  const ids = new Set(base.map(t => t.id)), first = sample && ((meta.budget !== undefined && meta.plan === undefined) || Object.keys(all).some(id => id.startsWith('s-') && !ids.has(id)));
  if (first) base = firstSampleTx(anchor);
  const demo = sample && !first, rows = new Map(base.map(t => [t.id, t]));
  for (const [id, d] of Object.entries(all)) {
    if (id === META) continue;
    if (d.deleted) rows.delete(id); else rows.set(id, { ...d, id });
  }
  const txs = [...rows.values()].sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : b.at - a.at);
  const plan = meta.plan === undefined ? (demo ? samplePlan(anchor) : null) : meta.plan, custom = meta.custom || [];
  setCustom(custom);
  return cache = {
    txs, sample, anchor, plan, custom,
    fixed: meta.fixed || (demo ? sampleFixed(anchor) : []),
    // With a salary plan there is one budget: everything except the money kept aside.
    budget: plan ? Math.max(0, plan.salary - (plan.keep || 0)) : meta.budget === undefined ? (sample ? DEFAULT_BUDGET : 0) : meta.budget,
    goals: meta.goals || (sample ? sampleGoals(anchor) : []),
    opening: meta.opening ?? (sample ? sampleOpening(base) : 0),
    name: meta.name || '',
  };
}

// The first edit pins the sample rows to the day they were first shown.
function meta(patch = {}) {
  const now = view()[META] || {}, next = { ...now, ...patch };
  if (next.sample !== false && !next.anchor) next.anchor = today();
  if (JSON.stringify(now) !== JSON.stringify(next)) put(META, next);
}

// Checks a backup before it replaces anything, keeping only the fields the app knows.
function clean(raw) {
  if (raw?.app !== 'leafday' || !raw.docs || typeof raw.docs !== 'object') return null;
  const day = s => /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(s), str = (s, n) => String(s ?? '').slice(0, n), key = s => /^[\w-]{1,80}$/.test(s), num = Number.isFinite;
  const out = {};
  for (const [id, d] of Object.entries(raw.docs)) {
    if (!key(id) || !d || typeof d !== 'object') return null;
    if (id === META) {
      const m = out[META] = {};
      if (typeof d.sample === 'boolean') m.sample = d.sample;
      if (day(d.anchor)) m.anchor = d.anchor;
      if (num(d.budget) && d.budget >= 0) m.budget = d.budget;
      if (num(d.opening)) m.opening = d.opening;
      if (d.plan === null) m.plan = null;
      else if (num(d.plan?.salary) && d.plan.salary > 0) m.plan = { salary: d.plan.salary, keep: num(d.plan.keep) && d.plan.keep > 0 ? d.plan.keep : 0, carry: d.plan.carry === 'today' ? 'today' : 'spread', start: day(d.plan.start) ? d.plan.start : '' };
      if (Array.isArray(d.fixed)) m.fixed = d.fixed.filter(f => key(f?.id) && num(f.amount) && f.amount > 0).map(f => ({ id: f.id, name: str(f.name, 40), kind: str(f.kind, 20), amount: f.amount, day: Number.isInteger(f.day) && f.day >= 1 && f.day <= 31 ? f.day : null }));
      if (Array.isArray(d.custom)) m.custom = d.custom.filter(c => /^c-[\w-]{1,30}$/.test(c?.id) && c.name).map(c => ({ id: c.id, name: str(c.name, 24), ...(c.gone ? { gone: true } : {}) }));
      if (d.name) m.name = str(d.name, 40);
      if (Array.isArray(d.goals)) m.goals = d.goals.filter(g => key(g?.id) && num(g.target) && g.target > 0 && day(g.start)).map(g => ({ id: g.id, name: str(g.name, 30), target: g.target, art: str(g.art, 20), start: g.start, due: day(g.due) ? g.due : '' }));
    } else if (d.deleted === true) out[id] = { deleted: true };
    else {
      if (!['expense', 'income', 'saving'].includes(d.type) || !num(d.amount) || !day(d.date)) return null;
      out[id] = { type: d.type, category: str(d.category, 20), title: str(d.title, 60), amount: d.amount, date: d.date, method: str(d.method, 30), status: d.status === 'pending' ? 'pending' : 'paid', note: str(d.note, 140), at: num(d.at) ? d.at : 0, ...(d.goal && key(d.goal) ? { goal: d.goal } : {}), ...(d.fixed && key(d.fixed) ? { fixed: d.fixed } : {}) };
    }
  }
  return out;
}

export const store = {
  backup() { const all = view(); return JSON.stringify({ app: 'leafday', version: 1, docs: { ...all, [META]: { anchor: today(), ...all[META] } } }); },
  restore(text) {
    let next; try { next = clean(JSON.parse(text)); } catch { return false; }
    if (!next) return false;
    if (!next[META]) next[META] = { anchor: today() };
    Object.keys(view()).forEach(id => { if (!next[id]) put(id, null); });
    Object.entries(next).forEach(([id, d]) => put(id, d));
    commit(); return true;
  },
  get data() { return model(); },
  get mode() { return mode; },
  get status() { return status; },
  subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  retry() { wait = 1500; flush(); },

  async init() {
    const use = globalThis.claude?.use;
    if (!use) return startLocal();
    const [db, user] = await Promise.all([use('db'), use('user')]).catch(() => []);
    const uid = await user?.id?.();
    db && uid ? startCloud(db, uid) : startLocal();
  },

  saveTx(tx) {
    const id = tx.id || 't-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const { id: _, sample, ...body } = tx;
    meta(); put(id, { at: Date.now(), ...body, amount: round2(tx.amount) }); commit();
    return id;
  },
  removeTx(id) {
    meta();
    put(id, id.startsWith('s-') ? { deleted: true } : null); commit();
  },
  setMeta(patch) { meta(patch); commit(); },
  // Returns the category's id, or '' when the name is taken.
  addCategory(name) {
    const { custom } = model(), low = name.toLowerCase(), old = custom.find(c => c.gone && c.name.toLowerCase() === low);
    if (Object.values(CATEGORIES).some(c => !c.gone && c.name.toLowerCase() === low)) return '';
    const id = old?.id || 'c-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    this.setMeta({ custom: old ? custom.map(c => c === old ? { id, name } : c) : [...custom, { id, name }] });
    return id;
  },
  dropCategory(id) { this.setMeta({ custom: model().custom.map(c => c.id === id ? { ...c, gone: true } : c) }); },
  removeGoal(id) {
    const { goals, txs } = model();
    meta({ goals: goals.filter(g => g.id !== id) });
    txs.filter(t => t.goal === id).forEach(t => put(t.id, t.id.startsWith('s-') ? { deleted: true } : null));
    commit();
  },
  reset(sample) {
    const { name } = model();
    put(META, sample ? { sample: true, anchor: today(), name } : { sample: false, budget: 0, goals: [], opening: 0, plan: null, fixed: [], custom: [], name });
    Object.keys(view()).forEach(id => { if (id !== META) put(id, null); });
    commit();
  },
};
