/* The pages of Longhand. What to ask is decided in session.js, the rating in rating.js, the report in critic.js. */
import { gen, skill, skills, subjects, subjectOf, skillOf, path, mistakes, chapter } from '../content/index.js';
import * as store from './store.js';
import { replay, dayOf, level, run, ENOUGH } from './rating.js';
import { daily, practice, checkStart, checkNext, nextLesson, dueNow, known, question, item, mix } from './session.js';
import { measure, remarks, patterns, headline } from './critic.js';
import { $, $$, esc, tex, say, paras, icons, plural, minutes, longDate, shortDate, signed, lineChart, spark, html, cover } from './ui.js';
import { trick } from '../content/speed.js';
import { stats, rounds, best, slowest } from './speed.js';
import { Speed, Trick, Sprint, Sprinted, begin as race, stop as halt } from './sprint.js';
import { mapHtml, drawMap } from './map.js';

let P, today, sum = null, clock = 0, spent = 0, ask = null, open = false;
const S = () => store.S;
/* every day with a question, from the rounds and from speed */
let active = [];
const refresh = () => {
  today = dayOf(); P = replay(S().log);
  const m = new Map(P.days.map(d => [d.day, { day: d.day, n: d.n, right: d.right }]));
  for (const a of S().fast) { let d = m.get(a.day); if (!d) m.set(a.day, d = { day: a.day, n: 0, right: 0 }); d.n++; d.right += a.o; }
  active = [...m.values()].sort((a, b) => a.day - b.day);
};
const go = h => { if (location.hash === '#' + h) draw(); else location.hash = h; };
const draw = () => {
  refresh();
  const h = location.hash.slice(1) || 'today', [page, ...rest] = h.split('-'), arg = rest.join('-');
  const pages = { today: Today, learn: () => skill[arg] ? Lesson(skill[arg]) : Learn(), practice: Practice, progress: Progress, work: Work, result: Result, speed: () => trick[arg] ? Trick(trick[arg], go) : Speed(go), sprint: () => Sprint(go), sprinted: () => Sprinted(go) };
  if (page !== 'sprint') halt();
  $$('.bar nav a').forEach(a => a.getAttribute('href') === '#' + page ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  $('#note').innerHTML = store.demo ? 'You are looking at an invented learner. <button type="button" id="leave">Back to your own page</button>' : store.broken ? 'This browser does not let Longhand save anything. Your answers will be lost when you close the page.' : '';
  const b = $('#leave'); if (b) b.onclick = () => { store.endDemo(); sum = null; go('today'); };
  (pages[page] || Today)();
  const name = { learn: skill[arg]?.title || 'Learn', speed: trick[arg]?.name || 'Speed', practice: 'Practice', progress: 'Progress' }[page];
  document.title = name ? `${name} · Longhand` : 'Longhand';
};
const remark = r => `<li class="say ${r.kind}">${icons[r.kind]}<h3>${esc(r.text)}</h3><p>${esc(r.why)}</p>${r.go ? `<div class="row"><button type="button" class="alt" data-go="${r.go}">Practise this</button></div>` : ''}</li>`;
const wireGo = () => $$('[data-go]').forEach(b => { b.onclick = () => begin('practice', practice(P, S().read, today, { scope: b.dataset.go, size: 8 })); });

/* ── today ── */
function begin(kind, s) { S().session = { kind, day: today, items: s.items, lesson: s.lesson, at: 0, done: [], met: false }; open = false; ask = null; store.save(); go('work'); }
function Today() {
  const s = S(), done = P.days.at(-1)?.day === today ? P.days.at(-1) : null, half = s.session && s.session.at < s.session.items.length && s.session, fin = !half && s.log.filter(a => a.day === today && !a.z).length >= s.opts.size;
  const plan = half ? half : daily(P, s.read, today, s.opts.size), n = p => plan.items.filter(x => x.part === p).length, les = plan.lesson && skill[plan.lesson], row = run(active, today);
  const M = measure(P, s.log, today), notes = remarks(P, s.log, today), short = [...notes.filter(x => x.kind !== 'good').slice(0, 1), ...notes.filter(x => x.kind === 'good').slice(0, 1)], started = s.log.length > 0;
  const first = question(plan.items[half ? half.at : 0]), big = first.q.length < 34 && /^\$.*\$$/.test(first.q);
  const secs = plan.items.slice(half ? half.at : 0).reduce((t, x) => t + gen[x.g].t + 12, 0) + (les ? 150 : 0);

  if (!s.checked && !started) {
    html(cover('Mathematics by hand, every day', 'Fifteen minutes with a pencil: a warm-up, one short lesson, and questions on what you have learned. No calculator, no search, no chatbot.', 'deep') +
      `<div class="wrap over"><div class="two"><section class="sheet"><h2>First, where do you stand?</h2>
      <div class="first">${tex('47 \\times 43')}</div>
      <p style="margin-bottom:20px">Sixteen questions, two from each of eight subjects, set your starting level. If you do not know one, say so: it costs no more than a guess.</p>
      <div class="row"><button type="button" class="go" id="check">Start the check</button><button type="button" class="alt" id="skip">Skip it and start at the beginning</button></div></section>
      <div class="side"><section><h2>What you will learn</h2><ul class="bars">${subjects.map(x => `<li style="grid-template-columns:1fr auto"><span>${x.name}</span><span style="font-weight:400" class="soft">${x.skills.length} lessons</span></li>`).join('')}</ul></section>
      <p>Curious what the report looks like after a few weeks? <button type="button" class="link" id="demo">See an example</button></p></div></div></div>`);
    $('#check').onclick = () => begin('check', { items: checkStart(), lesson: null });
    $('#skip').onclick = () => { S().checked = true; store.save(); draw(); };
    $('#demo').onclick = seeDemo; return;
  }
  const parts = half ? `<li><b>Still open</b><span>${plural(half.items.length - half.at, 'question')} of ${half.items.length}</span></li>` :
    `<li><b>Warm-up</b><span>${plural(n('warm'), 'quick question')}</span></li>${les ? `<li><b>Lesson</b><span>${esc(les.title)}, with ${plural(n('lesson'), 'question')}</span></li>` : ''}${n('mixed') ? `<li><b>Mixture</b><span>${plural(n('mixed'), 'question')} from everything so far, a long one at the end</span></li>` : ''}`;
  html(cover(longDate(today), fin && !half ? `Done for today: ${done.right} of ${done.n} right in ${minutes(done.ms)}.${row > 1 ? ` ${row} days in a row.` : ''}` : row > (active.at(-1)?.day === today ? 1 : 0) ? `${plural(row, 'day')} in a row${active.at(-1)?.day === today ? '' : '. Today would be number ' + (row + 1)}.` : 'Take a pencil and some paper.', 'deep') +
    `<div class="wrap over"><div class="two"><section class="sheet">${fin && !half ? `<h2>Enough for today</h2><p style="margin:14px 0 22px">What you practise today is settled while you sleep. ${(k => k ? `The next lesson is “${esc(k.title)}”.` : '')(nextLesson(P, s.read))}</p><div class="row"><a class="go" href="#progress">See your report</a><button type="button" class="alt" id="minute">One minute of speed</button><button type="button" class="link" id="start">One more round</button></div>`
      : `<h2 class="sr">Today’s questions</h2><p class="soft">${half ? 'You were here' : 'It starts with'}</p><div class="first ${big ? '' : 'words'}">${say(first.q)}</div>
      <ul class="plan">${parts}</ul><div class="row"><button type="button" class="go" id="start">${half ? 'Carry on' : 'Begin'}</button><span class="soft">about ${minutes(secs * 1000)}</span>
      ${half ? '<button type="button" class="link" id="drop">Start over</button>' : `<span class="sizes" role="group" aria-label="Number of questions">${[8, 12, 20].map(x => `<button type="button" data-size="${x}" aria-pressed="${x === s.opts.size}">${x}<span class="sr"> questions</span></button>`).join('')}</span>`}</div>`}</section>
    <div class="side"><section><h2>Where you stand</h2><ul class="bars">${M.map(x => `<li><span>${subjectOf[x.id].short}</span>${x.sure ? `<i><u style="--at:${Math.min(100, Math.max(0, (x.r - 600) / 10))}%"></u></i><span>${Math.round(x.r)}</span>` : `<span class="none" style="grid-column:2/4;font-weight:400">${x.n ? `${plural(ENOUGH - x.n, 'more answer')} to go` : 'not started'}</span>`}</li>`).join('')}</ul></section>
    ${short.length ? `<section><h2 style="margin-bottom:12px">What stands out</h2><ul>${short.map(remark).join('')}</ul></section>` : ''}</div></div></div>`);
  $('#start').onclick = () => half ? go('work') : begin('daily', plan);
  if ($('#minute')) $('#minute').onclick = () => race('all', 60, go);
  if ($('#drop')) $('#drop').onclick = () => { S().session = null; store.save(); draw(); };
  $$('[data-size]').forEach(b => { b.onclick = () => { S().opts.size = +b.dataset.size; store.save(); draw(); }; });
  wireGo();
}
async function seeDemo() { const { example } = await import('./demo.js'); store.showDemo(example()); sum = null; go('progress'); }

/* ── the questions ── */
const tick = () => { if (clock) { spent += performance.now() - clock; clock = 0; } };
const start = () => { if (!clock && !document.hidden) clock = performance.now(); };
document.addEventListener('visibilitychange', () => { if (!ask || ask.done) return; if (document.hidden) tick(); else start(); });

function Work() {
  const s = S().session; if (!s) return go('today');
  if (s.at >= s.items.length) return finish();
  const x = s.items[s.at];
  if (!gen[x.g]) { s.items.splice(s.at, 1); store.save(); return Work(); }
  if (x.part === 'lesson' && s.lesson && !s.met) return Lesson(skill[s.lesson], true);
  if (!ask || ask.x !== x) { ask = { x, q: question(x), done: false }; open = false; spent = 0; clock = 0; }
  const { q } = ask, k = skill[q.skill], hide = q.kind === 'long' && S().opts.hide && !open, words = q.opts.some(o => o.h.replace(/\$[^$]*\$/g, 'xxxx').length > 22), wide = q.opts.some(o => o.h.replace(/\$[^$]*\$/g, 'xxxxxx').length > 34);
  const big = q.q.length < 34 && /^\$.*\$$/.test(q.q), name = { warm: 'Warm-up', lesson: 'From the lesson', mixed: s.kind === 'daily' ? 'Mixture' : 'Practice', check: 'First check' }[x.part];
  const total = s.kind === 'check' ? 16 : s.items.length;
  html(`<div class="cover thin"><div class="wrap narrow"><div class="row"><span>${name}, ${s.at + 1} of ${total}</span><button type="button" id="stop">Stop for now</button></div>
    <ol class="steps" aria-hidden="true">${Array.from({ length: total }, (_, i) => `<li class="${i < s.done.length ? s.done[i].o === 1 ? 'r' : 'w' : i === s.at ? 'now' : ''}"></li>`).join('')}</ol></div></div>
    <div class="wrap narrow over near"><section class="sheet" aria-labelledby="q"><div class="from"><span>${subjectOf[q.subject].name}</span><span>${q.kind === 'long' ? 'Take paper' : `At sight, ${q.t} seconds`}</span></div>
    <h1 class="ask ${big ? 'big' : ''}" id="q" tabindex="-1">${say(q.q)}</h1>
    ${hide ? '<div class="row"><button type="button" class="go" id="show">I have an answer</button><button type="button" class="link" id="dk">I don’t know</button></div><p class="soft" style="margin-top:14px">The choices stay hidden until you have worked it out.</p>' :
      `<ol class="opts ${wide ? 'wide' : words ? 'words' : ''}">${q.opts.map((o, i) => `<li><button type="button" data-i="${i}"><span>${i + 1}</span><span>${say(o.h)}</span><span class="m"></span></button></li>`).join('')}</ol><div class="row under"><button type="button" class="link" id="dk">I don’t know</button><span class="keys">Keys 1 to 4, 0 if you don’t know</span></div>`}
    <div id="after"></div></section></div>`);
  const fit = () => { if ($$('.opts button').some(b => b.scrollWidth > b.clientWidth + 1)) $('.opts').classList.add('wide'); };
  fit(); document.fonts?.ready.then(fit);                    /* two columns only when every choice fits */
  $('#stop').onclick = () => { tick(); ask = null; go('today'); };
  if ($('#show')) $('#show').onclick = () => { open = true; Work(); $('.opts button').focus(); };
  $$('.opts button').forEach(b => { b.onclick = () => answer(+b.dataset.i); });
  $('#dk').onclick = () => { open = true; if (hide) Work(); answer(-1); };
  if (!hide || !open) $('#q').focus({ preventScroll: true });
  if (!open) scrollTo(0, 0);
  start();
}
function answer(i) {
  if (!ask || ask.done) return; tick(); ask.done = true;
  const s = S().session, { q, x } = ask, o = q.opts[i], res = !o ? -1 : o.ok ? 1 : 0, before = P, ms = Math.min(6e5, Math.round(spent));
  const a = { t: Date.now(), day: dayOf(), g: q.id, s: q.seed, o: res, ms, ...(res === 0 && { m: o.tag }), ...(s.kind === 'check' && { z: 1 }) };
  S().log.push(a); s.done.push({ o: res, i, t: a.t }); s.at++;
  if (s.kind === 'check') { const y = checkNext(x.g, res === 1); if (y) s.items.push(y); }
  store.save(); refresh();
  const r0 = before.subject[q.subject].r, r1 = P.subject[q.subject].r, slow = res === 1 && q.kind === 'quick' && s.kind !== 'check' && ms > q.t * 2000;
  $$('.opts button').forEach((b, j) => { b.disabled = true; const p = q.opts[j]; if (p.ok) { b.classList.add('yes'); $('.m', b).innerHTML = icons.yes + '<span class="sr">right answer</span>'; } else if (j === i) { b.classList.add('no'); $('.m', b).innerHTML = icons.no + '<span class="sr">your answer</span>'; } });
  $('.under').remove(); $$('.steps li')[s.at - 1].className = res === 1 ? 'r' : 'w';
  const [name, fix] = res === 0 ? mistakes[o.tag] : [], last = s.at >= s.items.length && !(s.kind === 'check' && s.items.length < 16);
  $('#after').innerHTML = `<div class="verdict"><h2 tabindex="-1" class="${res === 1 ? 'g' : res ? '' : 'b'}">${res === 1 ? slow ? 'Right, but slow' : 'Right' : res ? 'Here is the way' : esc(name)}</h2>
    ${res === 0 ? `<p>${esc(fix)}</p>` : slow ? `<p>${Math.round(ms / 1000)} seconds. Aim for ${q.t}. Look at the way below.</p>` : ''}
    <ol class="lines">${q.why.map(l => `<li>${say(l)}</li>`).join('')}</ol>
    <div class="row"><button type="button" class="go" id="next">${last ? 'See the result' : 'Next'}</button>${s.kind === 'check' ? '' : `<span class="soft">${subjectOf[q.subject].short} ${Math.round(r1)} (${signed(r1 - r0)})</span>`}</div></div>`;
  $('#next').onclick = () => { ask = null; open = false; Work(); };
  $('#next').focus({ preventScroll: true });
  $('#after').scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  $('#after h2').setAttribute('role', 'status');
}
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || !ask || location.hash !== '#work') return;
  if (/^[0-4]$/.test(e.key) && !ask.done && $('.opts')) { e.preventDefault(); answer(+e.key - 1); }
});
function finish() {
  const s = S().session; if (s.kind === 'check') S().checked = true;
  const n = s.done.length, log = S().log.slice(-n), old = replay(S().log.slice(0, -n || undefined));
  sum = { kind: s.kind, lesson: s.lesson, log, old }; ask = null; S().session = null; store.save(); go('result');
}

/* ── the result of a round ── */
function Result() {
  if (!sum) return go('today');
  const { log, old, kind } = sum, right = log.filter(a => a.o === 1).length, miss = log.filter(a => a.o !== 1), ms = log.reduce((t, a) => t + a.ms, 0), seen = subjects.filter(s => log.some(a => skillOf[a.g].subject === s.id));
  const notes = remarks(P, S().log, today).slice(0, 2), next = nextLesson(P, S().read), share = right / log.length;
  html(cover(kind === 'check' ? 'Your starting point' : `${right} of ${log.length} right`, kind === 'check' ? `${right} of ${log.length} right in ${minutes(ms)}. The levels below are a first guess. A week of answers will settle them.` : `In ${minutes(ms)}. ${share === 1 ? 'All of them. The next round will be harder.' : share >= .7 ? 'That is the right difficulty: mostly right, and something to learn.' : 'A hard round. These come back tomorrow, with other numbers.'}`) +
    `<div class="wrap body"><div class="two"><section><h2 style="margin-bottom:10px">${miss.length ? 'Look at these again' : 'Nothing to correct'}</h2>${miss.map(wrong).join('') || '<p>Every answer was right.</p>'}
      ${miss.length && kind !== 'check' ? '<p style="margin-top:18px"><button type="button" class="alt" id="again">Try the same kind with new numbers</button></p>' : ''}</section>
    <div class="side"><section><h2>${kind === 'check' ? 'Levels' : 'What changed'}</h2><table><tbody>${seen.map(s => { const a = old.subject[s.id].r, b = P.subject[s.id].r; return `<tr><td>${s.name}</td><td>${Math.round(b)}</td><td>${kind === 'check' ? level(b) : `<span class="${b > a + .5 ? 'up' : b < a - .5 ? 'down' : 'soft'}">${signed(b - a)}</span>`}</td></tr>`; }).join('')}</tbody></table></section>
      ${notes.length && kind !== 'check' ? `<section><h2 style="margin-bottom:12px">What the report says</h2><ul>${notes.map(remark).join('')}</ul></section>` : ''}
      <section>${kind === 'check' ? `<p style="margin-bottom:14px">Now the first day${next ? `, with the lesson “${esc(next.title)}”` : ''}.</p><a class="go" href="#today">Go to today</a>` : `<p style="margin-bottom:14px">${next ? `The next lesson is “${esc(next.title)}”.` : 'You have read every lesson. From now on it is all practice.'}</p><a class="go" href="#progress">See the full report</a>`}</section></div></div></div>`);
  if ($('#again')) $('#again').onclick = () => begin('practice', { items: mix(miss.map(a => item(a.g, 'mixed'))), lesson: null });
  wireGo(); scrollTo(0, 0);
}
/* One wrong answer, made again from its seed */
function wrong(a) {
  const q = question(a), o = q.opts.find(o => !o.ok && o.tag === a.m), good = q.opts.find(o => o.ok);
  return `<details><summary><span>${say(q.q)}</span></summary><div><p>${a.o === 0 && o ? `You chose ${say(o.h)}. ` : ''}The answer is <b>${say(good.h)}</b>.</p>${a.m ? `<p><b>${esc(mistakes[a.m][0])}.</b> ${esc(mistakes[a.m][1])}</p>` : ''}<ol class="lines">${q.why.map(l => `<li>${say(l)}</li>`).join('')}</ol><a href="#learn-${q.skill}">Read the lesson “${esc(skill[q.skill].title)}”</a></div></details>`;
}

/* ── lessons ── */
function Learn() {
  const read = S().read, due = new Set(dueNow(P, read, today).map(k => k.id)), next = nextLesson(P, read), n = skills.filter(k => k.id in read).length;
  html(cover('Learn', `${skills.length} short lessons. Each has one idea, a worked example and a trap to avoid.${n ? ` You have read ${n}.` : ''}`) +
    `<div class="wrap body">${next ? `<div class="row"><a class="go" href="#learn-${next.id}">Next: ${esc(next.title)}</a></div>` : ''}${mapHtml()}<h2 style="margin-bottom:-12px">Subject by subject</h2><div class="topics">${subjects.map(s => `<section><h2>${s.name}<span>${s.skills.filter(k => k.id in read).length} of ${s.skills.length}</span></h2><ul>${[...s.skills].sort((a, b) => path.indexOf(a) - path.indexOf(b)).map(k => { const K = P.skill[k.id]; return `<li><a href="#learn-${k.id}"><b style="font-weight:500">${esc(k.title)}</b>${k === next ? '<span class="next">next</span>' : due.has(k.id) && K.n ? '<span class="due">to review</span>' : K.n ? `<span>${level(K.r).toLowerCase()}</span>` : k.id in read ? '<span>read</span>' : ''}</a></li>`; }).join('')}</ul></section>`).join('')}</div></div>`);
  drawMap($('#map'), read, next); scrollTo(0, 0);
}
function Lesson(k, inside = false) {
  const see = k.see && chapter(k.see), i = path.indexOf(k), K = P.skill[k.id]; let line = 1;
  if (!inside && !(k.id in S().read)) { S().read[k.id] = today; store.save(); }
  const ex = () => k.ex.lines.map(([f, t], j) => j < line ? `<li class="${j === line - 1 && j ? 'new' : ''}"><span>${tex(f)}</span><small>${say(t)}</small></li>` : '').join('');
  html(cover(esc(k.title), `${inside ? 'Today’s lesson, from ' : ''}${subjectOf[k.subject].name}${K.n ? `. ${K.right} of ${plural(K.n, 'question')} right so far` : ''}`) +
    `<div class="wrap body"><section class="prose">${paras(k.idea)}</section>
    <section class="sheet"><h2 class="sr">The rule</h2><div class="rule">${k.rule.split(/\\qquad/).map(t => `<span>${tex(t.trim())}</span>`).join('')}</div></section>
    <section><h2>Worked example</h2><p style="font-size:20px;margin-top:8px">${say(k.ex.q)}</p><div class="sheet" style="margin-top:16px"><ol class="solve">${ex()}</ol><div class="row"><button type="button" class="alt" id="line">Next line</button><span class="soft" id="hint">Try to write it yourself first.</span></div></div></section>
    <section class="pair"><div><h2>Quicker</h2><p>${say(k.trick)}</p></div><div><h2>Watch out</h2><p>${say(k.trap)}</p></div></section>
    <section class="row"><button type="button" class="go" id="try">${inside ? 'To the questions' : 'Practise this'}</button>${see ? `<a class="alt" href="${see.url}" target="_blank" rel="noopener">Go deeper: ${esc(see.title)}</a>` : ''}${!inside && path[i + 1] ? `<a href="#learn-${path[i + 1].id}">Next lesson: ${esc(path[i + 1].title)}</a>` : ''}</section></div>`);
  $('#line').onclick = () => { line++; $('.solve').innerHTML = ex(); if (line >= k.ex.lines.length) { $('#line').hidden = true; $('#hint').hidden = true; } };
  $('#try').onclick = () => { if (!inside) return begin('practice', practice(P, S().read, today, { scope: k.id, size: 6 })); S().session.met = true; S().read[k.id] ??= today; store.save(); Work(); };
  scrollTo(0, 0);
}

/* ── practice ── */
function Practice() {
  const read = S().read, K = known(P, read), due = dueNow(P, read, today).filter(k => P.skill[k.id].n), bad = S().log.filter(a => a.o !== 1 && gen[a.g]).slice(-40), pick = { scope: 'mixed', kind: '', size: '10' };
  const radio = (n, list) => `<div class="chips">${list.map(([v, t, off]) => `<label><input type="radio" name="${n}" value="${v}" ${pick[n] === v ? 'checked' : ''} ${off ? 'disabled' : ''}><span>${t}</span></label>`).join('')}</div>`;
  html(cover('Practice', K.length ? `Questions from the ${plural(K.length, 'topic')} you have met so far.${due.length ? ` ${plural(due.length, 'topic is', 'topics are')} due for review and will come first.` : ''}` : 'You have not met any topic yet. Start with mental arithmetic, or read a lesson first.') +
    `<div class="wrap body"><form id="f"><fieldset><legend>What</legend>${radio('scope', [['mixed', 'Everything so far'], ...(bad.length ? [['wrong', 'My mistakes']] : []), ...subjects.map(s => [s.id, s.short, s.id !== 'arithmetic' && !K.some(k => k.subject === s.id)])])}</fieldset>
    <fieldset><legend>Which kind</legend>${radio('kind', [['', 'Both'], ['quick', 'At sight'], ['long', 'With paper']])}</fieldset><fieldset><legend>How many</legend>${radio('size', [['5', '5'], ['10', '10'], ['20', '20'], ['40', '40']])}</fieldset>
    <div><button class="go">Start</button></div></form></div>`);
  $('#f').onsubmit = e => {
    e.preventDefault(); const d = new FormData(e.target), scope = d.get('scope'), kind = d.get('kind') || null, size = +d.get('size');
    if (scope !== 'wrong') return begin('practice', practice(P, read, today, { scope, kind, size }));
    const ids = [...new Set(bad.map(a => a.g).reverse())].filter(g => !kind || gen[g].kind === kind), use = ids.length ? ids : [...new Set(bad.map(a => a.g))];
    begin('practice', { items: mix(Array.from({ length: size }, (_, i) => item(use[i % use.length], 'mixed'))), lesson: null });
  };
  scrollTo(0, 0);
}

/* ── progress ── */
function Progress() {
  const s = S(), log = s.log, M = measure(P, log, today), notes = remarks(P, log, today), pat = patterns(log, today), from = Math.max(P.days[0]?.day ?? today, today - 120), row = run(active, today), some = P.days.length > 1;
  const rs = M.flatMap(m => m.days.filter(d => d.day >= from).map(d => d.r)), lo = Math.min(...rs), hi = Math.max(...rs), miss = log.filter(a => a.o !== 1 && gen[a.g]).slice(-8).reverse();
  const weeks = 16, monday = today - (new Date(today * 864e5).getUTCDay() + 6) % 7, by = new Map(active.map(d => [d.day, d]));
  const cells = Array.from({ length: weeks * 7 }, (_, i) => { const d = monday - (weeks - 1) * 7 + i, x = by.get(d); return `<i class="${d > today ? 'x' : x ? x.n >= 20 ? 'c' : x.n >= 8 ? 'b' : 'a' : ''}" title="${shortDate(d)}: ${x ? `${x.right} of ${x.n} right` : 'no questions'}"></i>`; }).join('');
  const total = P.days.reduce((t, d) => t + d.ms, 0), lately = [...by.keys()].filter(d => d > today - 28).length;
  const R = rounds(s.fast), min = best(R, 'all', 60), slow = slowest(stats(s.fast));
  const speed = `<section class="part"><h2>Speed</h2><p style="margin-bottom:12px">${R.length ? `${plural(R.length, 'round')} against the clock.${min ? ` Your best minute with everything: ${min.right} right, on ${shortDate(min.day)}.` : ''}${slow ? ` Furthest from its aim: <a href="#speed-${slow.t.id}">${esc(slow.t.name)}</a>.` : ''}` : 'No round against the clock yet.'}</p><a class="alt" href="#speed">${R.length ? 'Tricks and times' : 'Try one minute'}</a></section>`;
  html(cover(headline(P, log, today), log.length ? `${plural(P.all.n, 'question')} on ${plural(P.days.length, 'day')}, ${minutes(total)} of work.${row > 1 ? ` ${row} days in a row.` : ''}` : 'Answer a few questions and your report grows here: a rating for each subject, what is improving, and which mistakes repeat.') +
    `<div class="wrap body">${log.length ? `
    <div class="two"><section><h2>Overall, the average of all subjects</h2><div class="now"><strong>${Math.round(P.all.r)}</strong><span>${level(P.all.r)}</span></div>${some ? '<div class="chart" id="line"></div>' : '<p class="soft">The curve starts on your second day.</p>'}<div style="margin-top:34px"><h2>Days</h2><p class="soft" style="margin-bottom:12px">${lately} of the last 28. Darker means more questions.</p><div class="table"><div class="squares" role="img" aria-label="Practice on ${lately} of the last 28 days">${cells}</div></div></div></section>
      <section><h2 style="margin-bottom:10px">What stands out</h2>${notes.length ? `<ul>${[...notes.filter(x => x.kind !== 'good').slice(0, 2), ...notes.filter(x => x.kind === 'good').slice(0, 1)].map(remark).join('')}</ul>` : '<p>Not enough answers yet to say anything fair. Come back tomorrow.</p>'}</section></div>
    <section class="part"><h2>Subject by subject</h2><div class="table"><table><thead><tr><th>Subject</th><th>Rating</th><th class="opt">Level</th><th class="opt">Course</th><th>Change</th><th>Right</th><th class="opt">Pace</th><th></th></tr></thead><tbody>${M.map(m => `<tr><td>${m.name}</td>${m.n ? `<td>${m.sure ? Math.round(m.r) : '…'}</td><td class="opt">${m.sure ? m.level : 'measuring'}</td><td class="opt">${spark(m.days, from, today, lo, hi)}</td><td>${m.trend === null ? '<span class="soft">too early</span>' : `<span class="${m.real ? m.trend > 0 ? 'up' : 'down' : 'soft'}">${signed(m.trend)}</span>`}</td><td>${Math.round(m.right * 100)}%</td><td class="opt">${m.pace ? m.pace <= 1 ? 'in time' : `${m.pace.toFixed(1)} × slower` : '<span class="soft">–</span>'}</td>` : '<td colspan="6" class="soft">not started</td>'}<td>${m.n ? `<button type="button" class="link" data-go="${m.id}">Practise</button>` : ''}</td></tr>`).join('')}</tbody></table></div>
      <p class="soft" style="margin-top:12px">Change is over up to four weeks. A coloured number is larger than chance alone explains; a grey one is not. Right and pace cover the last 30 questions.</p></section>
    ${speed}
    <section class="pair"><div><h2>Mistakes that repeat</h2>${pat.length ? pat.slice(0, 6).map(p => `<details><summary><span>${esc(p.name)}</span><b style="margin-left:auto">${p.n} ×</b></summary><div><p>${esc(p.fix)}</p><p style="margin-top:8px">Mostly in <a href="#learn-${p.skill}">${esc(skill[p.skill].title)}</a>, last on ${shortDate(p.last)}.</p></div></details>`).join('') : '<p>None in the last four weeks.</p>'}</div>
      <div><h2>Your last mistakes</h2>${miss.length ? miss.map(wrong).join('') : '<p>None so far.</p>'}</div></section>` : `<div class="row"><a class="go" href="#today">Start today</a><button type="button" class="alt" id="demo">See an example report</button></div>${s.fast.length ? speed : ''}`}
    ${store.demo ? '' : `<section class="part save"><h2>Your record</h2><p>It is kept in this browser only. Save it as a file now and then: some phones clear a site that was not opened for a week, unless you add it to the home screen. To move it to another device, copy it here and add it there. Two records are joined, and nothing is counted twice.</p>
      <div class="row"><button type="button" class="alt" id="file">Save as a file</button><button type="button" class="alt" id="copy">Copy</button><button type="button" class="alt" id="add">Add a record</button><button type="button" class="alt" id="wipe">Delete everything</button><span id="told" role="status"></span></div>
      <div id="paste" hidden><label for="rec">Paste a record, or choose a file</label><textarea id="rec" spellcheck="false"></textarea><div class="row" style="margin-top:10px"><input type="file" id="up" accept=".json,application/json" aria-label="Record file"><button type="button" class="go" id="join">Add it</button></div></div>
      <label class="row" style="gap:10px"><input type="checkbox" id="hide" ${s.opts.hide ? 'checked' : ''} style="width:22px;height:22px;accent-color:var(--pen)">Hide the choices of long questions until I have an answer</label></section>`}</div>`);
  if (some) lineChart($('#line'), P.days, from, today);
  if ($('#demo')) $('#demo').onclick = seeDemo;
  wireGo(); if (!store.demo) record(); scrollTo(0, 0);
}
function record() {
  const told = t => { $('#told').textContent = t; };
  $('#file').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([store.text()], { type: 'application/json' })); a.download = `longhand-${new Date(today * 864e5).toISOString().slice(0, 10)}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4); };
  $('#copy').onclick = () => navigator.clipboard.writeText(store.text()).then(() => told('Copied.'), () => told('This browser does not allow copying. Save it as a file.'));
  $('#add').onclick = () => { $('#paste').hidden = !$('#paste').hidden; if (!$('#paste').hidden) $('#rec').focus(); };
  $('#up').onchange = async e => { const f = e.target.files[0]; if (f) $('#rec').value = await f.text(); };
  $('#join').onclick = () => { let x = null; try { x = store.clean(JSON.parse($('#rec').value)); } catch { /* told below */ } if (!x) return told('This is not a Longhand record.'); const n = S().log.length; store.take(x); draw(); $('#told').textContent = `${plural(S().log.length - n, 'answer')} added.`; };
  let sure = false; $('#wipe').onclick = e => { if (!sure) { sure = true; e.target.textContent = 'Really delete? This cannot be undone'; setTimeout(() => { if (e.target.isConnected) { sure = false; e.target.textContent = 'Delete everything'; } }, 5000); return; } store.reset(); go('today'); };
  $('#hide').onchange = e => { S().opts.hide = e.target.checked; store.save(); };
}

/* ── appearance ── */
const D = document.documentElement, looks = $('#looks'), mark = () => $$('[data-look]').forEach(b => b.setAttribute('aria-pressed', b.dataset.look === D.dataset.theme));
$('#palette').onclick = () => { looks.hidden = !looks.hidden; $('#palette').setAttribute('aria-expanded', !looks.hidden); mark(); };
$$('[data-look]').forEach(b => { b.onclick = () => { D.dataset.theme = b.dataset.look; try { localStorage.setItem('theme', b.dataset.look); } catch { /* only for this visit */ } looks.hidden = true; $('#palette').setAttribute('aria-expanded', false); $('#palette').focus(); }; });
document.addEventListener('click', e => { if (!e.target.closest('.look')) looks.hidden = true; });
document.addEventListener('keydown', e => { if (e.key === 'Escape') looks.hidden = true; });

/* ── start ── */
store.load(); refresh();
addEventListener('hashchange', () => { if (location.hash !== '#work') ask = null; draw(); });
/* another tab answered something */
addEventListener('storage', e => { if (e.key === 'longhand' && !store.demo) { store.load(); if (location.hash !== '#work') draw(); } });
/* the day changes while the page stays open */
document.addEventListener('visibilitychange', () => { if (!document.hidden && dayOf() !== today && location.hash !== '#work' && location.hash !== '#result') draw(); });
draw();
/* ask the browser not to clear the record when space runs short */
if (S().log.length) navigator.storage?.persist?.().catch(() => {});
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && !/claude/.test(location.hostname)) navigator.serviceWorker.register('sw.js').catch(() => { /* works online only */ });
