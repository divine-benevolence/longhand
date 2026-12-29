/* What to ask, and in which order. */
import { gen, skill, skills, subjects, path, build, skillOf } from '../content/index.js';
import { GAPS } from './rating.js';

const seed = () => Math.floor(Math.random() * 2 ** 31);
export const item = (id, part, rand = seed) => ({ g: id, s: rand(), part });

/* Skills you have met: a lesson read, or a question answered */
export const known = (P, read) => skills.filter(k => k.id in read || P.skill[k.id].n);
export const dueNow = (P, read, today) => known(P, read).filter(k => { const s = P.skill[k.id]; return s.due === null || s.due <= today; });

/* The next lesson: the first on the path that was not read. Lessons whose questions you already answer well can wait. */
export const nextLesson = (P, read) => { const open = path.filter(k => !(k.id in read)); return open.find(k => !(P.skill[k.id].n && P.skill[k.id].right === P.skill[k.id].n)) || open[0] || null; };

/* Choose a question maker of a skill: near the level of the learner, not the one from last time. */
function choose(P, k, today, used, kind, rnd) {
  const fit = k.gens.filter(g => !kind || g.kind === kind), pool = fit.filter(g => !used.has(g.id));
  let best = null, top = -1e9;
  for (const g of pool.length ? pool : fit.length ? fit : k.gens) {
    const away = Math.abs(g.d - P.skill[k.id].r - 40) / 200, ago = P.made[g.id] === undefined ? 30 : Math.min(30, today - P.made[g.id]);
    const v = -away + ago / 12 + rnd() * 1.2 - (used.has(g.id) ? 9 : 0);
    if (v > top) { top = v; best = g; }
  }
  used.add(best.id);
  return best;
}
/* Neighbours from different subjects: mixing is harder, and it is what makes it stick. */
export function mix(list) {
  const out = [], rest = [...list];
  while (rest.length) { const last = out.at(-1), i = Math.max(0, rest.findIndex(x => !last || skillOf[x.g].subject !== skillOf[last.g].subject)); out.push(rest.splice(i, 1)[0]); }
  return out;
}

/* Skills by how much they need practice: due ones first, weak ones next. */
const need = (P, today, rnd) => k => { const s = P.skill[k.id], late = s.due === null ? 1 : Math.min(3, (today - s.due) / GAPS[Math.max(0, s.step - 1)] + 1); return (s.due === null || s.due <= today ? 2 + late : 0) + (1100 - s.r) / 250 + rnd() * .8; };

/* The day: warm-up, one lesson with its questions, then a mixture of everything so far. */
export function daily(P, read, today, size = 12, rnd = Math.random) {
  const rand = () => Math.floor(rnd() * 2 ** 31), used = new Set(), it = (g, part) => item(g.id, part, rand);
  const warm = Math.round(size / 4), les = nextLesson(P, read), after = les ? 3 : 0, rest = size - warm - after;
  const heads = [...subjects[0].skills, ...known(P, read).filter(k => k.subject === 'algebra')];
  const warmers = heads.map(k => [need(P, today, rnd)(k), k]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
  const W = Array.from({ length: warm }, (_, i) => it(choose(P, warmers[i % warmers.length], today, used, 'quick', rnd), 'warm'));
  const L = les ? Array.from({ length: after }, (_, i) => it(choose(P, les, today, used, i < 2 ? null : 'long', rnd), 'lesson')) : [];
  let pool = known(P, read).filter(k => k !== les && k.subject !== 'arithmetic'); if (pool.length < 3) pool = [...pool, ...heads.filter(k => !pool.includes(k))];
  const order = pool.map(k => [need(P, today, rnd)(k), k]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
  const M = Array.from({ length: rest }, (_, i) => it(choose(P, order[i % order.length], today, used, null, rnd), 'mixed'));
  /* the last one is a long one, if there is any to ask */
  const long = order.find(k => k.gens.some(g => g.kind === 'long' && !used.has(g.id)));
  if (rest && long && !M.some(x => gen[x.g].kind === 'long')) M[M.length - 1] = it(choose(P, long, today, used, 'long', rnd), 'mixed');
  const mixed = mix(M), at = mixed.findLastIndex(x => gen[x.g].kind === 'long');
  if (at >= 0) mixed.push(...mixed.splice(at, 1));
  return { items: [...W, ...L, ...mixed], lesson: les ? les.id : null };
}

/* Practice of your choice */
export function practice(P, read, today, { scope = 'mixed', kind = null, size = 10 } = {}, rnd = Math.random) {
  const rand = () => Math.floor(rnd() * 2 ** 31), used = new Set();
  let pool = skill[scope] ? [skill[scope]] : subjects.find(s => s.id === scope)?.skills.filter(k => k.id in read || P.skill[k.id].n) ?? known(P, read);
  if (!pool.length) pool = subjects.find(s => s.id === scope)?.skills.slice(0, 1) ?? subjects[0].skills;
  if (kind) { const f = pool.filter(k => k.gens.some(g => g.kind === kind)); if (f.length) pool = f; }
  const order = pool.map(k => [need(P, today, rnd)(k), k]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
  const list = Array.from({ length: size }, (_, i) => item(choose(P, order[i % order.length], today, used, kind, rnd).id, 'mixed', rand));
  return { items: pool.length > 1 ? mix(list) : list, lesson: null };
}

/* The first check: two questions for each subject. The second depends on the first. */
const LADDER = { arithmetic: ['frac-divide', 'est-root', 'pct-of'], algebra: ['eq-line', 'log-solve', 'exp-combine'], calculus: ['der-negative', 'chain-power', 'der-known'], linear: ['mat-entry', 'eig-power', 'mat-shape'], multivariable: ['par-point', 'mc-forms', 'jac-shape'], probability: ['cnt-least', 'exp-difference', 'cnt-choose'], statistics: ['ste-mean', 'inv-meaning', 'dsc-median'], ai: ['gdc-step', 'sft-logits', 'gdc-steps'] };
export const checkStart = () => subjects.map(s => item(LADDER[s.id][0], 'check'));
export const checkNext = (g, right) => { const L = LADDER[skillOf[g].subject]; return L[0] === g ? item(L[right ? 1 : 2], 'check') : null; };

export const question = x => build(x.g, x.s);
