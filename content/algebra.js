import { m, num, sg, par, co, frac, poly, quick, long, pool, tidy, sum } from './kit.js';

export default [
{
  id: 'equations', tier: 1, title: 'Equations as a balance',
  idea: m`An equation is a balance: whatever you do to one side, do to the other. Collect the unknown on one side and the numbers on the other, then divide.

With two unknowns, get rid of one. Add or subtract the equations until a letter vanishes, solve for the other, and put it back.`,
  rule: m`ax + b = cx + d \;\Rightarrow\; x = \frac{d - b}{a - c}`,
  ex: { q: m`Solve $5x - 7 = 2x + 8$.`, lines: [
    [m`3x - 7 = 8`, 'Take 2x from both sides.'],
    [m`3x = 15`, 'Add 7 to both sides.'],
    [m`x = 5`, 'Check: 25 − 7 = 18, and 10 + 8 = 18.']] },
  trick: 'Two people or pumps working together: add their speeds, not their times. Three hours and six hours give 1/3 + 1/6 = 1/2 of the job per hour, so two hours.',
  trap: 'A term that crosses the equals sign changes its sign. It is the most common slip in all of algebra.',
  gens: [
    quick('eq-line', 850, 20, r => {
      const c = r.int(1, 5), a = c + r.int(2, 6), x = r.nz(-6, 9), b = r.nz(-9, 9), d = (a - c) * x + b;
      return { q: m`Solve $${poly([[a, 1], [b, 0]])} = ${poly([[c, 1], [d, 0]])}$.`, a: x, f: n => `$x = ${num(n)}$`, p: { a, b, c, d }, wrong: [[(d + b) / (a - c), 'sign'], [(d - b) / (a + c), 'sign'], [-x, 'sign']].filter(w => Number.isInteger(w[0])),
        why: [m`$${co(a - c)}x ${sg(b)} = ${num(d)}$`, m`$${co(a - c)}x = ${num(d - b)}$`, m`$x = ${x}$`] };
    }),
    long('eq-pair', 1000, 60, r => {
      const x = r.nz(-4, 7), y = r.not(-4, 7, 0, x), a = r.int(1, 4), b = r.int(1, 4), c = r.int(1, 4), d = -r.int(1, 4), e = a * x + b * y, f = c * x + d * y;
      return { q: m`Solve $${co(a)}x + ${co(b)}y = ${num(e)}$ and $${co(c)}x - ${co(-d)}y = ${num(f)}$. What is $x$?`, a: x, p: { a, b, c, d, e, f }, wrong: [[y, 'unknown'], [-x, 'sign'], [x + y, 'unknown']],
        why: [m`Multiply the first by ${-d} and the second by ${b}, then add. The $y$ vanishes.`, m`$${a * -d + c * b}x = ${num(e * -d + f * b)}$`, m`$x = ${x}$, and then $y = ${y}$`] };
    }),
    quick('eq-together', 1050, 20, r => {
      const [a, b, t] = r.pick([[3, 6, 2], [4, 12, 3], [6, 12, 4], [10, 15, 6], [20, 30, 12], [5, 20, 4], [8, 24, 6], [12, 36, 9]]);
      return { q: `One machine needs ${a} hours for a job, another needs ${b} hours. How long do they need together?`, a: t, f: n => `${num(n)} hours`, p: { a, b }, wrong: [[(a + b) / 2, 'avg'], [a + b, 'avg'], [b - a, 'concept'], [t + 1, 'slip']],
        why: [m`Per hour they do $\frac{1}{${a}} + \frac{1}{${b}} = ${frac(1, t)}$ of the job.`, `So they need ${t} hours. The answer has to be less than ${a}, because the faster one alone needs ${a}.`] };
    }),
  ],
},
{
  id: 'exponents', tier: 1, title: 'Exponents',
  idea: m`An exponent counts factors. $x^3 \cdot x^2$ is three factors and then two more, so five. $(x^3)^2$ is two groups of three, so six. All the rules are this counting.

Keep counting downwards and you get $x^0 = 1$ and $x^{-1} = \frac{1}{x}$. A fraction in the exponent is a root: $x^{1/2}$ times itself is $x$.`,
  rule: m`x^a x^b = x^{a+b} \qquad (x^a)^b = x^{ab} \qquad x^{-a} = \frac{1}{x^a} \qquad x^{p/q} = \big(\sqrt[q]{x}\big)^p`,
  ex: { q: m`Work out $27^{-2/3}$.`, lines: [
    [m`\frac{1}{27^{2/3}}`, 'The minus means one over.'],
    [m`\frac{1}{(\sqrt[3]{27})^2}`, 'Root first: the numbers stay small.'],
    [m`\frac{1}{3^2} = \frac{1}{9}`, '']] },
  trick: 'Take the root first and the power afterwards. The other order gives the same result with much larger numbers.',
  trap: m`$(2x)^3$ is $8x^3$, not $2x^3$. The power acts on everything in the bracket.`,
  gens: [
    quick('exp-combine', 800, 10, r => {
      const a = r.int(2, 8), b = r.not(2, 7, a), c = r.int(2, 9), n = a + b - c, X = e => `$x^{${e}}$`;
      return { q: m`Simplify $\dfrac{x^{${a}} \cdot x^{${b}}}{x^{${c}}}$.`, a: X(n), p: { a, b, c }, wrong: [[X(a * b - c), 'exp-mul'], [X(a + b + c), 'sign'], [X(a - b + c === n ? n + 2 : a - b + c), 'sign'], [X(n + 1), 'off-by-one']],
        why: [m`On top, add: $x^{${a + b}}$`, m`Below, subtract: $x^{${a + b} - ${c}} = x^{${n}}$`] };
    }),
    quick('exp-power', 900, 10, r => {
      const k = r.int(2, 5), a = r.int(2, 5), n = r.int(2, k > 3 ? 2 : 3), X = (c, e) => `$${c}x^{${e}}$`;
      return { q: m`Simplify $(${k}x^{${a}})^{${n}}$.`, a: X(k ** n, a * n), p: { k, a, n }, wrong: [[X(k, a * n), 'exp-coef'], [X(k ** n, a + n), 'exp-mul'], [X(k * n, a * n), 'power-times'], [X(k ** n, a ** n), 'exp-mul']],
        why: [m`The number: $${k}^{${n}} = ${k ** n}$`, m`The exponent: $${a} \times ${n} = ${a * n}$`] };
    }),
    quick('exp-root', 1000, 15, r => {
      const [b, q, ps] = r.pick([[2, 3, [2, 4, 5]], [2, 4, [3, 5]], [3, 3, [2, 4]], [4, 2, [3]], [5, 2, [3]], [3, 4, [3]], [2, 5, [2, 3, 4]], [5, 3, [2]], [3, 2, [3]], [10, 3, [2]]]), p = r.pick(ps), neg = r.f() < .4, B = b ** q, v = b ** p, F = (n, i) => i ? `$${frac(1, n)}$` : `$${num(n)}$`;
      return { q: m`$${num(B)}^{${neg ? '-' : ''}${p}/${q}}$`, a: F(v, neg), val: neg ? 1 / v : v, p: { B, e: (neg ? -p : p) / q },
        wrong: [neg ? [`$-${num(v)}$`, 'exp-neg'] : [F(v, true), 'exp-neg'], [neg ? F(v, false) : `$${frac(B * p, q)}$`, neg ? 'exp-neg' : 'power-times'], [F(v * b, neg), 'off-by-one'], [F(p > 1 && v / b > 1 ? v / b : v + 1, neg), 'off-by-one']],
        why: [m`$\sqrt[${q}]{${num(B)}} = ${b}$`, m`$${b}^{${p}} = ${num(v)}$${neg ? m`, and the minus turns it over: $${frac(1, v)}$` : ''}`] };
    }),
  ],
},
{
  id: 'logs', tier: 2, title: 'Logarithms',
  idea: m`$\log_2 32$ asks a question: two to the power of what is 32? A logarithm is an exponent, and exponents add when you multiply. That is why logs turn products into sums.

This is also why training code adds up log probabilities. A product of a thousand small numbers becomes zero on a computer. A sum of a thousand logs does not.`,
  rule: m`\log(ab) = \log a + \log b \qquad \log\frac{a}{b} = \log a - \log b \qquad \log a^n = n \log a`,
  ex: { q: m`Solve $e^{3x} = 20$.`, lines: [
    [m`\ln e^{3x} = \ln 20`, 'Take the logarithm on both sides.'],
    [m`3x = \ln 20`, 'ln undoes e to the power.'],
    [m`x = \frac{\ln 20}{3}`, 'About 1. That fits, since e cubed is about 20.']] },
  trick: m`Three numbers go a long way: $\ln 2 \approx 0.69$, $\ln 10 \approx 2.3$ and $\log_2 10 \approx 3.3$.`,
  trap: m`$\log(a + b)$ is not $\log a + \log b$. There is no rule for the log of a sum.`,
  see: 28,
  gens: [
    quick('log-value', 850, 8, r => {
      const b = r.pick([2, 2, 3, 4, 5, 10]), n = r.int(2, b === 2 ? 8 : b === 3 ? 4 : 3), neg = r.f() < .35, v = b ** n;
      return { q: m`$\log_{${b}} ${neg ? frac(1, v) : num(v)}$`, a: neg ? -n : n, p: { b, v: neg ? 1 / v : v }, wrong: [[neg ? n : -n, 'exp-neg'], [neg ? -n - 1 : n + 1, 'off-by-one'], [neg ? 1 - n : n - 1, 'off-by-one'], [tidy(v / b), 'concept']],
        why: [m`$${b}$ to the power of what is $${neg ? frac(1, v) : num(v)}$?`, m`$${b}^{${neg ? -n : n}} = ${neg ? frac(1, v) : num(v)}$`] };
    }),
    quick('log-combine', 950, 12, r => {
      const b = r.pick([2, 3, 5, 10]), k = r.int(2, b === 2 ? 5 : b > 4 ? 2 : 3), c = r.not(2, 9, b), plus = r.f() < .4;
      /* log(c b^k) - log c, or log(b^i) + log(b^j) written with a spare factor */
      const A = plus ? c : c * b ** k, d = tidy(b ** k / c), B = plus ? (Number.isInteger(d) ? num(d) : frac(b ** k, c)) : num(c);
      return { q: m`$\log_{${b}} ${num(A)} ${plus ? '+' : '-'} \log_{${b}} ${B}$`, a: k, p: { b, A, B: plus ? b ** k / c : c, plus }, wrong: [[plus ? b ** k : A - c, 'log-split'], [k + 1, 'off-by-one'], [k - 1, 'off-by-one'], [b ** k, 'concept']],
        why: [plus ? m`Adding logs multiplies the numbers: $\log_{${b}} ${num(b ** k)}$` : m`Subtracting logs divides the numbers: $\log_{${b}} \frac{${num(A)}}{${num(c)}} = \log_{${b}} ${num(b ** k)}$`, m`$${b}^{${k}} = ${num(b ** k)}$, so the answer is ${k}.`] };
    }),
    quick('log-solve', 1000, 15, r => {
      const k = r.int(2, 9), c = r.not(2, 30, k, k === 2 ? 4 : 0);   /* ln 4 / 2 = ln (4/2) */
      return { q: m`Solve $e^{${k}x} = ${c}$.`, a: m`$\frac{\ln ${c}}{${k}}$`, p: { k, c }, wrong: [[m`$\ln \frac{${c}}{${k}}$`, 'log-split'], [m`$\frac{${k}}{\ln ${c}}$`, 'no-flip'], [m`$\ln ${c} - ${k}$`, 'log-split']],
        why: [m`Take ln on both sides: $${k}x = \ln ${c}$`, m`Divide by ${k}. The division is outside the logarithm.`] };
    }),
    quick('log-build', 1050, 20, r => {
      const [p, v] = r.pick([[3, 1.585], [5, 2.322], [7, 2.807]]), k = r.int(1, 4), n = p * 2 ** k;
      return { q: m`$\log_2 ${p} \approx ${v}$. What is $\log_2 ${n}$?`, a: tidy(v + k), f: x => m`$${x.toFixed(3)}$`, p: { n }, wrong: [[tidy(v * k + (k === 1 ? 2 : 0)), 'log-split'], [tidy(v * 2 ** k), 'log-split'], [tidy(v + k + 1), 'off-by-one'], [tidy(v + 2 ** k), 'log-split']],
        why: [m`$${n} = ${p} \times 2^{${k}}$`, m`$${v} + ${k} = ${(v + k).toFixed(3)}$. Every doubling adds one.`] };
    }),
  ],
},
{
  id: 'quadratics', tier: 1, title: 'Quadratics',
  idea: m`$x^2 + bx + c$ is a valley. Its lowest point is always at $x = -\frac{b}{2}$, halfway between the roots. Completing the square shows it: $x^2 + 6x + 10 = (x + 3)^2 + 1$, a square that is never negative plus 1.

To factor, look for two numbers with the right sum and the right product. The same trick finds the eigenvalues of a small matrix later on.`,
  rule: m`x^2 + bx + c = \Big(x + \frac{b}{2}\Big)^2 + c - \frac{b^2}{4} \qquad r_1 + r_2 = -b, \;\; r_1 r_2 = c`,
  ex: { q: m`Find the roots of $x^2 - 7x + 12$.`, lines: [
    [m`r_1 + r_2 = 7,\quad r_1 r_2 = 12`, 'Sum: minus the middle number. Product: the last one.'],
    [m`(x - 3)(x - 4)`, '3 and 4 do both.'],
    [m`x = 3 \;\text{ or }\; x = 4`, 'The signs in the brackets are the opposite of the roots.']] },
  trick: m`How many real roots? Look at $b^2 - 4ac$. Positive: two. Zero: one. Negative: none.`,
  trap: m`$(x + 3)$ gives the root $-3$, not 3.`,
  gens: [
    quick('quad-roots', 900, 20, r => {
      const p = r.nz(-7, 8), q = r.not(-7, 8, 0, p, -p), hi = Math.max(p, q), lo = Math.min(p, q);
      return { q: m`What is the larger root of $${poly([[1, 2], [-(p + q), 1], [p * q, 0]])}$?`, a: hi, p: { b: -(p + q), c: p * q }, wrong: [[-lo, 'sign'], [lo, 'unknown'], [-hi, 'sign'], [p + q, 'unknown']],
        why: [m`Two numbers with sum $${p + q}$ and product $${p * q}$: $${lo}$ and $${hi}$.`, m`$(x ${sg(-lo)})(x ${sg(-hi)})$, so the larger root is $${hi}$.`] };
    }),
    quick('quad-touch', 1050, 15, r => {
      const h = r.nz(-9, 9), b = 2 * h;
      return { q: m`For which $k$ does $${poly([[1, 2], [b, 1]])} + k$ have exactly one real root?`, a: h * h, p: { b }, wrong: [[2 * h * h, 'half'], [b * b, 'half'], [-h * h, 'sign'], [Math.abs(h), 'square']],
        why: [m`One root means a perfect square: $(x ${sg(h)})^2$`, m`$k = ${par(h)}^2 = ${h * h}$. Or: $b^2 - 4k = 0$.`] };
    }),
    long('quad-bottom', 1050, 45, r => {
      const h = r.nz(-6, 6), k = r.nz(-9, 9), b = -2 * h, c = h * h + k;
      return { q: m`What is the smallest value of $${poly([[1, 2], [b, 1], [c, 0]])}$?`, a: k, p: { b, c }, wrong: [[h, 'unknown'], [c + h * h, 'sign'], [c, 'concept'], [-h, 'unknown'], [-k, 'sign']],
        why: [m`The bottom is at $x = ${h}$, half of the middle number with the sign turned.`, m`Complete the square: $(x ${sg(-h)})^2 ${sg(k)}$`, m`The square is zero there, so the value is $${k}$.`] };
    }),
  ],
},
{
  id: 'sums', tier: 2, title: 'Sums and series',
  idea: m`To add $1 + 2 + \dots + n$, pair the first with the last. Every pair makes $n + 1$, and there are $\frac{n}{2}$ pairs.

When each term is a fixed fraction of the one before, the sum has a limit, even with endless terms. In reinforcement learning, a discount of 0.99 means that a reward of 1 at every step is worth 100 in total.`,
  rule: m`\sum_{i=1}^{n} i = \frac{n(n+1)}{2} \qquad \sum_{i=0}^{\infty} a r^i = \frac{a}{1 - r} \;\; (|r| < 1)`,
  ex: { q: m`Add $6 + 2 + \frac{2}{3} + \dots$ without end.`, lines: [
    [m`a = 6,\quad r = \tfrac{1}{3}`, 'Each term is a third of the one before.'],
    [m`\frac{6}{1 - \frac{1}{3}}`, 'First term over one minus the ratio.'],
    [m`6 \times \tfrac{3}{2} = 9`, '']] },
  trick: m`$1 + 2 + 4 + \dots + 2^n$ is one less than the next power of two.`,
  trap: 'Count the terms with care. From 5 to 20 there are 16 numbers, not 15.',
  see: 35,
  gens: [
    quick('sum-count', 900, 15, r => {
      const n = r.pick([10, 12, 16, 20, 25, 30, 40, 50, 60, 99, 100]);
      return { q: m`$1 + 2 + 3 + \dots + ${n}$`, a: n * (n + 1) / 2, p: { n }, wrong: [[n * (n - 1) / 2, 'off-by-one'], [n * n / 2 % 1 ? n * n : n * n / 2, 'off-by-one'], [n * (n + 1), 'half']],
        why: [m`$\frac{${n} \times ${n + 1}}{2} = ${num(n * (n + 1) / 2)}$`] };
    }),
    quick('sum-discount', 1000, 12, r => {
      const [g, h] = r.pick([[.5, 2], [.8, 5], [.9, 10], [.95, 20], [.98, 50], [.99, 100]]), a = r.int(1, 5);
      return { q: m`A reward of ${a} arrives at every step, without end, with discount $\gamma = ${g}$. What is it worth now?`, a: a * h, p: { g, a }, wrong: [[tidy(+(a / g).toFixed(2)), 'geo-ratio'], [tidy(a * h * g), 'off-by-one'], [a * h * 2, 'half'], [tidy(a * h + a), 'off-by-one']],
        why: [m`$${a} + ${a}\gamma + ${a}\gamma^2 + \dots = \frac{${a}}{1 - ${g}}$`, m`$\frac{${a}}{${num(1 - g)}} = ${a * h}$`] };
    }),
    quick('sum-doubling', 950, 10, r => {
      const n = r.int(4, 11), a = 2 ** (n + 1) - 1;
      return { q: m`$1 + 2 + 4 + 8 + \dots + ${num(2 ** n)}$`, a, p: { n }, wrong: [[2 ** (n + 1), 'off-by-one'], [2 ** n - 1, 'off-by-one'], [2 ** (n + 1) + 1, 'off-by-one'], [2 ** n * 1.5, 'concept']],
        why: [`One less than the next power of two.`, m`$2 \times ${num(2 ** n)} - 1 = ${num(a)}$`] };
    }),
    long('sum-steps', 1050, 45, r => {
      const a = r.int(2, 9), d = r.int(2, 6), n = r.int(8, 15), l = a + (n - 1) * d, s = n * (a + l) / 2;
      return { q: m`$${a} + ${a + d} + ${a + 2 * d} + \dots + ${l}$`, a: s, p: { a, d, l }, wrong: [[(n - 1) * (a + l) / 2, 'off-by-one'], [(n + 1) * (a + l) / 2, 'off-by-one'], [n * (a + l), 'half'], [s + d, 'slip']],
        why: [m`How many terms? $\frac{${l} - ${a}}{${d}} + 1 = ${n}$`, m`The average term is $\frac{${a} + ${l}}{2} = ${num((a + l) / 2)}$`, m`$${n} \times ${num((a + l) / 2)} = ${num(s)}$`] };
    }),
  ],
},
];
