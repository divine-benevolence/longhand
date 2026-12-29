/* The curriculum: eight subjects, their lessons in order, and how a seed becomes a question. */
import { rng, num, tidy } from './kit.js';
import mistakes from './mistakes.js';
import { map } from './map.js';
import arithmetic from './arithmetic.js';
import algebra from './algebra.js';
import calculus from './calculus.js';
import linear from './linear.js';
import multivariable from './multivariable.js';
import probability from './probability.js';
import statistics from './statistics.js';
import ai from './ai.js';

export { mistakes };
export const subjects = [
  { id: 'arithmetic', name: 'Mental arithmetic', short: 'Arithmetic', skills: arithmetic },
  { id: 'algebra', name: 'Algebra', short: 'Algebra', skills: algebra },
  { id: 'calculus', name: 'Calculus', short: 'Calculus', skills: calculus },
  { id: 'linear', name: 'Linear algebra', short: 'Linear algebra', skills: linear },
  { id: 'multivariable', name: 'Many variables', short: 'Many variables', skills: multivariable },
  { id: 'probability', name: 'Probability', short: 'Probability', skills: probability },
  { id: 'statistics', name: 'Statistics', short: 'Statistics', skills: statistics },
  { id: 'ai', name: 'Mathematics of AI', short: 'Maths of AI', skills: ai },
];
export const subjectOf = {}, skill = {}, gen = {}, skillOf = {};
export const skills = [];
for (const s of subjects) {
  subjectOf[s.id] = s;
  for (const k of s.skills) {
    k.subject = s.id; skill[k.id] = k; skills.push(k);
    for (const g of k.gens) { gen[g.id] = g; skillOf[g.id] = k; }
  }
}

/* What comes first, what it opens, and how deep a lesson lies: the longest chain of lessons before it */
for (const k of skills) { [k.short, k.needs] = map[k.id]; k.opens = skills.filter(x => map[x.id][1].includes(k.id)).map(x => x.id); }
const depth = k => k.depth ??= k.needs.length ? 1 + Math.max(...k.needs.map(n => depth(skill[n]))) : 0;
skills.forEach(depth);

/* The order of the daily lessons: never before what a lesson needs. Among those that are open, the lower round first,
   and then the subject that has waited longest, so no week is only algebra. */
export const path = [];
{
  const last = Object.fromEntries(subjects.map((s, i) => [s.id, i - 99]));
  while (path.length < skills.length) {
    const open = skills.filter(k => !path.includes(k) && k.needs.every(n => path.includes(skill[n])));
    if (!open.length) throw new Error('content/map.js: some lessons need each other');
    const k = open.reduce((a, b) => (b.tier - a.tier || last[b.subject] - last[a.subject]) < 0 ? b : a);
    last[k.subject] = path.length; path.push(k);
  }
}

const decimals = n => (String(tidy(n)).split('.')[1] || '').length;
/* Numbers near the answer, for when a question has too few typical mistakes. */
function* near(a, r) {
  const d = decimals(a), step = d ? 10 ** -d : Math.abs(a) >= 1000 ? 100 : Math.abs(a) >= 200 ? 10 : 1;
  for (const k of r.shuffle([1, -1, 2, -2, 3])) { const v = tidy(a + k * step); if (a < 0 || v >= 0) yield v; }
}

/* build(id, seed) -> the question. The same id and seed always give the same one. */
export function build(id, seed) {
  const g = gen[id], r = rng(seed);
  for (let tries = 1; tries <= 60; tries++) {
    const x = g.make(r), show = v => typeof v === 'number' ? (x.f ? x.f(v) : `$${num(v)}$`) : v;
    const opts = [{ v: x.a, h: show(x.a), ok: true }], seen = new Set([opts[0].h]);
    const add = (v, tag) => { const h = show(v); if (opts.length < 4 && !seen.has(h) && (typeof v !== 'number' || Number.isFinite(v))) { seen.add(h); opts.push({ v, h, tag }); } };
    for (const [v, tag] of x.wrong) add(v, tag);
    if (typeof x.a === 'number' && !x.near) for (const v of near(x.a, r)) add(v, 'slip');
    if (opts.length < 4) continue;
    return { id, seed, tries, q: x.q, opts: r.shuffle(opts), why: x.why, p: x.p, val: x.val ?? (typeof x.a === 'number' ? x.a : undefined), a: x.a, near: x.near, others: x.others, fixed: x.fixed, kind: g.kind, d: g.d, t: g.t, skill: skillOf[id].id, subject: skillOf[id].subject };
  }
  throw new Error(`${id}: seed ${seed} gives no question with four different answers`);
}

/* Chapters of the Mathematics guide that go deeper. */
const guide = { 1: ['part-a-odes/01-first-order-odes', 'First-Order ODEs'], 7: ['part-b-linear-algebra-vector-calculus/07-linear-algebra-matrices-systems', 'Matrices and Linear Systems'], 8: ['part-b-linear-algebra-vector-calculus/08-eigenvalue-problems', 'Eigenvalues'], 10: ['part-b-linear-algebra-vector-calculus/10-vector-integral-calculus', 'Integral Theorems'], 15: ['part-d-complex-analysis/15-power-series-taylor-series', 'Power Series and Taylor Series'], 22: ['part-f-optimization-graphs/22-optimization-linear-programming', 'Steepest Descent and Linear Programming'], 24: ['part-g-probability-statistics/24-data-analysis-probability', 'Probability'], 25: ['part-g-probability-statistics/25-mathematical-statistics', 'Statistics'], 26: ['part-h-math-for-ai/26-matrix-calculus-autodiff', 'Matrix Calculus and Autodiff'], 27: ['part-h-math-for-ai/27-optimization-for-ml', 'Optimization for Machine Learning'], 28: ['part-h-math-for-ai/28-information-theory', 'Information Theory'], 29: ['part-h-math-for-ai/29-bayesian-inference-sampling', 'Bayesian Inference and Monte Carlo'], 30: ['part-h-math-for-ai/30-low-rank-svd-pca', 'SVD, PCA, Embeddings and LoRA'], 31: ['part-h-math-for-ai/31-neural-networks-transformers', 'Neural Networks and Transformers'], 32: ['part-h-math-for-ai/32-number-formats-quantization', 'Number Formats and Quantization'], 33: ['part-h-math-for-ai/33-efficient-inference', 'Compression and Efficient Inference'], 35: ['part-h-math-for-ai/35-reinforcement-learning', 'Reinforcement Learning'] };
export const chapter = n => guide[n] && { url: `https://divine-benevolence.github.io/math/chapters/${guide[n][0]}.html`, title: guide[n][1], path: guide[n][0] };
