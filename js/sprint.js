/* The pages of Speed: the tricks and tips, the clock, and the result. What to ask is decided in speed.js. */
import { tricks, trick, groups, inGroup, tips, squares } from '../content/speed.js';
import * as store from './store.js';
import { stats, rounds, best, course, sets, members, next, words, slowest, make, LENGTHS } from './speed.js';
import { $, $$, html, cover, esc, tex, say, plural, shortDate, lineChart } from './ui.js';
import { dayOf } from './rating.js';

const pick = { set: 'all', len: '60' };
let G = null, last = null, timer = 0;
const setName = s => trick[s]?.name ?? sets.find(x => x[0] === s)?.[1] ?? s;
const secs = s => `${s.toFixed(1)} s`;
const steps = q => `<ol class="lines">${q.steps.map(([f, n]) => `<li>${tex(f)}${n ? ` <span class="soft">${esc(n)}</span>` : ''}</li>`).join('')}</ol>`;
const line = q => `${q.q}${/\?$/.test(q.q) ? '' : ' = '}${q.a}`;
const rate = x => String(+x.toFixed(1));

/* ── the page ── */
export function Speed(go) {
  const F = store.S.fast, st = stats(F), R = rounds(F), C = course(R), today = dayOf(), slow = slowest(st);
  const radio = (n, list) => `<div class="chips">${list.map(([v, t]) => `<label><input type="radio" name="${n}" value="${v}" ${pick[n] === v ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div>`;
  html(cover('Speed', `${tricks.length} tricks for arithmetic in your head, and a clock. Learn a trick, drill it without hurry, then race.`, 'deep') +
    `<div class="wrap over"><div class="two"><section class="sheet"><h2>Against the clock</h2><p style="margin:8px 0 18px">Type the answer. The next question comes as soon as it is right. Only what is right at the first try counts.</p>
      <form id="race" style="gap:16px"><fieldset><legend class="sr">What</legend>${radio('set', sets)}</fieldset><fieldset><legend class="sr">How long</legend>${radio('len', LENGTHS.map(l => [String(l), plural(l / 60, 'minute')]))}</fieldset>
      <div class="row"><button class="go">Start the clock</button><span class="soft" id="record"></span></div></form></section>
      <div class="side"><section><h2>Right answers per minute</h2>${C.length > 1 ? `<div class="chart" id="course"></div><p class="soft">Your best round with everything, each day.</p>` : `<p style="margin-top:8px">${C.length ? `${rate(C[0].r)} so far. The curve starts on your second day.` : 'Run a round with everything, and your curve starts here.'}</p>`}
      ${slow ? `<p style="margin-top:14px">Furthest from its aim: <a href="#speed-${slow.t.id}">${esc(slow.t.name)}</a>, ${slow.state === 'unsure' ? `${Math.round(slow.share * 100)}% right at the first try` : `${secs(slow.s)}, with an aim of ${slow.t.aim} s`}.</p>` : ''}</section></div></div></div>
    <div class="wrap body"><section class="part"><h2>Speeding tips</h2><ol class="tips">${tips.map(([t, x]) => `<li><h3>${esc(t)}</h3><p>${esc(x)}</p></li>`).join('')}</ol></section>
    <section class="part"><h2 style="margin-bottom:18px">The tricks</h2><div class="topics">${groups.map(([g, n]) => `<section><h2>${n}</h2><ul>${inGroup(g).map(t => { const s = st[t.id]; return `<li><a href="#speed-${t.id}"><b style="font-weight:500">${esc(t.name)}</b><span class="nb">${tex(t.ask(...t.ex).q)}</span><span class="${s.state === 'fast' ? 'up' : ''}">${s.state === 'new' ? `aim ${t.aim} s` : s.state === 'unsure' ? words.unsure : `${secs(s.s)}, ${words[s.state]}`}</span></a></li>`; }).join('')}</ul></section>`).join('')}</div>
      <p class="soft" style="margin-top:14px">The aims are the author’s estimate for a practised adult. Your time is the middle one of your last twelve.</p></section>
    <section class="part"><h2>Worth knowing by heart</h2><p>Every square you know is a shortcut for the products around it.</p><ul class="heart">${squares.map(([n, s]) => `<li><b>${s}</b><span>${n}²</span></li>`).join('')}</ul></section></div>`);
  const f = $('#race'), tell = () => { const d = new FormData(f); pick.set = d.get('set'); pick.len = d.get('len'); const b = best(R, pick.set, +pick.len); $('#record').textContent = pick.set === 'weak' ? 'This mixture follows your times, so its scores do not compare.' : b ? `Your best is ${b.right}, on ${shortDate(b.day)}.` : 'No round of this kind yet.'; };
  f.onchange = tell; tell(); f.onsubmit = e => { e.preventDefault(); tell(); begin(pick.set, +pick.len, go); };
  if (C.length > 1) lineChart($('#course'), C, Math.max(C[0].day, today - 120), today, { grid: 5, name: 'Right answers per minute', show: rate });
  scrollTo(0, 0);
}
export function Trick(t, go) {
  const q = t.ask(...t.ex), s = stats(store.S.fast)[t.id], i = tricks.indexOf(t), b = best(rounds(store.S.fast), t.id, 60);
  html(cover(esc(t.name), `${groups.find(g => g[0] === t.group)[1]}. Aim for ${t.aim} seconds.${s.state === 'new' ? '' : ` You need ${s.s ? secs(s.s) : 'more practice'}${s.then ? `; at first it was ${secs(s.then)}` : ''}, with ${Math.round(s.share * 100)}% right at the first try.`}`) +
    `<div class="wrap body"><section class="prose"><p>${say(t.how)}</p></section><section class="sheet"><div class="ask big" style="margin-top:0">${tex(q.q)}</div>${steps(q)}</section>
    <section><h2>Why it works</h2><p style="font-size:20px;margin-top:8px">${say(t.why)}</p></section>
    <section class="row"><button type="button" class="go" id="drill">Drill it: 10 questions, no clock</button><button type="button" class="alt" id="solo">One minute of this${b ? `, best ${b.right}` : ''}</button>${tricks[i + 1] ? `<a href="#speed-${tricks[i + 1].id}">Next trick: ${esc(tricks[i + 1].name)}</a>` : '<a href="#speed">All tricks</a>'}</section></div>`);
  $('#drill').onclick = () => begin(t.id, 0, go); $('#solo').onclick = () => begin(t.id, 60, go); scrollTo(0, 0);
}

/* ── the clock ── */
const now = () => G.spent + (G.from ? performance.now() - G.from : 0);
export function begin(set, len, go) {
  G = { set, len, list: members(set, stats(store.S.fast)), r: Date.now(), done: [], q: null, bad: false, at: 0, spent: 0, from: 0, go };
  go('sprint');
}
export function stop() { clearInterval(timer); timer = 0; G = null; }
export function Sprint(go) {
  if (!G) return go('speed');
  html(`<div class="cover thin"><div class="wrap narrow"><div class="row"><span>${esc(setName(G.set))}</span><span id="left" class="left" role="timer"></span><button type="button" id="quit">Stop</button></div><div class="run" aria-hidden="true"><i id="bar"></i></div></div></div>
    <div class="wrap narrow over near"><section class="sheet race"><p class="soft from"><span id="was">&nbsp;</span><span id="count"></span></p><div class="ask big" id="sum" aria-live="assertive"></div>
      <div class="row"><input id="typed" class="typed" inputmode="none" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Your answer"><button type="button" class="link" id="pass">Show me and go on</button></div><div id="how"></div>
      <div class="pad" aria-label="Number pad" role="group">${['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'].map(k => `<button type="button" data-k="${k}" ${k === 'C' ? 'aria-label="Clear"' : k === '⌫' ? 'aria-label="Delete the last digit"' : ''}>${k}</button>`).join('')}</div></section></div>`);
  const t = $('#typed');
  t.oninput = () => { t.value = t.value.replace(/\D/g, ''); look(); };
  t.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); if ($('#on')) $('#on').click(); else if (t.value) look(true); } };
  $('#pass').onclick = pass; $('#quit').onclick = () => { const some = G.len === 0 && G.done.length; if (some) end(); else { stop(); go('speed'); } };
  $$('.pad button').forEach(b => { const hit = () => { const k = b.dataset.k; t.value = k === 'C' ? '' : k === '⌫' ? t.value.slice(0, -1) : t.value + k; look(); }; b.onpointerdown = e => { e.preventDefault(); hit(); }; b.onclick = e => { if (e.detail === 0) hit(); }; });
  G.from = document.hidden ? 0 : performance.now(); clearInterval(timer); timer = setInterval(tick, 100); scrollTo(0, 0); ask();
}
function tick() {
  if (!G) return clearInterval(timer);
  if (!G.len) { $('#left').textContent = ''; $('#bar').style.width = `${G.done.length * 10}%`; return; }
  const left = G.len * 1000 - now(); if (left <= 0) return end();
  const s = Math.ceil(left / 1000); $('#left').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; $('#bar').style.width = `${left / G.len / 10}%`;
}
function ask() {
  G.q = next(G.list, G.q); G.bad = false; G.at = now();
  $('#sum').innerHTML = tex(G.q.q); const t = $('#typed'); t.value = ''; t.disabled = false; t.classList.remove('off'); t.focus({ preventScroll: true });
  $('#how').innerHTML = ''; $('#pass').hidden = false; const right = G.done.filter(a => a.o).length; $('#count').textContent = G.len ? `${right} right` : `${G.done.length + 1} of 10`; tick();
}
/* Right: go on at once. As long as the answer and wrong: say so, and let it be corrected. */
function look(enter = false) {
  if (!G || $('#on')) return; const t = $('#typed'), v = t.value, full = v.length >= String(G.q.a).length || enter;
  if (v !== '' && +v === G.q.a) return keep(G.bad ? 0 : 1);
  t.classList.toggle('off', full && v !== ''); if (full && v !== '') G.bad = true;
}
function keep(o) {
  G.done.push({ t: Date.now(), day: dayOf(), k: G.q.k, s: G.q.s, o, ms: Math.round(Math.min(6e5, now() - G.at)), r: G.r, len: G.len, set: G.set });
  $('#was').innerHTML = `${tex(`${G.q.q} = ${G.q.a}`)}`;
  if (!G.len && G.done.length >= 10) return end(); ask();
}
function pass() {
  if (!G) return; if (G.len) return keep(0);
  /* in a drill there is time to look */
  $('#typed').disabled = true; $('#pass').hidden = true;
  $('#how').innerHTML = `<div class="verdict"><h2>${G.q.a}</h2>${steps(G.q)}<button type="button" class="go" id="on">Go on</button></div>`;
  $('#on').onclick = () => { $('#how').innerHTML = ''; keep(0); }; $('#on').focus();
}
function end() {
  const { done, set, len, go, r } = G; stop();
  const before = best(rounds(store.S.fast), set, len);
  store.S.fast.push(...done); store.save(); last = { done, set, len, before, r }; go('sprinted');
}
document.addEventListener('visibilitychange', () => { if (!G) return; if (document.hidden) { G.spent = now(); G.from = 0; } else G.from = performance.now(); });

/* ── the result ── */
export function Sprinted(go) {
  if (!last) return go('speed');
  const { done, set, len, before } = last, right = done.filter(a => a.o).length, miss = done.filter(a => !a.o), good = done.filter(a => a.o).map(a => ({ a, x: a.ms / 1000 / trick[a.k].aim })).sort((p, q) => q.x - p.x), slow = good.filter(g => g.x > 1.3).slice(0, 3), acc = done.length ? right / done.length : 0;
  const record = len && set !== 'weak' && right > 0 && (!before || right > before.right), seen = [...new Set(done.map(a => a.k))], st = stats(store.S.fast);
  const show = a => { const q = make(a.k, a.s); return `<details><summary><span>${tex(q.q)}</span><span class="soft nb" style="margin-left:auto">${secs(a.ms / 1000)}</span></summary><div><p>${esc(trick[a.k].how)}</p>${steps(q)}<a href="#speed-${a.k}">${esc(trick[a.k].name)}</a></div></details>`; };
  html(cover(len ? `${right} right in ${plural(len / 60, 'minute')}` : `${right} of ${done.length} right at the first try`, `${esc(setName(set))}. ${!done.length ? 'No answer this time.' : len ? record ? before ? `A new best. It was ${before.right}.` : 'Your first round of this kind. This is the mark to beat.' : set === 'weak' ? '' : `Your best is ${before.right}.` : ''} ${done.length >= 5 && acc < .9 ? 'Go a little slower next time: nine out of ten should be right.' : ''}`) +
    `<div class="wrap body"><div class="two"><section>${miss.length ? `<h2 style="margin-bottom:10px">Missed</h2>${miss.map(show).join('')}` : ''}${slow.length ? `<h2 style="margin:${miss.length ? 28 : 0}px 0 10px">Right, but slow</h2>${slow.map(g => show(g.a)).join('')}` : ''}${!miss.length && !slow.length ? `<h2>${done.length ? 'Nothing to correct' : 'Nothing to show'}</h2><p style="margin-top:8px">${done.length ? 'Right at the first try, and near the aim every time.' : 'Start with a drill: it has no clock.'}</p>` : ''}</section>
    <div class="side"><section><h2>Your times</h2><table><thead><tr><th>Trick</th><th>You</th><th>Aim</th></tr></thead><tbody>${seen.map(k => `<tr><td style="font-weight:500"><a href="#speed-${k}">${esc(trick[k].name)}</a></td><td class="nb">${st[k].s ? secs(st[k].s) : '–'}</td><td class="nb">${trick[k].aim} s</td></tr>`).join('')}</tbody></table></section>
    <section class="row"><button type="button" class="go" id="more">Again</button><a class="alt" href="#speed">Speed</a></section></div></div></div>`);
  $('#more').onclick = () => begin(set, len, go); scrollTo(0, 0);
}
