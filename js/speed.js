/* Speed: which question comes next, and what the times say.
   Each answer in S.fast: { t: time, day, k: trick, s: seed, o: 1 right at the first try | 0 not, ms, r: start of the round,
                            len: seconds of the round, 0 for a drill, set: what was asked } */
import { trick, tricks, groups, inGroup } from '../content/speed.js';
import { rng } from '../content/kit.js';

export const LENGTHS = [60, 120, 300];
export const make = (k, s) => { const t = trick[k], n = t.pick(rng(s)); return { k, s, n, ...t.ask(...n) }; };
const median = a => { a = [...a].sort((x, y) => x - y); const h = a.length >> 1; return a.length ? a.length % 2 ? a[h] : (a[h - 1] + a[h]) / 2 : null; };

/* The last dozen answers of each trick. A judgement needs five. */
export function stats(fast) {
  const by = Object.fromEntries(tricks.map(t => [t.id, []]));
  for (const a of fast) by[a.k]?.push(a);
  return Object.fromEntries(tricks.map(t => {
    const all = by[t.id], late = all.slice(-12), good = late.filter(a => a.o), s = median(good.map(a => a.ms / 1000)), share = late.length ? good.length / late.length : 0;
    const early = all.slice(0, 10).filter(a => a.o), then = all.length >= 22 && early.length >= 5 ? median(early.map(a => a.ms / 1000)) : null;
    return [t.id, { n: all.length, share, s, then, state: all.length < 5 ? 'new' : share < .8 || s === null ? 'unsure' : s > 1.5 * t.aim ? 'slow' : s > t.aim ? 'close' : 'fast' }];
  }));
}
export const words = { new: 'not measured', unsure: 'not sure yet', slow: 'slow', close: 'almost there', fast: 'fast' };

/* Rounds against the clock */
export function rounds(fast) {
  const m = new Map();
  for (const a of fast) if (a.len) { let x = m.get(a.r); if (!x) m.set(a.r, x = { r: a.r, day: a.day, len: a.len, set: a.set, n: 0, right: 0 }); x.n++; if (a.o) x.right++; }
  return [...m.values()].map(x => ({ ...x, rate: x.right * 60 / x.len })).sort((a, b) => a.r - b.r);
}
export const best = (R, set, len) => R.filter(x => x.set === set && x.len === len).reduce((b, x) => x.right > (b?.right ?? -1) ? x : b, null);
/* The best round with everything on each day, in right answers per minute */
export function course(R) { const d = new Map(); for (const x of R) if (x.set === 'all') d.set(x.day, Math.max(x.rate, d.get(x.day) ?? 0)); return [...d].map(([day, r]) => ({ day, r })); }

/* What a set contains. "weak" is what is slow or shaky, and what was never tried. The others stay the same for everybody
   and at any time, so that their scores can be compared. */
export const sets = [['all', 'Everything'], ...groups, ['weak', 'My slow ones']];
export function members(set, st) {
  if (trick[set]) return [trick[set]];
  if (set === 'weak') { const w = tricks.filter(t => ['slow', 'unsure'].includes(st[t.id].state)), c = [...w, ...tricks.filter(t => st[t.id].state === 'close').sort((a, b) => st[b.id].s / b.aim - st[a.id].s / a.aim), ...tricks.filter(t => st[t.id].state === 'new')]; return w.length >= 3 ? w : (c.length ? c : tricks).slice(0, 4); }
  return groups.some(g => g[0] === set) ? inGroup(set) : tricks;
}
export function next(list, last, rnd = Math.random) {
  const c = list.length > 1 ? list.filter(t => t.id !== last?.k) : list;
  for (let i = 0; ; i++) { const q = make(c[Math.floor(rnd() * c.length)].id, Math.floor(rnd() * 2 ** 31)); if (q.q !== last?.q || i > 20) return q; }
}
/* The trick to work on: the one furthest from its aim */
export const slowest = st => tricks.filter(t => st[t.id].n >= 5 && st[t.id].state !== 'fast').map(t => ({ t, ...st[t.id], away: st[t.id].state === 'unsure' ? 9 : st[t.id].s / t.aim })).sort((a, b) => b.away - a.away)[0] || null;
