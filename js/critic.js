/* The critic reads the log and says what it sees. Every remark carries the numbers it rests on,
   and none is made on too little evidence. */
import { gen, skill, skills, subjects, subjectOf, skillOf, mistakes } from '../content/index.js';
import { ENOUGH, ratingAt, level } from './rating.js';

const weeks = n => n <= 1 ? 'a week' : `${['', '', 'two', 'three', 'four'][n]} weeks`;
const pc = x => Math.round(100 * x) + '%';
/* A rating wanders by chance even when nothing changes. Measured on simulated learners, the standard deviation of its
   movement over k answers is about 9.3 √k, and at most 60. Only twice that counts as a change. */
export const noise = k => 2 * Math.min(60, 9.3 * Math.sqrt(k));
const GAP = 100;                 /* between the strongest and the weakest subject, before we name them */
const WEEKS = 4;

export function measure(P, log, today) {
  const by = Object.fromEntries(subjects.map(s => [s.id, []]));
  for (const a of log) if (gen[a.g]) by[skillOf[a.g].subject].push(a);
  return subjects.map(s => {
    const R = P.subject[s.id], a = by[s.id], late = a.slice(-30), quick = late.filter(x => gen[x.g].kind === 'quick' && x.o === 1 && !x.z);
    /* The first 20 answers only find the level. Compare with four weeks ago, or with the first day after those 20. */
    const start = a[20]?.day, from = start === undefined ? null : Math.max(start, today - 7 * WEEKS), since = from === null ? 0 : a.filter(x => x.day > from).length;
    const then = from === null ? null : ratingAt(R.days, from), trend = since >= 10 && today - from >= 7 ? R.r - then : null;
    return { id: s.id, name: s.name, r: R.r, n: R.n, sure: R.n >= ENOUGH, level: level(R.r), last: R.last ?? null, days: R.days,
      right: late.length ? late.filter(x => x.o === 1).length / late.length : null, of: late.length,
      /* 1 means exactly the time to aim for, 2 twice as long */
      pace: quick.length >= 5 ? quick.map(x => x.ms / 1000 / gen[x.g].t).sort((x, y) => x - y)[quick.length >> 1] : null,
      trend, span: from === null ? 0 : Math.round((today - from) / 7), real: trend !== null && Math.abs(trend) > noise(since) };
  });
}

/* Mistakes of the last four weeks, the most frequent first */
export function patterns(log, today) {
  const m = {};
  for (const a of log) if (a.o === 0 && a.m && a.day > today - 28 && gen[a.g]) { const x = m[a.m] ??= { id: a.m, n: 0, last: 0, skills: {} }; x.n++; x.last = Math.max(x.last, a.day); const k = skillOf[a.g].id; x.skills[k] = (x.skills[k] || 0) + 1; }
  return Object.values(m).map(x => ({ ...x, name: mistakes[x.id][0], fix: mistakes[x.id][1], skill: Object.entries(x.skills).sort((a, b) => b[1] - a[1])[0][0] })).sort((a, b) => b.n - a.n || b.last - a.last);
}

/* The remarks, the most useful first: { kind: good | work | habit, text, why, go: a skill or subject to practise } */
export function remarks(P, log, today) {
  const M = measure(P, log, today), sure = M.filter(s => s.sure), out = [], add = (w, kind, text, why, go, act = 'Practise') => out.push({ w, kind, text, why, go, act });
  if (!sure.length) return out;

  for (const p of patterns(log, today).filter(p => p.n >= 3 && !['slip', 'recall', 'concept'].includes(p.id)).slice(0, 2)) add(90 + p.n, 'work', `${p.name}: ${p.n} times in four weeks.`, `Mostly in “${skill[p.skill].title}”. ${p.fix}`, p.skill);

  const down = sure.filter(s => s.real && s.trend < 0).sort((a, b) => a.trend - b.trend)[0];
  if (down) add(88, 'work', `${down.name} is slipping.`, `${Math.round(-down.trend)} points down in ${weeks(down.span)}, now at ${Math.round(down.r)}.`, down.id);
  const up = sure.filter(s => s.real && s.trend > 0).sort((a, b) => b.trend - a.trend)[0];
  if (up) add(80, 'good', `${up.name} is getting better.`, `${Math.round(up.trend)} points up in ${weeks(up.span)}, now at ${Math.round(up.r)}.`);

  if (sure.length > 2) {
    const o = [...sure].sort((a, b) => a.r - b.r), low = o[0], high = o.at(-1);
    if (high.r - low.r > GAP) {
      if (low !== down) add(85, 'work', `${low.name} is your weakest subject.`, `Rated ${Math.round(low.r)}, with ${pc(low.right)} of the last ${low.of} right. ${high.name} stands at ${Math.round(high.r)}.`, low.id);
      if (high !== up) add(60, 'good', `${high.name} is your strongest subject.`, `Rated ${Math.round(high.r)}, with ${pc(high.right)} of the last ${high.of} right.`);
    }
  }

  const late = log.slice(-60).filter(a => gen[a.g] && !a.z), fast = late.filter(a => a.o !== 1 && a.o !== -1 && a.ms / 1000 < gen[a.g].t * .5), wrong = late.filter(a => a.o === 0);
  if (wrong.length >= 6 && fast.length / wrong.length > .5) add(84, 'habit', 'You answer too fast when you are wrong.', `${fast.length} of your last ${wrong.length} wrong answers took less than half the time to aim for. Check the size and the sign first.`);

  const slow = sure.filter(s => s.pace > 1.6 && s.right >= .75).sort((a, b) => b.pace - a.pace)[0];
  if (slow) add(70, 'habit', `${slow.name}: right, but slow.`, `You need ${slow.pace.toFixed(1)} times the time to aim for. The method is there. Short daily rounds make it automatic.`, slow.id);

  const dk = late.filter(a => a.o === -1).length;
  if (late.length >= 30 && dk / late.length > .25) add(72, 'habit', 'Many questions are still new to you.', `You chose “I don’t know” ${dk} times in the last ${late.length}. That is honest and useful. Take one lesson a day, and it will drop.`);

  const left = M.filter(s => s.n && today - s.last >= 10).sort((a, b) => a.last - b.last)[0];
  if (left) add(75, 'work', `${left.name} has had a long rest.`, `The last question was ${today - left.last} days ago.`, left.id);

  return out.sort((a, b) => b.w - a.w);
}

/* One sentence for the top of the report */
export function headline(P, log, today) {
  const M = measure(P, log, today), sure = M.filter(s => s.sure).sort((a, b) => b.r - a.r);
  if (!log.length) return 'Nothing to report yet';
  if (sure.length < 2) return 'Still getting to know you';
  const hi = sure[0], lo = sure.at(-1), low = n => /^(Many|Mental)/.test(n) ? n[0].toLowerCase() + n.slice(1) : n.toLowerCase().replace('of ai', 'of AI');
  if (hi.r - lo.r < GAP) return 'Even across the board';
  return `Strong in ${low(hi.name)}, weak in ${low(lo.name)}`;
}
export { subjectOf };
