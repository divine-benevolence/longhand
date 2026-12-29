/* For every question maker, a second way to the answer that does not share code with the first:
   count all cases, simulate the steps, integrate and differentiate by small numbers.
   Each takes the numbers of the question (p) and returns the value, or a function of x for formulas. */
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const sum = a => a.reduce((x, y) => x + y, 0);
const diff = (f, x, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);
const area = (f, a, b, n = 4000) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return s * h / 3; };
const solve = (f, a, b) => { let fa = f(a); for (let i = 0; i < 200; i++) { const c = (a + b) / 2, fc = f(c); if (fa * fc <= 0) b = c; else { a = c; fa = fc; } } return (a + b) / 2; };
const best = (f, a, b, n = 20000) => { let x = a, v = f(a); for (let i = 1; i <= n; i++) { const t = a + (b - a) * i / n; if (f(t) > v) { v = f(t); x = t; } } return [x, v]; };
const draws = (d, n) => n ? draws(d, n - 1).flatMap(t => range(1, d).map(x => [...t, x])) : [[]];
const subsets = (n, k) => range(0, 2 ** n - 1).filter(b => range(0, n - 1).filter(i => b >> i & 1).length === k).length;
const lists = (n, k) => k ? n * lists(n - 1, k - 1) : 1;
const erf = z => area(t => Math.exp(-t * t / 2) / Math.sqrt(2 * Math.PI), 0, z, 2000);      /* P(0 < Z < z) */
const mul = (A, B) => A.map(r => B[0].map((_, j) => sum(r.map((x, k) => x * B[k][j]))));
const eig = (a, b, c, d) => { const t = a + d, D = a * d - b * c; return (t + Math.sqrt(t * t - 4 * D)) / 2; };
const ode = (f, y, a, b, n = 20000) => { const h = (b - a) / n; let x = a; for (let i = 0; i < n; i++) { const k1 = f(x, y), k2 = f(x + h / 2, y + h / 2 * k1), k3 = f(x + h / 2, y + h / 2 * k2), k4 = f(x + h, y + h * k3); y += h / 6 * (k1 + 2 * k2 + 2 * k3 + k4); x += h; } return y; };
const dd = (f, x, h = 1e-3) => (f(x + h) - 2 * f(x) + f(x - h)) / h / h;
const F = f => ({ f });                         /* the answer is this function of x */
const D = f => ({ f: x => diff(f, x) });        /* the answer is the derivative of this function */
const I = f => ({ slope: f });                  /* the answer has this derivative */

export default {
  /* arithmetic */
  'mul-split': p => sum(Array(p.b).fill(p.a)), 'mul-middle': p => p.x * p.y, 'mul-five': p => p.x * p.x, 'mul-divide': p => range(1, 99).find(k => k * p.b === p.n),
  'pct-of': p => p.y / 100 * p.p, 'pct-swap': p => p.y / 100 * p.p, 'pct-back': p => solve(x => x + (p.up ? 1 : -1) * x * p.p / 100 - p.now, 0, 1e5),
  'pct-chain': p => { let v = 100; v += v * p.p / 100; v -= v * p.p / 100; return v - 100; },
  'frac-add': p => p.a / p.b + p.s * p.c / p.d, 'frac-divide': p => (p.a / p.b) / (p.c / p.d), 'frac-decimal': p => p.a / p.b, 'frac-part': p => p.v / (p.a / p.b),
  'pow2-value': p => range(1, p.n).reduce(x => x + x, 1), 'pow2-memory': p => p.B * 1e9 * p.b / 8 / 1e9, 'pow2-size': p => ({ within: 2 ** p.n, by: .15 }),
  'est-root': p => +Math.sqrt(p.n).toFixed(1), 'est-powers': p => p.div ? p.x / p.y : p.x * p.y,
  /* algebra */
  'eq-line': p => solve(x => p.a * x + p.b - p.c * x - p.d, -100, 100), 'eq-pair': p => { const s = []; for (const x of range(-9, 9)) for (const y of range(-9, 9)) if (p.a * x + p.b * y === p.e && p.c * x + p.d * y === p.f) s.push(x); return s.length === 1 ? s[0] : NaN; },
  'eq-together': p => 1 / (1 / p.a + 1 / p.b),
  'exp-combine': p => F(x => x ** p.a * x ** p.b / x ** p.c), 'exp-power': p => F(x => (p.k * x ** p.a) ** p.n), 'exp-root': p => Math.exp(p.e * Math.log(p.B)),
  'log-value': p => Math.log(p.v) / Math.log(p.b), 'log-combine': p => (Math.log(p.A) + (p.plus ? 1 : -1) * Math.log(p.B)) / Math.log(p.b), 'log-solve': p => solve(x => Math.exp(p.k * x) - p.c, -5, 5),
  'log-build': p => +Math.log2(p.n).toFixed(3),
  'quad-roots': p => Math.max(...range(-20, 20).filter(x => x * x + p.b * x + p.c === 0)), 'quad-touch': p => -Math.min(...range(-400, 400).map(i => i / 10).map(x => x * x + p.b * x)),
  'quad-bottom': p => Math.min(...range(-20, 20).map(x => x * x + p.b * x + p.c)),
  'sum-count': p => sum(range(1, p.n)), 'sum-discount': p => { let s = 0, w = p.a; for (let i = 0; i < 1e4; i++) { s += w; w *= p.g; } return s; }, 'sum-doubling': p => sum(range(0, p.n).map(i => 2 ** i)),
  'sum-steps': p => { let s = 0; for (let x = p.a; x <= p.l; x += p.d) s += x; return s; },
  /* calculus */
  'der-point': p => diff(x => p.a * x ** p.n + p.b * x, p.x), 'der-negative': p => D(x => p.a / x ** p.n),
  'der-known': p => D({ ln: x => p.k * Math.log(x), cos: x => p.k * Math.cos(x), sqrt: x => p.k * Math.sqrt(x), mix: x => Math.exp(x) + x ** p.k }[p.f]),
  'chain-power': p => D(x => (p.a * x + p.b) ** p.n), 'chain-mixed': p => D({ exp: x => Math.exp(-p.a * x ** p.n), ln: x => Math.log(x ** p.n + p.a), sin: x => Math.sin(p.a * x ** p.n) }[p.f]),
  'chain-product': p => D(x => x ** p.n * Math.exp(p.k * x)), 'chain-sigmoid': p => diff(z => 1 / (1 + Math.exp(-z)), Math.log(p.p / (1 - p.p))),
  'ext-cubic': p => range(-20, 20).find(x => { const f = x => p.k * (x ** 3 - 3 * p.a ** 2 * x) + p.c, s = p.min ? 1 : -1; return s * (f(x + .1) - f(x)) > 0 && s * (f(x - .1) - f(x)) > 0; }),
  'ext-fence': p => best(w => w * (p.river ? p.P - 2 * w : p.P / 2 - w), 0, p.P / 2)[1],
  'int-power': p => area(x => p.a * x ** p.n + p.c, 0, p.b), 'int-back': p => I({ exp: x => Math.exp(p.k * x), inv: x => p.a / x, cos: x => Math.cos(p.k * x), neg: x => p.a / x ** p.k }[p.f]),
  'int-symmetry': p => area(x => ({ 'x^3': x ** 3, '\\sin x': Math.sin(x), 'x^5': x ** 5, x, 'x \\cos x': x * Math.cos(x) })[p.o] + p.c, -p.a, p.a), 'int-parts': p => area(x => p.c * x ** p.g * Math.exp(-p.k * x), 0, 30, 60000),
  'tay-first': p => ({ closest: p.t }), 'tay-second': p => p.c ? 1 - p.x ** 2 / 2 : 1 + p.x + p.x ** 2 / 2, 'tay-term': p => { let c = 1; for (let i = 1; i <= p.n; i++) c *= p.k / i; return c; },
  'ode-half': p => p.s * Math.exp(-Math.LN2 / p.h * p.t), 'ode-solve': p => F(t => ode((_, y) => p.k * y, p.c, 0, t, 2000)), 'ode-settle': p => ode((_, y) => p.a - p.b * y, 1, 0, 20), 'ode-separate': p => ode((x, y) => x / y, p.a, 0, p.b),
  /* linear algebra */
  'dot-value': p => mul([p.a], p.b.map(x => [x]))[0][0], 'dot-length': p => Math.hypot(...p.a), 'dot-cosine': p => Math.cos(Math.atan2(p.a[1], p.a[0]) - Math.atan2(p.b[1], p.b[0])), 'dot-right': p => range(-99, 99).find(k => p.a * k + p.b * p.d === 0),
  'mat-shape': p => p.a * 1000 + p.c, 'mat-entry': p => mul(p.A, p.B)[p.i][p.j], 'mat-cost': p => { let c = 0; for (let k = 0; k < 2; k++) for (let i = 0; i < p.n; i++) for (let j = 0; j < p.n; j++) c++; return c; },
  'det-two': p => { const s = [[p.a, p.c], [p.b, p.d]]; return s[0][0] * s[1][1] - s[0][1] * s[1][0]; }, 'det-scale': p => range(1, p.n).reduce(x => x * p.k, p.D), 'det-inverse': p => ({ ok: JSON.stringify(mul(p.A, p.inv)) === '[[1,0],[0,1]]' && JSON.stringify(mul(p.inv, p.A)) === '[[1,0],[0,1]]' }),
  'det-product': p => { const A = [[p.a, 3], [0, 1]], B = [[1, 0], [5, p.b]], det = M => M[0][0] * M[1][1] - M[0][1] * M[1][0], Ai = [[1 / p.a, -3 / p.a], [0, 1]]; return det([mul(A, B), mul(Ai, B), mul(mul(A, A), B)][p.k]); },
  'rank-null': p => { const row = range(1, p.n).map(i => i <= p.k ? 1 : 0); return row.filter(x => !x).length; },
  'rank-find': p => { const M = p.R.map(r => [...r]); let k = 0; for (let c = 0; c < 3 && k < 3; c++) { const i = range(k, 2).find(i => Math.abs(M[i][c]) > 1e-9); if (i === undefined) continue; [M[k], M[i]] = [M[i], M[k]]; for (let j = k + 1; j < 3; j++) { const f = M[j][c] / M[k][c]; for (let q = 0; q < 3; q++) M[j][q] -= f * M[k][q]; } k++; } return k; },
  'rank-lora': p => p.n * p.n / (p.n * p.k + p.k * p.n), 'rank-same': p => range(-99, 99).find(k => p.a * k - p.b * p.c === 0),
  'eig-two': p => eig(p.a, p.b, p.c, p.d), 'eig-triangle': p => Math.max(...[p.a, p.b, p.c].filter(l => (p.a - l) * (p.b - l) * (p.c - l) === 0)), 'eig-power': p => { let v = 1; for (let i = 0; i < p.n; i++) v *= p.l; return v; },
  'eig-vector': p => { const w = mul(p.M, p.v.map(x => [x])); return { ok: w[0][0] * p.v[1] === w[1][0] * p.v[0] }; }, 'eig-shift': p => p.t ? eig(p.a + p.k, 1, 0, p.b + p.k) : eig(p.a * p.k, p.k, 0, p.b * p.k),
  'proj-vector': p => { const t = -best(t => -((p.b[0] - t * p.a[0]) ** 2 + (p.b[1] - t * p.a[1]) ** 2), -10, 10)[0]; return -t * p.a[0] * 1000 - t * p.a[1]; }, 'svd-energy': p => ({ closest: 100 * sum(p.s.slice(0, p.k).map(x => x * x)) / Math.hypot(...p.s) ** 2 }), 'proj-least': p => p.h * Math.sin(Math.acos(p.p / p.h)),
  /* many variables */
  'par-point': p => { const f = (x, y) => p.a * x ** p.p * y + p.b * y * y; return p.wx ? diff(x => f(x, p.y), p.x) : diff(y => f(p.x, y), p.y); }, 'par-gradient': p => { const f = (x, y) => p.a * x * x + p.c * x * y + p.b * y * y; return { ok: Math.abs(diff(x => f(x, p.y), p.x) - p.g[0]) + Math.abs(diff(y => f(p.x, y), p.y) - p.g[1]) < 1e-6 }; },
  'dir-steepest': p => best(a => p.s[0] * Math.cos(a) + p.s[1] * Math.sin(a), 0, 7)[1], 'dir-slope': p => { const l = Math.hypot(...p.d); return diff(t => p.g[0] * t * p.d[0] / l + p.g[1] * t * p.d[1] / l, 0); }, 'dir-small': p => p.f + p.g[0] * p.d[0] + p.g[1] * p.d[1],
  'jac-shape': p => p.M * 1000 + p.n, 'jac-paths': p => diff(t => (p.a * t + p.b) * p.c * t * t, p.t), 'jac-stretch': p => { const P = [[0, 0], [p.a, p.c], [p.a + p.b, p.c + p.d], [p.b, p.d]]; return sum(P.map(([x, y], i) => x * P[(i + 1) % 4][1] - y * P[(i + 1) % 4][0])) / 2; },
  'mc-quadratic': p => { const f = x => (x[0] ** 2 * p.A[0][0] + 2 * p.A[0][1] * x[0] * x[1] + x[1] ** 2 * p.A[1][1]) / 2 - p.b[0] * x[0] - p.b[1] * x[1]; return { ok: Math.abs(diff(t => f([t, p.x[1]]), p.x[0]) - p.g[0]) + Math.abs(diff(t => f([p.x[0], t]), p.x[1]) - p.g[1]) < 1e-6 }; },
  'mc-least': p => best(w => -sum(p.x.map((x, i) => (w * x - p.y[i]) ** 2)), -20, 20, 40000)[0],
  'hes-kind': p => { const v = range(0, 3600).map(i => { const a = i * Math.PI / 1800, x = Math.cos(a), y = Math.sin(a); return p.a * x * x + p.b * x * y + p.c * y * y; }), lo = Math.min(...v), hi = Math.max(...v); return { ok: p.k === (lo > 0 ? 'A minimum' : hi < 0 ? 'A maximum' : 'A saddle point') }; },
  'hes-mixed': p => { const f = (x, y) => p.a * x ** p.p * y ** p.q, h = 1e-3; return (f(p.x + h, p.y + h) - f(p.x + h, p.y - h) - f(p.x - h, p.y + h) + f(p.x - h, p.y - h)) / 4 / h / h; }, 'hes-newton': p => { const f = x => p.a * x * x + p.b * x; return p.x - diff(f, p.x) / dd(f, p.x); },
  /* probability */
  'cnt-choose': p => subsets(p.n, p.k), 'cnt-places': p => lists(p.n, p.k), 'cnt-least': p => { const a = draws(p.d, p.n); return a.filter(t => t.includes(p.d)).length / a.length; },
  'con-draw': p => { const n = p.a + p.b; let k = 0, t = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j) { t++; const r = (i < p.a) + (j < p.a); if (r === (p.same ? 2 : 1)) k++; } return k / t; }, 'con-or': p => 1 - (1 - p.p) * (1 - p.q), 'con-given': p => p.j / p.b,
  'bay-test': p => { let t = 0, a = 0; for (let i = 0; i < 1e4; i++) { const spam = i < p.b * 100, w = spam ? p.s : p.f; a += w; if (spam) t += w; } return { closest: 100 * t / a }; }, 'bay-odds': p => { const h = 1 / (1 + p.n); return h * p.k / (h * p.k + (1 - h)); }, 'bay-coins': p => { const a = 1 / (p.k + 1), b = p.k / (p.k + 1) * .5 ** p.n; return a / (a + b); },
  'exp-bet': p => sum(range(1, p.q).map(i => i <= p.p ? p.w : -p.l)) / p.q, 'exp-scale': p => p.sd ? Math.abs(p.a) * p.V : p.a ** 2 * p.V, 'exp-difference': p => p.sd ? Math.hypot(p.a, p.b) : p.a ** 2 + p.b ** 2, 'exp-square': p => { const s = Math.sqrt(p.v), x = [p.mu - s, p.mu + s], e2 = (x[0] ** 2 + x[1] ** 2) / 2; return p.back ? e2 : e2 - ((x[0] + x[1]) / 2) ** 2; },
  'dst-binomial': p => { let q = [1]; for (let i = 0; i < p.n; i++) q = range(0, q.length).map(k => (q[k] || 0) * (1 - p.p) + (q[k - 1] || 0) * p.p); const mu = sum(q.map((w, k) => w * k)); return p.mean ? mu : sum(q.map((w, k) => w * (k - mu) ** 2)); },
  'dst-wait': p => { const t = p.t, q = /double six/.test(t) ? 1 / 36 : /six/.test(t) ? 1 / 6 : /heads/.test(t) ? .5 : +/[\d.]+$/.exec(t)[0]; let e = 0, w = q; for (let k = 1; k < 5000; k++) { e += k * w; w *= 1 - q; } return e; }, 'dst-poisson': p => { const n = 2e7; return Math.exp(n * Math.log1p(-p.l * p.t / n)); }, 'dst-exact': p => { const a = draws(2, p.n); return a.filter(t => t.filter(x => x === 1).length === p.k).length / a.length; },
  'nrm-score': p => (p.x - p.mu) / p.s, 'nrm-share': p => { const [a, b] = p.t.match(/\d+/g).map(Number), z = x => (x - p.mu) / p.s, P = x => .5 + (z(x) < 0 ? -erf(-z(x)) : erf(z(x))); return { closest: 100 * (/above/.test(p.t) ? 1 - P(a) : /below/.test(p.t) ? P(a) : P(b) - P(a)) }; }, 'nrm-sum': p => (p.M + p.N) * 100 + Math.hypot(p.a, p.b),
  /* statistics */
  'dsc-median': p => p.v.find(x => p.v.filter(y => y < x).length === p.v.filter(y => y > x).length), 'dsc-update': p => sum([...Array(p.n).fill(p.mu), p.x]) / (p.n + 1), 'dsc-variance': p => { let s = 0; for (const a of p.x) for (const b of p.x) s += (a - b) ** 2; return s / 2 / p.x.length ** 2; },
  'ste-mean': p => Math.sqrt(p.n * p.s ** 2) / p.n, 'ste-more': p => solve(f => 1 / Math.sqrt(f) - 1 / p.k, 1, 1000), 'ste-share': p => 100 * Math.sqrt(p.p * (1 - p.p) / p.n),
  'inv-range': p => p.mu + (p.up ? 2 : -2) * Math.sqrt(p.s ** 2 / p.n), 'inv-false': p => sum(Array(p.n).fill(p.a / 100)), 'inv-compare': p => (p.y - p.x) / Math.hypot(p.a, p.b),
  'lik-share': p => { const k = p.k + (p.sm ? 1 : 0), n = p.n + (p.sm ? 2 : 0); return best(q => k * Math.log(q) + (n - k) * Math.log(1 - q), 1e-6, 1 - 1e-6, 60000)[0]; }, 'lik-rate': p => best(l => p.x.length * Math.log(l) - l * sum(p.x), 1e-4, 2, 60000)[0],
  'reg-slope': p => p.c * p.sx * p.sy / p.sx ** 2, 'reg-explained': p => Math.round(100 * (1 - (1 - p.c ** 2))), 'reg-mean': p => p.mu + p.c * ((p.mu + p.z * p.s) - p.mu),
  'cls-rates': p => p.pr ? p.tp / (p.tp + p.fp) : p.tp / (p.tp + p.fn), 'cls-f1': p => 2 / (1 / p.p + 1 / p.q), 'cls-base': p => 100 - p.b,
  /* maths of AI */
  'sft-logits': p => { const z = [Math.log(p.a), ...(p.b ? [Math.log(p.b)] : []), 0], e = z.map(Math.exp); return e[0] / sum(e); }, 'sft-temperature': p => Math.exp(Math.log(p.k) / p.T),
  'ent-uniform': p => p.p ? Math.exp(p.n * Math.LN2) : -sum(Array(2 ** p.n).fill(2 ** -p.n).map(q => q * Math.log2(q))), 'ent-value': p => { const q = p.e.map(k => 2 ** -k); return Math.abs(sum(q) - 1) < 1e-12 ? -sum(q.map(x => x * Math.log2(x))) : NaN; }, 'ent-loss': p => -sum(p.e.map(k => Math.log2(2 ** -k))) / p.e.length,
  'ent-kl': p => { const P = p.p.map(k => 2 ** -k), Q = p.q.map(k => 2 ** -k); return Math.abs(sum(P) - 1) + Math.abs(sum(Q) - 1) < 1e-12 ? sum(P.map((x, i) => x * Math.log2(x / Q[i]))) : NaN; },
  'gdc-step': p => p.w - p.e * diff(w => (w - p.a) ** 2, p.w), 'gdc-limit': p => solve(e => Math.abs(1 - e * p.k) - 1, 1e-6 + 1 / p.k, 10), 'gdc-steps': p => { let c = 0; for (let e = 0; e < p.E; e++) for (let i = 0; i < p.N; i += p.B) c++; return c; }, 'gdc-shrink': p => { let w = p.w; for (let i = 0; i < p.n; i++) w -= p.e * diff(v => p.k / 2 * v * v, w); return w; },
  'bpr-linear': p => { const L = (w, b) => (w * p.x + b - p.y) ** 2; return p.B ? diff(b => L(p.w, b), p.b) : diff(w => L(w, p.b), p.w); }, 'bpr-relu': p => diff(w => (p.u * Math.max(0, w * p.x) - p.y) ** 2, p.w), 'bpr-vanish': p => diff(z => 1 / (1 + Math.exp(-z)), 0, 1e-4) ** p.n,
  'shp-conv': p => { let c = 0; for (let i = -p.P; i + p.K <= p.W + p.P; i += p.S) c++; return c; }, 'shp-params': p => { let c = 0; for (let o = 0; o < p.b; o++) { c += p.a * (p.conv ? p.K * p.K : 1); c++; } return c; }, 'shp-attention': p => { const n = 64, f = n => p.kv ? 2 * n : n * n; return f(n * p.k) / f(n); }, 'shp-cache': p => 2 * 2 ** p.L * 2 ** p.d * 2 ** p.T * 2 ** p.b,
  'qnt-value': p => range(-200, 400).reduce((b, q) => Math.abs((q - p.z) * p.s - p.x) < Math.abs((b - p.z) * p.s - p.x) ? q : b), 'qnt-error': p => Math.max(...range(0, 1000).map(i => i * p.s / 1000).map(x => Math.min(x, p.s - x))), 'qnt-decibel': p => ({ closest: 20 * Math.log10(2 ** p.a / 2 ** p.b) }),
  'qnt-zero': p => { const s = (p.hi - p.lo) / 255; return Math.round(range(0, 255).reduce((b, q) => Math.abs(p.lo + q * s) < Math.abs(p.lo + b * s) ? q : b)); }, 'qnt-levels': p => p.R / (range(0, 2 ** p.b - 1).length - 1),
};
