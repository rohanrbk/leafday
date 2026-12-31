// Dates are local 'YYYY-MM-DD' strings throughout, so they compare and sort as text.
const whole = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }), paise = new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const inr = { format: n => (Math.abs(n - Math.round(n)) < .005 ? whole : paise).format(n) };
export const money = n => (n < 0 ? '−₹' : '₹') + inr.format(Math.abs(n));
export const signed = tx => (tx.type === 'income' ? '+' : tx.amount < 0 ? '+' : '−') + '₹' + inr.format(Math.abs(tx.amount));
export const compact = n => n >= 1e5 ? '₹' + +(n / 1e5).toFixed(1) + 'L' : n >= 1e3 ? '₹' + +(n / 1e3).toFixed(1) + 'k' : '₹' + Math.round(n);
export const pct = (a, b) => b > 0 ? Math.round(a / b * 100) : 0;
export const round2 = n => Math.round(n * 100) / 100;
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

const p2 = n => String(n).padStart(2, '0');
export const iso = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
export const today = () => iso(new Date());
export const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d || 1); };
export const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
export const monthOf = s => s.slice(0, 7);
export const addMonths = (m, n) => { const d = parse(m); d.setMonth(d.getMonth() + n); return monthOf(iso(d)); };
export const monthEnd = m => addDays(addMonths(m, 1) + '-01', -1);
export const dayGap = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);

const f = o => { const x = new Intl.DateTimeFormat('en-GB', o); return s => x.format(parse(s)); };
export const fmt = {
  month: f({ month: 'long', year: 'numeric' }),
  mon: f({ month: 'short' }),
  day: f({ day: 'numeric', month: 'short' }),
  full: f({ day: 'numeric', month: 'short', year: 'numeric' }),
  long: f({ weekday: 'long', day: 'numeric', month: 'short' }),
  weekday: f({ weekday: 'long' }),
};
export const relDay = s => s === today() ? 'Today' : s === addDays(today(), -1) ? 'Yesterday' : fmt.day(s);
