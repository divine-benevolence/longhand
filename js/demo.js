/* An invented learner for the example: seven weeks of answers, made by the same rules as real ones. Never saved. */
import { gen, skillOf, build, path } from '../content/index.js';
import { rng } from '../content/kit.js';
import { replay, chance, dayOf } from './rating.js';
import { tricks } from '../content/speed.js';
import { daily, checkStart, checkNext } from './session.js';

export function example(today = dayOf(), weeks = 7) {
  const r = rng(20), log = [], fast = [], read = {}, level = { arithmetic: 1080, algebra: 1120, calculus: 1000, linear: 1120, multivariable: 900, probability: 860, statistics: 850, ai: 1080 };
  const gain = { arithmetic: 4, algebra: 3, calculus: 13, linear: 5, multivariable: 3, probability: 1, statistics: 2, ai: 4 };
  const answer = (x, day, i, z) => {
    const q = build(x.g, x.s), k = skillOf[x.g], able = level[k.subject] + (q.fixed ? 30 : 0), g = gen[x.g], ok = r.f() < chance(able, g.d);
    const wrong = q.opts.filter(o => !o.ok), w = wrong.find(o => ['inner', 'base-rate', 'replace', 'var-minus'].includes(o.tag)) && r.f() < .6 ? wrong.find(o => ['inner', 'base-rate', 'replace', 'var-minus'].includes(o.tag)) : r.pick(wrong);
    const dk = !ok && r.f() < .2;
    log.push({ t: day * 864e5 + 7 * 36e5 + i * 6e4, day, g: x.g, s: x.s, o: ok ? 1 : dk ? -1 : 0, ms: Math.round(1000 * g.t * (k.subject === 'linear' ? 1.3 : .5) * (.6 + 1.1 * r.f())), ...(!ok && !dk && { m: w.tag }), ...(z && { z: 1 }) });
    return ok;
  };
  const first = today - weeks * 7;
  let i = 0;
  for (const x of checkStart().map((x, j) => ({ ...x, s: 100 + j }))) { const y = checkNext(x.g, answer(x, first, i++, true)); answer({ ...y, s: 200 + i }, first, i++, true); }
  for (let day = first; day < today; day++) {
    if (r.f() < .24) continue;
    const s = daily(replay(log), read, day, 12, r.f);
    if (s.lesson) read[s.lesson] = day;
    s.items.forEach((x, j) => answer(x, day, 20 + j));
    if (day > first + 9 && r.f() < .6) {                       /* a minute of speed, getting faster by and by */
      const at = day * 864e5 + 8 * 36e5, more = 1.75 - .75 * (day - first) / (weeks * 7);
      for (let ms = 0; ;) { const t = r.pick(tricks), x = 1000 * t.aim * more * (t.id === 'crosswise' ? 1.5 : 1) * (.55 + .8 * r.f()); ms += x; if (ms > 6e4) break; const s = r.int(1, 1e9); fast.push({ t: at + Math.round(ms), day, k: t.id, s, o: r.f() < .9 ? 1 : 0, ms: Math.round(x), r: at, len: 60, set: 'all' }); }
    }
    for (const k in level) level[k] += gain[k] * (.4 + r.f());
  }
  return { v: 1, log, fast, read, opts: { size: 12, hide: true }, session: null, checked: true };
}
export { path };
