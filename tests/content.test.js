import test from 'node:test';
import assert from 'node:assert/strict';
import { subjects, skills, gen, build, path, chapter } from '../content/index.js';
import truth from './truth.js';
import { check, seeds } from './answers.js';

test('ids are unique and every lesson is complete', () => {
  assert.equal(Object.keys(gen).length, skills.reduce((n, k) => n + k.gens.length, 0), 'two question makers share an id');
  assert.equal(new Set(skills.map(k => k.id)).size, skills.length);
  assert.equal(path.length, skills.length);
  for (const k of skills) {
    assert.ok(k.title && k.idea && k.rule && k.trick && k.trap && k.ex.q && k.ex.lines.length > 1 && k.gens.length > 1, k.id);
    if (k.see) assert.ok(chapter(k.see), `${k.id}: no chapter ${k.see}`);
    for (const t of [k.idea, k.trick, k.trap, k.ex.q, `$${k.rule}$`, ...k.ex.lines.flatMap(([f, n]) => [`$${f}$`, n])]) check(t, k.id);
  }
});

test('every subject has quick questions and long ones', () => {
  for (const s of subjects) for (const kind of ['quick', 'long']) assert.ok(s.skills.some(k => k.gens.some(g => g.kind === kind)), `${s.id}: ${kind}`);
});

test('the second ways belong to questions that exist', () => { for (const id in truth) assert.ok(gen[id], id); });
test('the right answer does not prefer a place', () => {
  const n = [0, 0, 0, 0]; let all = 0;
  for (const id in gen) for (const s of seeds(60)) { n[build(id, s).opts.findIndex(o => o.ok)]++; all++; }
  for (const c of n) assert.ok(Math.abs(c / all - .25) < .02, n.join(' '));
});
