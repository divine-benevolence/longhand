import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { subjectOf, build, mistakes } from '../content/index.js';
import truth from './truth.js';
import { value, inner } from './tex.js';
const katex = createRequire(import.meta.url)('../vendor/katex/katex.min.js');

/* SEEDS=2000 npm test checks more questions of each kind */
const SEEDS = +process.env.SEEDS || 300;
export const seeds = n => Array.from({ length: n }, (_, i) => (i + 1) * 7919);
const near = (a, b) => Math.abs(a - b) <= 1e-4 * Math.max(1, Math.abs(a), Math.abs(b));
export const check = (text, where) => {
  const parts = text.split('$');
  assert.ok(parts.length % 2, `${where}: a dollar sign is missing in: ${text}`);
  parts.forEach((t, i) => { if (i % 2) try { katex.renderToString(t, { throwOnError: true, strict: false }); } catch (e) { assert.fail(`${where}: ${e.message}`); } else assert.ok(!/\\[a-z]|[{}^]/.test(t.replace(/\{,\}/g, ',')), `${where}: a formula outside dollar signs in: ${text}`); });
};

export default id => test(`${subjectOf[id].name}: every question is well formed and its answer is right`, () => {
  const s = subjectOf[id];
  for (const k of s.skills) for (const g of k.gens) {
    assert.ok(g.d >= 700 && g.d <= 1600 && g.t >= 5 && g.t <= 120, g.id);
    for (const seed of seeds(SEEDS)) {
      const q = build(g.id, seed), where = `${g.id}, seed ${seed}`, right = q.opts.find(o => o.ok), show = `${where}: ${q.q} -> ${right.h}`;
      assert.ok(q.tries <= 20, `${where}: ${q.tries} tries`);
      assert.equal(q.opts.length, 4); assert.equal(new Set(q.opts.map(o => o.h)).size, 4, where); assert.equal(q.opts.filter(o => o.ok).length, 1);
      for (const o of q.opts) if (!o.ok) assert.ok(mistakes[o.tag], `${where}: no mistake called ${o.tag}`);
      for (const t of [q.q, ...q.opts.map(o => o.h), ...q.why]) { assert.ok(!/undefined|NaN|Infinity|\[object/.test(t), `${where}: ${t}`); if (seed <= 40 * 7919) check(t, where); }

      /* no wrong choice may have the value of the right one, however it is written */
      const V = [1.37, 2.11].map(x => ({ x, t: x / 3, C: 0 })), read = h => { const t = inner(h), z = /What (is the )?shape/.test(q.q) && t && t.split(' \\times '); if (z) return [z[0] * 1000 + +z[1], 0].map((v, i, a) => a[0]); return t && V.map(e => value(t, e)); }, R = read(right.h);
      if (R && R[0] !== null) for (const o of q.opts) if (!o.ok) { const W = read(o.h); if (W && W[0] !== null) assert.ok(!W.every((w, i) => Math.abs(w - R[i]) <= 1e-9 * Math.max(Math.abs(w), Math.abs(R[i]))), `${show} but ${o.h} is the same`); }

      if (q.fixed) continue;
      assert.ok(truth[g.id], `${g.id} has no second way to its answer in tests/truth.js`);
      const T = truth[g.id](q.p);
      if (typeof T === 'number') {
        assert.ok(near(q.val ?? R?.[0], T), `${show}, but the second way gives ${T}`);
        /* what is shown has to say the same as what was computed */
        if (R && R[0] !== null && !q.near && !/GB|GiB|MiB|ms|\\pm/.test(right.h)) assert.ok(near(R[0], T), `${show} is shown, but the second way gives ${T}`);
      } else if ('ok' in T) assert.ok(T.ok, show);
      else if ('within' in T) assert.ok(Math.abs(q.val / T.within - 1) < T.by, show);
      else if ('closest' in T) { const d = o => Math.abs(value(inner(o.h) ?? o.h) - T.closest); assert.ok(Number.isFinite(d(right)), show); for (const o of q.opts) if (!o.ok) assert.ok(d(right) < d(o), `${show}, but ${o.h} is closer to ${T.closest}`); }
      else for (const x of [.7, 1.3, 1.9]) {
        const A = y => value(inner(right.h), { x: y, t: y, C: 0 });
        assert.notEqual(A(x), null, `${show}: the test cannot read this`);
        const want = T.f ? T.f(x) : T.slope(x), got = T.f ? A(x) : (A(x + 1e-5) - A(x - 1e-5)) / 2e-5;
        assert.ok(near(got, want) || Math.abs(got / want - 1) < 1e-4, `${show}: at ${x} it gives ${got}, but it should be ${want}`);
      }
      if (q.others) for (const v of q.others) { const [[a, b], [c, d]] = q.p.M, w = [a * v[0] + b * v[1], c * v[0] + d * v[1]]; assert.notEqual(w[0] * v[1], w[1] * v[0], `${show}, but ${v} is one too`); }
    }
  }
});
