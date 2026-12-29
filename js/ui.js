/* Small helpers for drawing the page. */
import { dateOf } from './rating.js';

export const $ = (q, el = document) => el.querySelector(q);
export const $$ = (q, el = document) => [...el.querySelectorAll(q)];
export const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

export const tex = (s, big = false) => { try { return window.katex.renderToString(s, { displayMode: big, throwOnError: false, strict: false }); } catch { return `<code>${esc(s)}</code>`; } };
/* Text with formulas between dollar signs. A blank line starts a new paragraph. */
export const say = s => {
  const p = s.split('$'); let out = '';
  for (let i = 0; i < p.length; i++) {
    if (i % 2 === 0) { out += esc(p[i].replace(/\{,\}/g, ',')); continue; }
    /* a full stop must not slip to the next line without its formula */
    const stop = /^[.,;:?!)]+/.exec(p[i + 1] || '');
    if (stop && p[i].length < 40) { out += `<span class="nb">${tex(p[i])}${stop[0]}</span>`; p[i + 1] = p[i + 1].slice(stop[0].length); } else out += tex(p[i]);
  }
  return out;
};
export const paras = s => s.split(/\n\s*\n/).map(p => `<p>${say(p.trim())}</p>`).join('');

const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
export const icons = { yes: icon('M5 13l5 5L19.500 6.500'), no: icon('M6 6l12 12M18 6L6 18'), good: icon('M4 17l6-6 4 4 6.500-8M15 7h5.500v5.500'), work: icon('M4 20l1-4.500L16 4.500l3.500 3.500L8.500 19 4 20Z'), habit: icon('M12 7v5.500l3.500 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z') };

export const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
export const minutes = ms => { const s = Math.round(ms / 1000); return s < 90 ? plural(s, 'second') : s < 7200 ? plural(Math.round(s / 60), 'minute') : plural(Math.round(s / 3600), 'hour'); };
const fmt = o => new Intl.DateTimeFormat('en-GB', { ...o, timeZone: 'UTC' });
const full = fmt({ weekday: 'long', day: 'numeric', month: 'long' }), short = fmt({ day: 'numeric', month: 'short' });
export const longDate = d => full.format(dateOf(d)), shortDate = d => short.format(dateOf(d));
export const signed = n => { n = Math.round(n); return n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '±0'; };

export const html = s => { $('#app').innerHTML = s; };
export const cover = (h, p = '', cls = '') => `<div class="cover ${cls}"><div class="wrap"><h1>${h}</h1>${p ? `<p>${p}</p>` : ''}</div></div>`;

/* One line over time: { day, r }. A crosshair finds the day, and the end carries its number. */
export function lineChart(el, days, from, to, { grid = 50, name = 'Rating', show = Math.round } = {}) {
  const pts = days.filter(d => d.day >= from); if (pts.length < 2) return;
  const draw = () => {
    const w = el.clientWidth, h = 220, l = 44, right = 52, top = 14, bottom = 30; if (!w) return;
    const lo = Math.max(0, Math.floor((Math.min(...pts.map(p => p.r)) - grid * .4) / grid) * grid), hi = Math.ceil((Math.max(...pts.map(p => p.r)) + grid * .4) / grid) * grid, st = hi - lo > 4 * grid ? 2 * grid : grid;
    const x = d => l + (d - from) / Math.max(1, to - from) * (w - l - right), y = r => top + (hi - r) / (hi - lo) * (h - top - bottom), end = pts.at(-1);
    let s = ''; for (let r = Math.ceil(lo / st) * st; r <= hi; r += st) s += `<path d="M${l} ${y(r)}H${w - right}" stroke="var(--rule)"/><text x="${l - 8}" y="${y(r) + 5}" text-anchor="end">${r}</text>`;
    const ticks = Math.max(2, Math.min(5, Math.floor(w / 150))), at = Array.from({ length: ticks }, (_, i) => Math.round(from + i * (to - from) / (ticks - 1)));
    s += at.map((d, i) => `<text x="${x(d)}" y="${h - 6}" text-anchor="${i ? i === ticks - 1 ? 'end' : 'middle' : 'start'}">${shortDate(d)}</text>`).join('');
    s += `<path d="M${pts.map(p => `${x(p.day).toFixed(1)} ${y(p.r).toFixed(1)}`).join('L')}" fill="none" stroke="var(--pen)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
    s += `<path id="cross" d="" stroke="var(--soft)"/><circle id="dot" cx="${x(end.day)}" cy="${y(end.r)}" r="5" fill="var(--pen)" stroke="var(--bg)" stroke-width="2"/><text x="${x(end.day) + 10}" y="${y(end.r) + 5}" style="fill:var(--ink);font-weight:700">${show(end.r)}</text>`;
    el.innerHTML = `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${name} from ${show(pts[0].r)} on ${shortDate(pts[0].day)} to ${show(end.r)} on ${shortDate(end.day)}">${s}</svg><div class="tip" hidden></div>`;
    const tip = $('.tip', el), dot = $('#dot', el), cross = $('#cross', el);
    el.onpointermove = e => { const px = e.clientX - el.getBoundingClientRect().left, p = pts.reduce((a, b) => Math.abs(x(b.day) - px) < Math.abs(x(a.day) - px) ? b : a); tip.hidden = false; tip.innerHTML = `<b>${show(p.r)}</b> ${shortDate(p.day)}`; tip.style.left = `${Math.min(w - 60, Math.max(60, x(p.day)))}px`; tip.style.top = `${y(p.r)}px`; dot.setAttribute('cx', x(p.day)); dot.setAttribute('cy', y(p.r)); cross.setAttribute('d', `M${x(p.day)} ${top}V${h - bottom}`); };
    el.onpointerleave = () => { tip.hidden = true; cross.setAttribute('d', ''); dot.setAttribute('cx', x(end.day)); dot.setAttribute('cy', y(end.r)); };
  };
  const seen = new ResizeObserver(draw); seen.observe(el);
}
/* The same without axes, for a row of a table. All rows share one scale. */
export function spark(days, from, to, lo, hi) {
  const p = days.filter(d => d.day >= from); if (p.length < 2) return '';
  const x = d => 4 + (d - from) / Math.max(1, to - from) * 112, y = r => 4 + (hi - r) / Math.max(1, hi - lo) * 26;
  return `<svg width="120" height="34" viewBox="0 0 120 34" aria-hidden="true"><path d="M${p.map(d => `${x(d.day).toFixed(1)} ${y(d.r).toFixed(1)}`).join('L')}" fill="none" stroke="var(--pen)" stroke-width="2" stroke-linejoin="round"/><circle cx="${x(p.at(-1).day)}" cy="${y(p.at(-1).r)}" r="4" fill="var(--pen)"/></svg>`;
}
