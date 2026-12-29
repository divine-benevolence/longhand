/* Helpers for writing lessons and questions. No question lives here. */

/* A small seeded random generator (mulberry32): the same seed always gives the same question. */
export function rng(seed) {
  let a = seed >>> 0;
  const f = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const r = {
    f,
    int: (lo, hi) => lo + Math.floor(f() * (hi - lo + 1)),
    pick: a => a[Math.floor(f() * a.length)],
    /* an integer that is not zero */
    nz: (lo, hi) => { let n; do n = r.int(lo, hi); while (!n); return n; },
    /* an integer that is none of these */
    not: (lo, hi, ...no) => { let n; do n = r.int(lo, hi); while (no.includes(n)); return n; },
    shuffle: a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = r.int(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; },
  };
  return r;
}

/* Text with formulas between dollar signs. Raw, so \frac needs one backslash. */
export const m = String.raw;

/* 12345.60000001 -> 12{,}345.6 */
export const tidy = n => { const x = +n.toPrecision(10); return Object.is(x, -0) ? 0 : x; };
export const num = n => {
  const [i, d] = String(Math.abs(tidy(n))).split('.');
  return (tidy(n) < 0 ? '-' : '') + (i.length > 4 ? i.replace(/\B(?=(\d{3})+$)/g, '{,}') : i) + (d ? '.' + d : '');
};
/* "+ 3" or "- 3", for the middle of a sum */
export const sg = n => (n < 0 ? '- ' : '+ ') + num(Math.abs(n));
/* brackets around a negative number */
export const par = n => n < 0 ? `(${num(n)})` : num(n);

export const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
export const fact = n => n < 2 ? 1 : n * fact(n - 1);
export const choose = (n, k) => fact(n) / fact(k) / fact(n - k);
export const sum = a => a.reduce((x, y) => x + y, 0);

/* a fraction in lowest terms */
export const frac = (a, b) => {
  if (b < 0) { a = -a; b = -b; }
  const g = gcd(a, b) || 1; a /= g; b /= g;
  return b === 1 ? num(a) : m`${a < 0 ? '-' : ''}\frac{${num(Math.abs(a))}}{${num(b)}}`;
};

/* poly([[3, 2], [-1, 1], [4, 0]]) -> 3x^{2} - x + 4 */
export const poly = (terms, x = 'x') => {
  const out = [];
  for (const [c, p] of terms) {
    if (!c) continue;
    const v = p === 0 ? '' : p === 1 ? x : `${x}^{${p}}`, k = Math.abs(c);
    const body = (k === 1 && v ? '' : num(k)) + v;
    out.push(out.length ? (c < 0 ? ' - ' : ' + ') + body : (c < 0 ? '-' : '') + body);
  }
  return out.join('') || '0';
};
/* 1x -> x, -1x -> -x */
export const co = c => c === 1 ? '' : c === -1 ? '-' : num(c);

export const vec = v => m`\begin{pmatrix}${v.map(num).join(m`\\`)}\end{pmatrix}`;
export const row = v => `(${v.map(num).join(',\\ ')})`;
export const mat = M => m`\begin{pmatrix}${M.map(r => r.map(num).join(' & ')).join(m`\\`)}\end{pmatrix}`;

/* Formats for number answers */
export const pct = n => m`$${num(n)}\%$`;
export const asFrac = b => n => `$${frac(Math.round(n * b), b)}$`;

/* A question that is drawn from a fixed set of written ones: [question, answer, [[wrong, mistake] x3], why] */
export const pool = items => r => { const [q, a, wrong, why] = r.pick(items); return { q, a, wrong, why: [].concat(why), fixed: true }; };

/* A question maker.
   quick:  you should see the answer; `t` is the time to aim for, in seconds
   long:   take paper; the choices stay hidden until you have an answer
   d:      difficulty on the rating scale (800 easy, 1500 hard) */
export const quick = (id, d, t, make) => ({ id, d, t, kind: 'quick', make });
export const long = (id, d, t, make) => ({ id, d, t, kind: 'long', make });
