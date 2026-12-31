// Charts as SVG or HTML strings, plus the pointer handling for the running-total chart.
import { money, compact, esc, fmt } from './format.js';
import { CATEGORIES } from './config.js';

export function sparkline(values, label) {
  const W = 120, H = 40, max = Math.max(...values, 1), pts = values.map((v, i) => [4 + i * (W - 10) / (values.length - 1), 6 + (1 - v / max) * (H - 14)]);
  const line = pts.map(p => p.map(n => +n.toFixed(1)).join(' ')).join('L'), [x, y] = pts[pts.length - 1];
  return `<svg class="spark" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}"><path d="M${line}L${x} ${H}L4 ${H}Z" fill="#a3cbfb" opacity=".65"/><path class="draw" pathLength="1" d="M${line}" fill="none" stroke="#1b4f91" stroke-width="1.700" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="3" fill="#133854"/></svg>`;
}

// Tall rounded bars; a bar with several categories is split, as on a till roll.
export function rhythmBars(bars, sel) {
  const max = Math.max(...bars.map(b => b.total), 1);
  return `<div class="bars" style="--n:${bars.length};--i:${sel}"><i class="pill"></i>${bars.map((b, i) => `
    <button class="bar" data-act="bar" data-i="${i}" aria-pressed="${i === sel}" aria-label="${esc(b.title)}: ${money(b.total)}">
      <span class="track"><span class="fill${b.total ? '' : ' zero'}" style="--h:${b.total ? Math.max(5, b.total / max * 100) : 3}%;--d:${i * 45}ms">${b.cats.slice(0, 5).map(c => `<i style="flex:${c.total};background:${(CATEGORIES[c.id] || CATEGORIES.other).bar}"></i>`).join('')}</span></span>
      <small>${b.top}</small><b>${b.label}</b></button>`).join('')}</div>`;
}

export function monthBars(rows) {
  const max = Math.max(...rows.flatMap(r => [r.income, r.expense]), 1);
  return `<div class="mbars">${rows.map((r, i) => `<button data-act="month" data-m="${r.m}" class="${r.on ? 'on' : ''}" aria-label="${fmt.month(r.m)}: income ${money(r.income)}, expenses ${money(r.expense)}">
    <span class="pair"><i class="inc" style="--h:${r.income / max * 100}%;--d:${i * 50}ms"></i><i class="exp" style="--h:${r.expense / max * 100}%;--d:${i * 50 + 40}ms"></i></span><small>${fmt.mon(r.m)}</small></button>`).join('')}</div>`;
}

export function runningChart(el, { now, prev, budget, month, prevMonth }) {
  const box = el.querySelector('.plot'), tip = el.querySelector('.tip');
  const draw = () => {
    const W = box.clientWidth, H = 190, L = 44, R = 10, T = 12, B = 24, n = 31;
    if (!W) return;
    const top = Math.max(...now, ...prev, budget || 0, 1000), step = [500, 1e3, 2e3, 5e3, 1e4, 2e4, 5e4, 1e5, 2e5, 5e5, 1e6].find(s => top / s <= 4) || top / 4, max = Math.ceil(top / step) * step;
    const x = i => L + i * (W - L - R) / (n - 1), y = v => T + (1 - v / max) * (H - T - B), path = a => a.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join('');
    const grid = []; for (let v = 0; v <= max + 1; v += step) grid.push(`<path d="M${L} ${y(v)}H${W - R}" stroke="#e9ecea"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${compact(v)}</text>`);
    const e = now.length - 1;
    box.innerHTML = `<svg width="${W}" height="${H}" role="img" aria-label="Running total: ${money(now[e] || 0)} by day ${e + 1}, ${money(prev[Math.min(e, prev.length - 1)] || 0)} at the same point last month">${grid.join('')}
      ${budget ? `<path d="M${L} ${y(budget)}H${W - R}" stroke="#35735a" stroke-width="1.500" stroke-dasharray="4 5"/>` : ''}
      ${[1, 8, 15, 22, 29].map(d => `<text x="${x(d - 1)}" y="${H - 5}" text-anchor="middle">${d}</text>`).join('')}
      <path d="${path(prev)}" fill="none" stroke="#b9c3c0" stroke-width="2.500" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="${path(now)}L${x(e)} ${y(0)}L${x(0)} ${y(0)}Z" fill="#c1defe" opacity=".5"/><path d="${path(now)}" fill="none" stroke="#1054b3" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
      <circle cx="${x(e)}" cy="${y(now[e] || 0)}" r="5" fill="#1054b3" stroke="#fff" stroke-width="2"/>
      <g class="cursor" hidden><path d="M0 ${T}V${H - B}" stroke="#0c1c1c" stroke-opacity=".35"/></g></svg>`;
    box.onpointermove = ev => {
      const r = box.getBoundingClientRect(), i = Math.max(0, Math.min(n - 1, Math.round((ev.clientX - r.left - L) / (W - L - R) * (n - 1))));
      const cur = box.querySelector('.cursor'); cur.removeAttribute('hidden'); cur.setAttribute('transform', `translate(${x(i)} 0)`);
      tip.innerHTML = `<b>Day ${i + 1}</b>${i <= e ? `<span>${fmt.mon(month)} ${money(now[i])}</span>` : ''}${i < prev.length ? `<span>${fmt.mon(prevMonth)} ${money(prev[i])}</span>` : ''}`;
      tip.hidden = false; tip.style.left = Math.max(60, Math.min(W - 60, x(i))) + 'px';
    };
    box.onpointerleave = () => { tip.hidden = true; box.querySelector('.cursor')?.setAttribute('hidden', ''); };
  };
  const ro = new ResizeObserver(draw); ro.observe(box);
  return () => ro.disconnect();
}
