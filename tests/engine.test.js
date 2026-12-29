import test from 'node:test';
import assert from 'node:assert/strict';
import { gen, skills, skill, path, build, skillOf, subjects } from '../content/index.js';
import { rng } from '../content/kit.js';
import { replay, chance, change, step, dayOf, GAPS, run, marks } from '../js/rating.js';
import { daily, practice, known, nextLesson, checkStart, checkNext } from '../js/session.js';
import { remarks, patterns, measure, headline } from '../js/critic.js';
import { clean, merge } from '../js/store.js';
import { example } from '../js/demo.js';

const ids = Object.keys(gen), ans = (g, o, day, more) => ({ t: day * 864e5, day, g, s: 1, o, ms: 1000, ...more });

test('the rating finds the true level of a simulated learner', () => {
  for (const able of [850, 1000, 1200, 1400]) {
    const r = rng(able), end = [];
    for (let i = 0; i < 40; i++) {
      let x = 1000; const late = [];
      for (let n = 0; n < 400; n++) { const g = gen[r.pick(ids)]; x += change(x, n, { o: r.f() < chance(able, g.d) ? 1 : 0, ms: 0 }, g); if (n > 200) late.push(x); }
      end.push(late.reduce((a, b) => a + b) / late.length);
    }
    const mean = end.reduce((a, b) => a + b) / end.length;
    assert.ok(Math.abs(mean - able) < 25, `${able} was measured as ${mean.toFixed(0)}`);
  }
});
test('"I do not know" costs what a blind guess costs on average, and a right answer never costs anything', () => {
  for (const g of Object.values(gen)) for (const r of [700, 1000, 1500]) {
    const guess = .25 * change(r, 9, { o: 1, ms: 0 }, g) + .75 * change(r, 9, { o: 0, ms: 0 }, g);
    assert.ok(Math.abs(guess - change(r, 9, { o: -1, ms: 0 }, g)) < 1e-9);
    assert.ok(change(r, 9, { o: 1, ms: 1e7 }, g) >= 0);
  }
  assert.equal(marks({ o: 1, ms: gen['mul-split'].t * 1000 }, gen['mul-split']), 1);
  assert.ok(step(0) > step(50));
});
test('a skill comes back later each time it goes well, and tomorrow when it does not', () => {
  let log = [ans('pct-of', 1, 100)], s = () => replay(log).skill.percent;
  assert.equal(s().due, 101);
  log.push(ans('pct-of', 1, 100)); assert.equal(s().due, 101, 'twice on one day counts once');
  log.push(ans('pct-of', 1, 101)); assert.equal(s().due, 104);
  log.push(ans('pct-of', 1, 104)); assert.equal(s().due, 111);
  log.push(ans('pct-of', 0, 111)); assert.equal(s().due, 112); assert.equal(s().step, 1);
  for (let i = 0; i < 9; i++) log.push(ans('pct-of', 1, s().due)); assert.equal(s().step, GAPS.length);
});
test('the day is counted on the clock of the device', () => {
  const late = new Date(2026, 11, 29, 23, 59).getTime(), early = new Date(2026, 11, 30, 0, 1).getTime();
  assert.equal(dayOf(early) - dayOf(late), 1);
  assert.equal(run([{ day: 5 }, { day: 6 }, { day: 7 }], 8), 3); assert.equal(run([{ day: 5 }], 8), 0);
});
test('a day has the size you chose, a lesson, and no question twice', () => {
  for (const size of [8, 12, 20]) for (let i = 1; i <= 60; i++) {
    const r = rng(i), log = [], read = {};
    for (let day = 0; day < i % 12 * 5; day++) { const d = daily(replay(log), read, day, size, r.f); if (d.lesson) read[d.lesson] = day; for (const x of d.items) log.push(ans(x.g, r.f() < .7 ? 1 : 0, day)); }
    const P = replay(log), d = daily(P, read, 99, size, r.f);
    assert.equal(d.items.length, size);
    if (size < 20) assert.ok(new Set(d.items.map(x => x.g)).size >= size - 1, d.items.map(x => x.g).join(' '));
    const ok = new Set([...known(P, read).map(k => k.id), ...subjects[0].skills.map(k => k.id), d.lesson]);
    for (const x of d.items) assert.ok(ok.has(skillOf[x.g].id), `${x.g} was never taught`);
    for (const x of d.items.filter(x => x.part === 'lesson')) assert.equal(skillOf[x.g].id, d.lesson);
  }
});
test('one lesson a day covers the whole path', () => {
  const read = {}, P = replay([]); let n = 0;
  for (let k; (k = nextLesson(P, read)); n++) read[k.id] = n;
  assert.equal(n, skills.length); assert.equal(path[0].id, 'multiply');
  assert.equal(daily(P, read, 0, 12).lesson, null); assert.equal(daily(P, read, 0, 12).items.length, 12);
});
test('practice keeps to what you chose', () => {
  const P = replay([]);
  for (const x of practice(P, {}, 0, { scope: 'eigen', size: 5 }).items) assert.equal(skillOf[x.g].id, 'eigen');
  for (const x of practice(P, { bayes: 1, counting: 1 }, 0, { scope: 'probability', size: 10 }).items) assert.ok(['bayes', 'counting'].includes(skillOf[x.g].id));
  for (const x of practice(P, { eigen: 1, percent: 1 }, 0, { kind: 'long', size: 4 }).items) assert.equal(gen[x.g].kind, 'long');
});
test('the first check asks two questions for each subject', () => {
  const s = checkStart(); assert.equal(s.length, 8);
  for (const x of s) for (const ok of [true, false]) { const y = checkNext(x.g, ok); assert.equal(skillOf[y.g].subject, skillOf[x.g].subject); assert.ok(ok ? gen[y.g].d > gen[x.g].d : gen[y.g].d < gen[x.g].d, `${x.g} ${y.g}`); assert.equal(checkNext(y.g, ok), null); }
});
test('the critic is silent without evidence, and names a repeated mistake', () => {
  assert.deepEqual(remarks(replay([]), [], 10), []);
  const log = Array.from({ length: 8 }, (_, i) => ans('chain-power', i < 4 ? 0 : 1, 90 + i, i < 4 ? { m: 'inner' } : {}));
  const r = remarks(replay(log), log, 100);
  assert.match(r[0].text, /Forgot the inner derivative: 4 times/); assert.equal(r[0].go, 'chain-rule');
  assert.equal(patterns(log, 200).length, 0, 'old mistakes are forgiven');
});
test('a learner who does not change is rarely told of a change', () => {
  let said = 0, all = 0;
  for (let i = 0; i < 60; i++) {
    const r = rng(i + 1), log = [], able = r.int(850, 1250);
    for (let day = 0; day < 70; day++) for (let j = 0; j < 12; j++) { const g = r.pick(ids); log.push(ans(g, r.f() < chance(able, gen[g].d) ? 1 : 0, day)); }
    for (const m of measure(replay(log), log, 70)) { all++; if (m.real) said++; }
  }
  assert.ok(said / all < .07, `${said} of ${all}`);
});
test('the example learner gives a full report', () => {
  const x = example(20000), P = replay(x.log), r = remarks(P, x.log, 20000);
  assert.ok(x.log.length > 300 && r.length >= 3 && r.some(x => x.kind === 'good') && r.some(x => x.kind === 'work'));
  assert.ok(measure(P, x.log, 20000).every(s => s.n)); assert.match(headline(P, x.log, 20000), /Strong in/);
  for (const a of r) assert.ok(!a.go || skill[a.go] || subjects.some(s => s.id === a.go));
});
test('records from two devices become one, and damaged ones are refused', () => {
  const a = { v: 1, log: [ans('pct-of', 1, 1), ans('pct-of', 0, 3, { m: 'place' })], read: { percent: 2 }, opts: {} }, b = { v: 1, log: [ans('pct-of', 1, 1), ans('mul-split', 1, 2)], read: { percent: 1 }, opts: {} };
  const m = merge(clean(a), clean(b)); assert.deepEqual(m.log.map(x => x.day), [1, 2, 3]); assert.equal(m.read.percent, 1);
  assert.equal(clean(null), null); assert.equal(clean({ v: 1 }), null);
  assert.equal(clean({ v: 1, log: [{ g: '<img>' }, 7, null] }).log.length, 0);
});
