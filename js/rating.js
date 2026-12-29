/* The rating, as in chess: you play against questions. Beat a hard one and you gain much, lose to an easy one and you
   lose much. All of it is worked out again from the log of answers, so the rules can change without losing anything.

   Each answer in the log: { t: time, day, g: question maker, s: seed, o: 1 right | 0 wrong | -1 "I don't know",
                             m: mistake id, ms: time taken, z: 1 if it belongs to the first check } */
import { gen, skillOf, skills, subjects } from '../content/index.js';

export const START = 1000;
/* One in four is right by guessing, so nobody's chance is below a quarter. */
export const chance = (rating, d) => .25 + .75 / (1 + 10 ** ((d - rating) / 400));
/* Large steps at first, small ones once there is a record. */
export const step = n => Math.max(20, 80 / (1 + n / 8));

/* Quick questions are about knowing at sight: full marks within the time to aim for, falling to 0.7 at three times that. */
export const marks = (a, g) => a.o !== 1 ? 0 : g.kind !== 'quick' || a.z ? 1 : 1 - .3 * Math.min(1, Math.max(0, (a.ms / 1000 / g.t - 1) / 2));

export function change(rating, n, a, g) {
  const p = chance(rating, g.d), k = step(n) * (a.z ? 1.6 : 1);
  if (a.o === 1) return Math.max(0, k * (marks(a, g) - p));   /* a right answer never costs anything */
  if (a.o === -1) return -k * (p - .25);                      /* exactly what a blind guess costs on average */
  return -k * p;
}

export const levels = [[1450, 'Sharp'], [1250, 'Fluent'], [1080, 'Steady'], [920, 'Warming up'], [-1e9, 'Rusty']];
export const level = r => levels.find(l => r >= l[0])[1];
export const ENOUGH = 6;      /* answers before a rating means something */

/* Days are plain numbers, counted in the time zone of the device. */
export const dayOf = (t = Date.now()) => { const d = new Date(t); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
export const dateOf = day => new Date(day * 864e5);          /* to be shown in UTC */

/* A skill comes back after 1, 3, 7, ... days, as long as it goes well. */
export const GAPS = [1, 3, 7, 16, 35, 80];

const fresh = () => ({ r: START, n: 0, right: 0 });
export function replay(log) {
  const all = fresh(), subject = {}, skill = {}, made = {}, days = new Map();
  for (const s of subjects) subject[s.id] = { ...fresh(), days: [] };
  for (const k of skills) skill[k.id] = { ...fresh(), step: 0, due: null, last: null };
  for (const a of log) {
    const g = gen[a.g]; if (!g) continue;                    /* a question that no longer exists */
    const k = skillOf[a.g], S = subject[k.subject], K = skill[k.id];
    if (!K.n && S.n) K.r = S.r;                               /* a new skill starts where its subject stands */
    all.n++; if (a.o === 1) all.right++;
    for (const x of [S, K]) { x.r += change(x.r, x.n, a, g); x.n++; if (a.o === 1) x.right++; }
    K.last = S.last = a.day;
    if (a.o === 1) { if (K.due === null || a.day >= K.due) { K.step = Math.min(GAPS.length, K.step + 1); K.due = a.day + GAPS[K.step - 1]; } }
    else { K.step = Math.max(0, K.step - 2); K.due = a.day + 1; }
    made[a.g] = a.day;
    let d = days.get(a.day); if (!d) days.set(a.day, d = { day: a.day, n: 0, right: 0, ms: 0 });
    d.n++; d.ms += a.ms; if (a.o === 1) d.right++;
    d.r = all.r = subjects.reduce((t, s) => t + subject[s.id].r, 0) / subjects.length;   /* steadier than a rating of its own */
    const last = S.days.at(-1); if (last && last.day === a.day) last.r = S.r; else S.days.push({ day: a.day, r: S.r });
  }
  return { all, subject, skill, made, days: [...days.values()] };
}
/* The rating at the end of that day */
export const ratingAt = (days, day) => { let r = null; for (const d of days) if (d.day <= day) r = d.r; else break; return r; };
/* Days in a row up to today. Today does not break the run before it is over. */
export const run = (days, today) => { const has = new Set(days.map(d => d.day)); let d = has.has(today) ? today : today - 1, n = 0; while (has.has(d)) { n++; d--; } return n; };
