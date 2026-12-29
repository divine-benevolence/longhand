/* Everything stays on this device, in localStorage. The log of answers is the only record:
   ratings, reviews and the report are worked out from it. */
const KEY = 'longhand';
const blank = () => ({ v: 1, log: [], fast: [], read: {}, opts: { size: 12, hide: true }, session: null, checked: false });
export let S = blank(), demo = false, broken = false;

/* Accept only what we can use, from the disk or from a file */
export function clean(x) {
  const b = blank(); if (!x || typeof x !== 'object' || x.v !== 1 || !Array.isArray(x.log)) return null;
  const num = v => typeof v === 'number' && Number.isFinite(v), id = v => typeof v === 'string' && /^[a-z0-9-]{1,40}$/.test(v);
  b.log = x.log.filter(a => a && num(a.t) && Number.isInteger(a.day) && id(a.g) && num(a.s) && [1, 0, -1].includes(a.o) && num(a.ms) && (a.m === undefined || id(a.m)))
    .map(a => ({ t: a.t, day: a.day, g: a.g, s: a.s, o: a.o, ms: a.ms, ...(a.m && { m: a.m }), ...(a.z && { z: 1 }) }));
  if (Array.isArray(x.fast)) b.fast = x.fast.filter(a => a && num(a.t) && Number.isInteger(a.day) && id(a.k) && num(a.s) && (a.o === 0 || a.o === 1) && num(a.ms) && num(a.r) && [0, 60, 120, 300].includes(a.len) && id(a.set))
    .map(({ t, day, k, s, o, ms, r, len, set }) => ({ t, day, k, s, o, ms, r, len, set }));
  if (x.read && typeof x.read === 'object') for (const [k, d] of Object.entries(x.read)) if (id(k) && Number.isInteger(d)) b.read[k] = d;
  if ([8, 12, 20].includes(x.opts?.size)) b.opts.size = x.opts.size;
  if (typeof x.opts?.hide === 'boolean') b.opts.hide = x.opts.hide;
  b.checked = !!x.checked;
  const s = x.session;
  if (s && Array.isArray(s.items) && s.items.every(i => i && id(i.g) && num(i.s)) && Number.isInteger(s.at) && Array.isArray(s.done)) b.session = s;
  return b;
}
export function load() { try { S = clean(JSON.parse(localStorage.getItem(KEY))) || blank(); } catch { S = blank(); } return S; }
export function save() { if (demo) return; try { localStorage.setItem(KEY, JSON.stringify(S)); broken = false; } catch { broken = true; } }
export function reset() { S = blank(); save(); }
/* Two records become one: every answer once, in the order of time. For moving between a phone and a laptop. */
export function merge(a, b) {
  const both = f => { const seen = new Set(); return [...a[f], ...b[f]].filter(x => { const k = `${x.t} ${x.g ?? x.k} ${x.s}`; return !seen.has(k) && seen.add(k); }).sort((x, y) => x.t - y.t); };
  const read = { ...b.read }; for (const [k, d] of Object.entries(a.read)) read[k] = Math.min(d, read[k] ?? d);
  return { ...a, log: both('log'), fast: both('fast'), read, checked: a.checked || b.checked };
}
export function take(x) { S = merge(S, x); save(); }
export const text = () => JSON.stringify({ ...S, session: null });
export function showDemo(x) { demo = true; S = x; }
export function endDemo() { demo = false; load(); }
