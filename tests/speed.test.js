import test from 'node:test';
import assert from 'node:assert/strict';
import { tricks, trick, tips, squares, groups } from '../content/speed.js';
import { rng } from '../content/kit.js';
import { make, stats, rounds, best, members, next, slowest, course } from '../js/speed.js';
import { clean, merge } from '../js/store.js';
import { check } from './answers.js';
import { value } from './tex.js';

const N = +process.env.SEEDS || 300;
/* The question is read as it stands on the screen and worked out by the small calculator in tex.js */
const read = s => value(s.replace(/(\S+)\\%\\ \\text\{of\}\\ (\S+)/g, '$1 \\times $2 \\div 100'));

test('every trick is complete', () => {
  assert.equal(new Set(tricks.map(t => t.id)).size, tricks.length);
  for (const t of tricks) { assert.ok(t.name && t.how && t.why && t.aim > 2 && groups.some(g => g[0] === t.group), t.id); check(t.how, t.id); check(t.why, t.id); }
  assert.ok(tips.length >= 6); for (const [n, s] of squares) assert.equal(s, n * n);
});
test('every answer is right, and so is every line of the working', () => {
  for (const t of tricks) {
    const ask = [t.ask(...t.ex), ...Array.from({ length: N }, (_, i) => make(t.id, (i + 1) * 7919))];
    for (const x of ask) {
      const where = `${t.id}: ${x.q}`;
      assert.ok(Number.isInteger(x.a) && x.a >= 0, where);
      assert.ok(Math.abs(read(x.q) - x.a) < 1e-9, `${where} is ${read(x.q)}, not ${x.a}`);
      assert.ok(x.steps.length >= 1); check(`$${x.q}$`, where);
      for (const [f, note = ""] of x.steps) {
        check(`$${f}$`, where); const p = f.split('=');
        assert.ok(p.length >= 2, `${where}: ${f}`);
        for (const y of p) { const v = read(y.trim()); assert.ok(v !== null && Math.abs(v - read(p[0].trim())) < 1e-9, `${where}: ${f} is not true`); }
        assert.ok(!/undefined|NaN/.test(f + note), where);
      }
      const end = x.steps.at(-1)[0].split('=').at(-1).trim(); assert.equal(read(end), x.a, `${where}: the working ends at ${end}`);
    }
  }
});
test('the same seed gives the same question, and no two in a row are equal', () => {
  assert.deepEqual(make('teens', 5), make('teens', 5));
  const r = rng(3); let last; for (let i = 0; i < 500; i++) { const q = next(i % 2 ? tricks : [trick['square-five']], last, r.f); assert.notEqual(q.q, last?.q); last = q; }
});
const a = (k, o, s, more) => ({ t: Math.round(s * 1000), day: 1, k, s: 1, o, ms: s * 1000, r: 1, len: 60, set: 'all', ...more });
test('times are judged against the aim, and only with enough answers', () => {
  const m = (n, o, s) => stats(Array.from({ length: n }, () => a('teens', o, s))).teens.state;
  assert.equal(m(4, 1, 3), 'new'); assert.equal(m(5, 1, 5), 'fast'); assert.equal(m(5, 1, 8), 'close'); assert.equal(m(5, 1, 12), 'slow'); assert.equal(m(5, 0, 3), 'unsure');
  const f = [...Array.from({ length: 12 }, () => a('teens', 1, 20)), ...Array.from({ length: 12 }, () => a('teens', 1, 6))], s = stats(f).teens;
  assert.equal(s.then, 20); assert.equal(s.s, 6);
  assert.equal(slowest(stats([])), null); assert.equal(slowest(stats(Array(6).fill(a('teens', 1, 12)))).t.id, 'teens');
});
test('rounds count what was right at the first try, and drills are no rounds', () => {
  const R = rounds([a('teens', 1, 3), a('teens', 0, 3), a('teens', 1, 3), a('teens', 1, 3, { r: 2, len: 120 }), a('teens', 1, 3, { r: 3, len: 0 })]);
  assert.equal(R.length, 2); assert.equal(R[0].right, 2); assert.equal(R[1].rate, .5);
  assert.equal(best(R, 'all', 60).r, 1); assert.equal(best(R, 'all', 300), null); assert.equal(course(R)[0].r, 2);
});
test('a set is never empty', () => {
  for (const f of [[], Array(9).fill(a('teens', 1, 30)), tricks.flatMap(t => Array(6).fill(a(t.id, 1, 1)))]) for (const s of ['all', 'weak', 'add', 'times', 'squares', 'divide', 'teens', 'nonsense']) assert.ok(members(s, stats(f)).length, s);
});
test('speed answers are kept, joined once, and refused when damaged; old records still open', () => {
  const x = clean({ v: 1, log: [], fast: [a('teens', 1, 3), { k: '<b>' }, null, a('teens', 1, 4, { len: 7 })] });
  assert.equal(x.fast.length, 1); assert.equal(merge(x, clean({ v: 1, log: [], fast: [a('teens', 1, 3), a('teens', 1, 5)] })).fast.length, 2);
  assert.deepEqual(clean({ v: 1, log: [] }).fast, []);
});
