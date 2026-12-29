/* The way through the subjects, drawn from content/map.js: one row for each subject, and the further right a lesson lies,
   the more has to come before it. On narrow screens the same is a list. */
import { subjects, skill, path } from '../content/index.js';
import { $, $$, esc, plural } from './ui.js';

const chain = (id, way, out = new Set()) => { for (const n of skill[id][way]) if (!out.has(n)) { out.add(n); chain(n, way, out); } return out; };
const names = ids => ids.map(i => skill[i].short).join(', ');
export const stateOf = (k, read, next) => k === next ? 'next' : k.id in read ? 'read' : k.needs.every(n => n in read) ? 'open' : 'later';
const said = { next: 'your next lesson', read: 'read', open: 'open now', later: 'later' };
const about = (k, st) => `Number ${path.indexOf(k) + 1} in the order, ${said[st]}. ${k.needs.length ? `Builds on ${names(k.needs)}.` : 'Everything starts here.'}${k.opens.length ? ` Opens ${names(k.opens)}.` : ''}`;

export const mapHtml = () => `<section class="part" id="way"><h2>The way from the basics to the depth</h2>
  <p class="prose" style="margin:6px 0 14px">Begin with arithmetic, then algebra. They open three roads that you can walk side by side: calculus, vectors and matrices, and probability. Statistics grows out of probability. Many variables needs calculus and matrices together, and the mathematics of AI draws on all of them.</p>
  <ul class="key"><li class="read"><i></i>read</li><li class="next"><i></i>next</li><li class="open"><i></i>open now</li><li class="later"><i></i>something else comes first</li></ul>
  <div id="map"></div></section>`;

export function drawMap(el, read, next) {
  let was = 0;
  const draw = () => {
    const W = el.clientWidth; if (!W || W === was) return; was = W;
    if (W < 1000) return list();
    const cols = Math.max(...path.map(k => k.depth)) + 1, col = W / cols, w = Math.min(134, col - 15), h = 30, gap = 8, at = {}, rows = [];
    let y = 34;
    for (const s of subjects) {
      const byCol = {}; for (const k of [...s.skills].sort((a, b) => path.indexOf(a) - path.indexOf(b))) (byCol[k.depth] ??= []).push(k);
      const most = Math.max(...Object.values(byCol).map(a => a.length)), first = Math.min(...Object.keys(byCol).map(Number)), top = first ? y + 12 : y + 34, high = most * (h + gap) - gap;
      for (const [c, a] of Object.entries(byCol)) a.forEach((k, i) => { at[k.id] = { x: c * col, y: top + (high - a.length * (h + gap) + gap) / 2 + i * (h + gap) }; });
      rows.push({ s, y, end: top + high + 12, label: first ? top + high / 2 + 6 : y + 22 });
      y = top + high + 12;
    }
    const line = (a, b) => { const p = at[a], q = at[b], x1 = p.x + w, y1 = p.y + h / 2, x2 = q.x, y2 = q.y + h / 2, d = Math.max(16, (x2 - x1) * .5); return `<path data-a="${a}" data-b="${b}" d="M${x1} ${y1}C${x1 + d} ${y1} ${x2 - d} ${y2} ${x2} ${y2}"/>`; };
    el.innerHTML = `<svg viewBox="0 0 ${W} ${y + 2}" width="${W}" height="${y + 2}" role="group" aria-label="Map of the lessons, from the basics on the left to the depth on the right">
      <text class="step" x="0" y="16">The basics</text><text class="step" x="${W}" y="16" text-anchor="end">In depth</text><path class="arrow" d="M84 11H${W - 74}m-7 -5l7 5l-7 5"/>
      ${rows.map(r => `<path class="lane" d="M0 ${r.y}H${W}"/><text class="lane-name" x="0" y="${r.label}">${r.s.name}</text>`).join('')}
      <g class="lines">${path.flatMap(k => k.needs.map(n => line(n, k.id))).join('')}</g>
      ${path.map((k, i) => { const p = at[k.id], st = stateOf(k, read, next); return `<a href="#learn-${k.id}" class="${st}" data-id="${k.id}" aria-label="${esc(`${k.title}. ${about(k, st)}`)}"><rect x="${p.x}" y="${p.y}" width="${w}" height="${h}" rx="5"/><text x="${p.x + 8}" y="${p.y + 20}"><tspan class="no">${i + 1}</tspan> ${esc(k.short)}</text></a>`; }).join('')}</svg>
      <p id="tell" class="soft">Point at a lesson to see what leads to it and what it opens.</p>`;
    const tell = $('#tell', el), svg = $('svg', el), idle = tell.textContent;
    const show = id => {
      svg.classList.toggle('focus', !!id);
      const before = id && chain(id, 'needs'), after = new Set(id ? skill[id].opens : []);
      $$('a', svg).forEach(a => a.classList.toggle('on', !!id && (a.dataset.id === id || before.has(a.dataset.id) || after.has(a.dataset.id))));
      $$('.lines path', svg).forEach(p => p.classList.toggle('on', !!id && ((before.has(p.dataset.a) && (before.has(p.dataset.b) || p.dataset.b === id)) || p.dataset.a === id)));
      tell.innerHTML = id ? `<b>${esc(skill[id].title)}.</b> ${esc(about(skill[id], stateOf(skill[id], read, next)))}${before.size > skill[id].needs.length ? ` ${plural(before.size, 'lesson')} lead here in all.` : ''}` : idle;
    };
    $$('a', svg).forEach(a => { a.onpointerenter = a.onfocus = () => show(a.dataset.id); a.onpointerleave = a.onblur = () => show(null); });
  };
  const list = () => {
    const cols = Math.max(...path.map(k => k.depth)) + 1;
    el.innerHTML = `<ol class="stages">${Array.from({ length: cols }, (_, c) => { const a = path.filter(k => k.depth === c); return `<li><h3>${c === 0 ? 'The start' : c === cols - 1 ? 'In depth' : `Step ${c + 1}`}</h3><ul>${a.map(k => { const st = stateOf(k, read, next); return `<li><a href="#learn-${k.id}" class="${st}"><i></i><span><b>${path.indexOf(k) + 1}. ${esc(k.short)}</b><small>${subjects.find(s => s.id === k.subject).short}${k.needs.length ? `, after ${esc(names(k.needs))}` : ''}</small></span><span class="sr">${said[st]}</span></a></li>`; }).join('')}</ul></li>`; }).join('')}</ol>`;
  };
  const seen = new ResizeObserver(draw); seen.observe(el);
}
