import { m, num, sg, par, co, frac, poly, quick, long, pool, tidy, fact } from './kit.js';

export default [
{
  id: 'derivative', tier: 1, title: 'The derivative is a slope',
  idea: m`Zoom in on a smooth curve and it becomes a straight line. The derivative is the slope of that line: how much the output moves for a tiny move of the input.

For powers there is one rule. Bring the exponent down in front, then lower it by one. It holds for every exponent, so also for $\frac{1}{x} = x^{-1}$ and $\sqrt{x} = x^{1/2}$.`,
  rule: m`\frac{d}{dx} x^n = n x^{n-1} \qquad \frac{d}{dx} e^x = e^x \qquad \frac{d}{dx} \ln x = \frac{1}{x}`,
  ex: { q: m`What is the slope of $f(x) = 2x^3 - 5x$ at $x = 2$?`, lines: [
    [m`f'(x) = 6x^2 - 5`, 'Power down in front, then lower it by one. The slope of −5x is −5.'],
    [m`f'(2) = 6 \times 4 - 5`, 'Only now put the number in.'],
    [m`19`, 'Near x = 2, a step of 0.01 raises f by about 0.19.']] },
  trick: m`The slope of $\sqrt{x}$ is $\frac{1}{2\sqrt{x}}$. At 100 that is $\frac{1}{20}$, so $\sqrt{102} \approx 10.1$.`,
  trap: 'Put the number in after differentiating, not before. A number has slope zero.',
  see: 26,
  gens: [
    quick('der-point', 900, 20, r => {
      const a = r.nz(-3, 5), n = r.int(2, 3), b = r.nz(-9, 9), x = r.not(-3, 4, 0, 1), v = a * n * x ** (n - 1) + b;
      return { q: m`$f(x) = ${poly([[a, n], [b, 1]])}$. What is $f'(${x})$?`, a: v, p: { a, n, b, x }, wrong: [[a * x ** n + b * x, 'value-slope'], [a * n * x ** n + b, 'power-rule'], [a * x ** (n - 1) + b, 'power-rule'], [a * n * x ** (n - 1), 'slip']],
        why: [m`$f'(x) = ${poly([[a * n, n - 1], [b, 0]])}$`, m`$f'(${x}) = ${num(a * n * x ** (n - 1))} ${sg(b)} = ${num(v)}$`] };
    }),
    quick('der-negative', 1000, 15, r => {
      const a = r.int(2, 9), n = r.int(1, 5), F = (s, c, e) => m`$${s < 0 ? '-' : ''}\frac{${c}}{${e === 1 ? 'x' : `x^{${e}}`}}$`;
      return { q: m`Differentiate $\frac{${a}}{${n === 1 ? 'x' : `x^{${n}}`}}$.`, a: F(-1, a * n, n + 1), p: { a, n }, wrong: [n > 1 ? [F(-1, a * n, n - 1), 'power-rule'] : [F(-1, a, 1), 'power-rule'], [F(1, a * n, n + 1), 'sign'], n > 1 ? [m`$\frac{${a}}{${n}x^{${n - 1}}}$`, 'concept'] : [m`$${a} \ln x$`, 'int-rule'], [F(-1, a * (n + 1), n + 1), 'power-rule']],
        why: [m`Write it as a power: $${a}x^{-${n}}$`, m`Bring down $-${n}$ and lower the power by one: $-${a * n}x^{-${n + 1}}$`] };
    }),
    quick('der-known', 900, 8, r => {
      const k = r.int(2, 9);
      return r.pick([
        () => ({ q: m`Differentiate $${k} \ln x$.`, a: m`$\frac{${k}}{x}$`, p: { f: 'ln', k }, wrong: [[m`$\frac{1}{${k}x}$`, 'recall'], [m`$${k} e^x$`, 'recall'], [m`$-\frac{${k}}{x^{2}}$`, 'recall']], why: [m`The slope of $\ln x$ is $\frac{1}{x}$. The ${k} in front stays.`] }),
        () => ({ q: m`Differentiate $${k} \cos x$.`, a: m`$-${k} \sin x$`, p: { f: 'cos', k }, wrong: [[m`$${k} \sin x$`, 'sign'], [m`$-${k} \cos x$`, 'recall'], [m`$-\sin x$`, 'exp-coef']], why: [m`The slope of cosine is minus sine: at 0 the cosine is on top, and just after that it falls.`] }),
        () => ({ q: m`Differentiate $${k} \sqrt{x}$.`, a: m`$\frac{${k}}{2 \sqrt{x}}$`, p: { f: 'sqrt', k }, wrong: [[m`$\frac{${k}}{\sqrt{x}}$`, 'power-rule'], [m`$\frac{${k} \sqrt{x}}{2}$`, 'power-rule'], [m`$-\frac{${k}}{2 \sqrt{x}}$`, 'sign']], why: [m`$\sqrt{x} = x^{1/2}$, so the slope is $\frac{1}{2} x^{-1/2}$, times ${k}.`] }),
        () => ({ q: m`Differentiate $e^{x} + x^{${k}}$.`, a: m`$e^{x} + ${k}x^{${k - 1}}$`, p: { f: 'mix', k }, wrong: [[m`$x e^{x - 1} + ${k}x^{${k - 1}}$`, 'power-rule'], [m`$e^{x} + x^{${k - 1}}$`, 'power-rule'], [m`$e^{x} + ${k}x^{${k}}$`, 'power-rule']], why: [m`$e^x$ is its own slope. The power rule is for $x$ to a fixed power, not for a fixed number to the power $x$.`] }),
      ])();
    }),
  ],
},
{
  id: 'chain-rule', tier: 2, title: 'The chain rule and the product rule',
  idea: m`When one function feeds another, their slopes multiply. If the outside moves three times as fast as the inside, and the inside moves twice as fast as $x$, the whole moves six times as fast. Backpropagation is this one rule, used a billion times.

A product changes for two reasons, because each factor changes in turn. So the product rule has two terms.`,
  rule: m`\frac{d}{dx} f(g(x)) = f'(g(x)) \cdot g'(x) \qquad (uv)' = u'v + uv'`,
  ex: { q: m`Differentiate $e^{-x^2/2}$.`, lines: [
    [m`e^{-x^2/2} \cdot (\dots)`, 'Outside first: e to anything is its own derivative.'],
    [m`\Big(-\frac{x^2}{2}\Big)' = -x`, 'Then the derivative of the inside.'],
    [m`-x \, e^{-x^2/2}`, 'Multiply. This is the slope of the bell curve.']] },
  trick: m`The derivative of $\ln(\text{anything})$ is the derivative of the anything, over the anything.`,
  trap: m`$(uv)'$ is not $u'v'$. Test it with $x \cdot x$: the slope is $2x$, not 1.`,
  see: 26,
  gens: [
    quick('chain-power', 1050, 15, r => {
      const a = r.not(-5, 6, 0, 1, -1), b = r.nz(-9, 9), n = r.int(3, 7), I = `(${poly([[a, 1], [b, 0]])})`;
      return { q: m`Differentiate $${I}^{${n}}$.`, a: `$${num(a * n)}${I}^{${n - 1}}$`, p: { a, b, n }, wrong: [[`$${n}${I}^{${n - 1}}$`, 'inner'], [`$${num(a * n)}${I}^{${n}}$`, 'power-rule'], [`$${num(a)}${I}^{${n - 1}}$`, 'power-rule'], [`$${num(a + n)}${I}^{${n - 1}}$`, 'concept']],
        why: [m`Outside: $${n}${I}^{${n - 1}}$`, m`Inside: the slope of $${poly([[a, 1], [b, 0]])}$ is $${a}$`, m`$${n} \times ${par(a)} = ${n * a}$ goes in front.`] };
    }),
    quick('chain-mixed', 1150, 20, r => {
      const a = r.int(2, 7), n = r.int(2, 4), X = p => p === 1 ? 'x' : `x^{${p}}`;
      return r.pick([
        () => ({ q: m`Differentiate $e^{-${a}${X(n)}}$.`, a: m`$-${a * n}${X(n - 1)} e^{-${a}${X(n)}}$`, p: { f: 'exp', a, n }, wrong: [[m`$e^{-${a}${X(n)}}$`, 'inner'], [m`$${a * n}${X(n - 1)} e^{-${a}${X(n)}}$`, 'sign'], [m`$-${a}${X(n)} e^{-${a}${X(n)}}$`, 'power-rule']], why: [m`e to anything is its own derivative.`, m`Times the derivative of the inside: $-${a * n}${X(n - 1)}$`] }),
        () => ({ q: m`Differentiate $\ln(${X(n)} + ${a})$.`, a: m`$\frac{${n}${X(n - 1)}}{${X(n)} + ${a}}$`, p: { f: 'ln', a, n }, wrong: [[m`$\frac{1}{${X(n)} + ${a}}$`, 'inner'], [m`$\frac{1}{${n}${X(n - 1)}}$`, 'inner'], [m`$\frac{${n}}{x}$`, 'log-split']], why: [m`One over the inside: $\frac{1}{${X(n)} + ${a}}$`, m`Times the derivative of the inside: $${n}${X(n - 1)}$`] }),
        () => ({ q: m`Differentiate $\sin(${a}${X(n)})$.`, a: m`$${a * n}${X(n - 1)} \cos(${a}${X(n)})$`, p: { f: 'sin', a, n }, wrong: [[m`$\cos(${a}${X(n)})$`, 'inner'], [m`$\cos(${a * n}${X(n - 1)})$`, 'inner'], [m`$-${a * n}${X(n - 1)} \cos(${a}${X(n)})$`, 'sign']], why: [m`Outside: sine becomes cosine, and the inside stays as it is.`, m`Times the derivative of the inside: $${a * n}${X(n - 1)}$`] }),
      ])();
    }),
    long('chain-product', 1200, 60, r => {
      const n = r.int(2, 5), k = r.nz(-4, 5), X = p => p === 1 ? 'x' : `x^{${p}}`, E = `e^{${co(k)}x}`;
      return { q: m`Differentiate $${X(n)} ${E}$.`, a: m`$${X(n - 1)}(${n} ${k < 0 ? '-' : '+'} ${Math.abs(k) === 1 ? '' : Math.abs(k)}x) ${E}$`, p: { n, k }, wrong: [[m`$${num(n * k)}${X(n - 1)} ${E}$`, 'product'], k === 1 ? [m`$${X(n - 1)}(${n} - x) ${E}$`, 'sign'] : [m`$${X(n - 1)}(${n} + x) ${E}$`, 'inner'], [m`$${n}${X(n - 1)} ${E}$`, 'product'], [m`$${X(n)}(${n} ${k < 0 ? '-' : '+'} ${Math.abs(k) === 1 ? '' : Math.abs(k)}x) ${E}$`, 'power-rule']],
        why: [m`First factor takes its turn: $${n}${X(n - 1)} ${E}$`, m`Then the second: $${X(n)} \cdot ${par(k)} ${E}$`, m`Both share $${X(n - 1)} ${E}$. Pull it out.`] };
    }),
    quick('chain-sigmoid', 1150, 12, r => {
      const p = r.pick([.1, .2, .3, .4, .5, .6, .7, .8, .9]);
      return { q: m`The sigmoid $\sigma(z) = \frac{1}{1 + e^{-z}}$ gives ${p} at some $z$. What is its slope there?`, a: tidy(p * (1 - p)), p: { p }, wrong: [[tidy(1 - p), 'complement'], [tidy(p * p), 'recall'], [p, 'value-slope'], [1, 'recall'], [.25, 'recall']],
        why: [m`$\sigma' = \sigma(1 - \sigma)$`, m`$${p} \times ${num(1 - p)} = ${num(p * (1 - p))}$. It is never more than a quarter.`] };
    }),
  ],
},
{
  id: 'extremes', tier: 2, title: 'Highest and lowest points',
  idea: m`At the top of a hill or the bottom of a valley, the ground is flat. So set the derivative to zero and solve. Then ask which of the two it is: the second derivative is positive in a valley and negative on a hill.

Most real problems have a constraint, like a fixed length of fence. Use it to get rid of one variable before you differentiate.`,
  rule: m`f'(a) = 0,\; f''(a) > 0 \Rightarrow \text{minimum} \qquad f'(a) = 0,\; f''(a) < 0 \Rightarrow \text{maximum}`,
  ex: { q: 'You have 40 m of fence for a field along a river. The river side needs none. What is the largest area?', lines: [
    [m`2w + l = 40`, 'The constraint: two sides and one front.'],
    [m`A = w(40 - 2w) = 40w - 2w^2`, 'Now there is only one variable.'],
    [m`40 - 4w = 0 \;\Rightarrow\; w = 10`, 'Flat at the top.'],
    [m`A = 10 \times 20 = 200`, 'Square metres. A square field would give less.']] },
  trick: 'A parabola needs no calculus. Its top lies halfway between its two roots.',
  trap: m`$f'(a) = 0$ alone proves nothing. $x^3$ is flat at zero and has no extreme point there.`,
  see: 22,
  gens: [
    long('ext-cubic', 1100, 45, r => {
      const a = r.int(1, 6), k = r.pick([1, 1, 2, -1]), c = r.int(-9, 9), min = r.f() < .5, at = (k > 0) === min ? a : -a;
      return { q: m`$f(x) = ${poly([[k, 3], [-3 * k * a * a, 1], [c, 0]])}$ has a local ${min ? 'minimum' : 'maximum'} at which $x$?`, a: at, p: { k, a, c, min }, wrong: [[-at, 'max-min'], [0, 'concept'], [a > 1 ? at * a : at * 3, 'no-root'], [k * (at ** 3 - 3 * a * a * at) + c, 'unknown']],
        why: [m`$f'(x) = ${poly([[3 * k, 2], [-3 * k * a * a, 0]])} = 0$, so $x = \pm ${a}$`, m`$f''(x) = ${num(6 * k)}x$`, m`At $x = ${at}$ it is ${min ? 'positive, a valley' : 'negative, a hill'}.`] };
    }),
    long('ext-fence', 1150, 60, r => {
      const river = r.f() < .5, P = (river ? 4 : 4) * r.int(4, 25), a = river ? P * P / 8 : P * P / 16;
      return { q: `You have ${P} m of fence for a rectangular field${river ? ' along a river. The river side needs none' : ''}. What is the largest area?`, a, f: n => m`$${num(n)}\ \text{m}^2$`, p: { P, river }, wrong: [[river ? P * P / 16 : P * P / 8, 'constraint'], [P * P / 4, 'constraint'], [river ? tidy(P * P / 9) : P * P / 32, 'constraint'], [river ? P * P / 32 : P, 'half']].map(([v, t]) => [Math.round(v), t]),
        why: river ? [m`$l = ${P} - 2w$, so $A = ${P}w - 2w^2$`, m`$${P} - 4w = 0$, so $w = ${P / 4}$ and $l = ${P / 2}$`, m`$${P / 4} \times ${P / 2} = ${num(a)}$`] : [m`$l = ${P / 2} - w$, so $A = ${P / 2}w - w^2$`, m`$${P / 2} - 2w = 0$, so $w = l = ${P / 4}$. It is a square.`, m`$${P / 4}^2 = ${num(a)}$`] };
    }),
    quick('ext-second', 1000, 12, pool([
      [m`$f'(2) = 0$ and $f''(2) = 5$. What is at $x = 2$?`, 'A local minimum', [['A local maximum', 'max-min'], ['An inflection point', 'concept'], ['It cannot be decided', 'concept']], ['A positive second derivative means the slope is growing: from down, through flat, to up. That is a valley.']],
      [m`$f'(1) = 0$ and $f''(1) = -3$. What is at $x = 1$?`, 'A local maximum', [['A local minimum', 'max-min'], ['An inflection point', 'concept'], ['It cannot be decided', 'concept']], ['The slope is falling: from up, through flat, to down. That is a hill.']],
      [m`$f'(0) = 0$ and $f''(0) = 0$. What is at $x = 0$?`, 'It cannot be decided from this', [['A local minimum', 'concept'], ['A local maximum', 'concept'], ['An inflection point, always', 'concept']], [m`$x^4$ has a minimum there, $-x^4$ a maximum and $x^3$ neither. All three fit.`]],
      [m`$f''(x) > 0$ everywhere. How many local minima can $f$ have?`, 'At most one', [['Exactly two', 'concept'], ['As many as you like', 'concept'], ['None', 'max-min']], [m`The function is convex. It turns at most once. $e^x$ is convex and has none at all.`]],
    ])),
  ],
},
{
  id: 'integral', tier: 2, title: 'Integrals add up slices',
  idea: m`An integral adds up infinitely many thin slices. The surprise is that you can find the total by running differentiation backwards: find a function whose slope is the one you have, and take its value at the end minus its value at the start.

Area below the axis counts as negative. That is often useful: a function that is a mirror image with the sign turned, such as $x^3$, cancels to zero around the origin.`,
  rule: m`\int x^n \, dx = \frac{x^{n+1}}{n+1} + C \qquad \int_a^b f(x)\,dx = F(b) - F(a)`,
  ex: { q: m`Work out $\int_0^3 (x^2 + 2)\,dx$.`, lines: [
    [m`F(x) = \frac{x^3}{3} + 2x`, 'Raise each power and divide by the new one.'],
    [m`F(3) = 9 + 6`, 'Value at the end.'],
    [m`F(3) - F(0) = 15`, 'Rough check: the function runs from 2 to 11 over a width of 3, so between 6 and 33.']] },
  trick: 'Look for symmetry before you calculate. Odd functions vanish on a symmetric interval, and even ones are twice the right half.',
  trap: m`$\int e^{3x}dx$ is $\frac{1}{3}e^{3x}$, not $3e^{3x}$. Differentiate your answer and see whether you get back.`,
  see: 10,
  gens: [
    long('int-power', 1000, 45, r => {
      const n = r.int(1, 3), a = (n + 1) * r.int(1, 3), b = r.int(1, 3), c = r.int(0, 5), v = a * b ** (n + 1) / (n + 1) + c * b;
      return { q: m`$\displaystyle\int_0^{${b}} (${poly([[a, n], [c, 0]])})\,dx$`, a: v, p: { a, n, b, c }, wrong: [[a * b ** (n + 1) + c * b, 'int-rule'], [a * b ** n + c, 'value-slope'], [a * n * b ** (n - 1), 'int-rule'], [a * b ** (n + 1) / (n + 1) + c, 'slip'], [v + b, 'slip']],
        why: [m`$F(x) = ${poly([[a / (n + 1), n + 1], [c, 1]])}$`, m`$F(${b}) - F(0) = ${num(v)}$`] };
    }),
    quick('int-back', 1050, 12, r => {
      const k = r.int(2, 7), a = r.int(2, 9), X = p => p === 1 ? 'x' : `x^{${p}}`;
      return r.pick([
        () => ({ q: m`$\displaystyle\int e^{${k}x}\,dx$`, a: m`$\frac{1}{${k}} e^{${k}x} + C$`, p: { f: 'exp', k }, wrong: [[m`$${k} e^{${k}x} + C$`, 'int-rule'], [m`$e^{${k}x} + C$`, 'inner'], [m`$\frac{1}{${k + 1}} e^{${k + 1}x} + C$`, 'power-rule']], why: [m`Differentiating $e^{${k}x}$ brings out a ${k}, so divide by it.`] }),
        () => ({ q: m`$\displaystyle\int \frac{${a}}{x}\,dx \quad (x > 0)$`, a: m`$${a} \ln x + C$`, p: { f: 'inv', a }, wrong: [[m`$-\frac{${a}}{x^{2}} + C$`, 'int-rule'], [m`$\ln x + C$`, 'exp-coef'], [m`$\frac{${a}}{x^{2}} + C$`, 'power-rule']], why: [m`The power rule would divide by zero here. The function with slope $\frac{1}{x}$ is $\ln x$.`] }),
        () => ({ q: m`$\displaystyle\int \cos(${k}x)\,dx$`, a: m`$\frac{1}{${k}} \sin(${k}x) + C$`, p: { f: 'cos', k }, wrong: [[m`$-${k} \sin(${k}x) + C$`, 'int-rule'], [m`$${k} \sin(${k}x) + C$`, 'inner'], [m`$-\frac{1}{${k}} \sin(${k}x) + C$`, 'sign']], why: [m`The slope of $\sin(${k}x)$ is $${k}\cos(${k}x)$. Divide by ${k}.`] }),
        () => ({ q: m`$\displaystyle\int \frac{${a}}{x^{${k}}}\,dx$`, a: m`$-\frac{${a}}{${k === 2 ? 'x' : `${k - 1}${X(k - 1)}`}} + C$`, p: { f: 'neg', a, k }, wrong: [[m`$-\frac{${a * k}}{x^{${k + 1}}} + C$`, 'int-rule'], [m`$\frac{${a}}{${k === 2 ? 'x' : `${k - 1}${X(k - 1)}`}} + C$`, 'sign'], [m`$-\frac{${a}}{${k + 1}x^{${k + 1}}} + C$`, 'power-rule']], why: [m`Raise the power $-${k}$ by one: $-${k - 1}$. Divide by that.`] }),
      ])();
    }),
    quick('int-symmetry', 1100, 12, r => {
      const a = r.int(1, 6), c = r.int(2, 9), o = r.pick(['x^3', m`\sin x`, 'x^5', 'x', m`x \cos x`]);
      return { q: m`$\displaystyle\int_{-${a}}^{${a}} (${o} + ${c})\,dx$`, a: 2 * a * c, p: { a, c, o }, wrong: [[0, 'concept'], [a * c, 'half'], [2 * a ** 2 * c + (a === 1 ? 1 : 0), 'slip'], [c, 'concept'], [2 * a + c, 'concept']],
        why: [m`$${o}$ on the left cancels $${o}$ on the right.`, m`Left over is a rectangle: $${2 * a} \times ${c} = ${2 * a * c}$`] };
    }),
    long('int-parts', 1400, 90, r => {
      const k = r.int(2, 6), c = r.int(1, 3), g = r.int(1, 2), v = [c * g, k ** (g + 1)], F = (a, b) => `$${frac(a, b)}$`;
      return { q: m`$\displaystyle\int_0^{\infty} ${co(c)}${g === 1 ? 'x' : 'x^2'} e^{-${k}x}\,dx$`, a: F(...v), val: v[0] / v[1], p: { k, c, g }, wrong: [[F(c, k), 'concept'], [F(-c * g, k ** (g + 1)), 'sign'], [F(c * g, k ** g + (g === 1 ? k * k * k - k : 0)), 'off-by-one'], [F(c, k ** (g + 1) * (g === 1 ? 2 : 1)), 'factorial']],
        why: [m`By parts, the power goes down by one each time and a factor $\frac{1}{${k}}$ comes out.`, m`$\int_0^\infty x^n e^{-kx}dx = \frac{n!}{k^{n+1}}$`, m`$${c === 1 ? '' : `${c} \\times `}\frac{${g}}{${k}^{${g + 1}}} = ${frac(...v)}$`] };
    }),
  ],
},
{
  id: 'taylor', tier: 3, title: 'Taylor: a curve from one point',
  idea: m`Close to a point, a smooth function is nearly its tangent line. Add a term for the bend and it is closer still. A Taylor series carries on like that, one derivative at a time.

For mental arithmetic, the first term is often enough. $e^{0.03}$ is about 1.03. $\sqrt{1.06}$ is about 1.03. $\ln 1.05$ is about 0.05.`,
  rule: m`f(x) \approx f(0) + f'(0)\,x + \frac{f''(0)}{2}x^2 + \dots \qquad (1 + x)^n \approx 1 + nx`,
  ex: { q: m`Estimate $\sqrt{104}$.`, lines: [
    [m`\sqrt{100 \times 1.04} = 10\,(1.04)^{1/2}`, 'Pull out what you know. What is left is close to 1.'],
    [m`10\,\big(1 + \tfrac{1}{2} \times 0.04\big)`, 'One plus n times x.'],
    [m`10.2`, 'The true value is 10.198.']] },
  trick: m`Rule of 72: money that grows by $p$ percent a year doubles in about $\frac{72}{p}$ years. It comes from $\ln(1 + x) \approx x$.`,
  trap: 'The n-th term is divided by n factorial. The square term has a half in front of it.',
  see: 15,
  gens: [
    quick('tay-first', 1050, 12, r => {
      const x = r.pick([.02, .03, .04, .05, .06, .08]), F = n => m`$${tidy(n)}$`;
      const [q, a, w, w2, t] = r.pick([[m`e^{${x}}`, 1 + x, 1 + 2 * x, 1 - x, Math.exp(x)], [m`\sqrt{${1 + x}}`, 1 + x / 2, 1 + x, 1 + 2 * x, Math.sqrt(1 + x)], [m`\ln ${1 + x}`, x, 1 + x, x / 2, Math.log(1 + x)], [m`\frac{1}{${1 + x}}`, 1 - x, 1 + x, 1 - 2 * x, 1 / (1 + x)], [m`${1 + x}^{5}`, 1 + 5 * x, 1 + x, 1 + 3 * x, (1 + x) ** 5], [m`e^{-${x}}`, 1 - x, 1 + x, 1 - 2 * x, Math.exp(-x)]]);
      return { q: m`Which is closest to $${q}$?`, a: tidy(a), f: F, val: t, near: true, p: { t }, wrong: [[tidy(w), w === 1 + x ? 'power-times' : 'half'], [tidy(w2), 'half'], [tidy(a + 5 * x + .1), 'place'], [tidy(1 + x / 10), 'place']],
        why: [m`Close to zero, the first step of the series is enough: $${q} \approx ${num(a)}$`, m`The true value is ${t.toFixed(4)}.`] };
    }),
    quick('tay-second', 1150, 15, r => {
      const x = r.pick([.1, .2, .3, .4]), h = r.f() < .5, c = r.f() < .5, a = c ? 1 - x * x / 2 : 1 + x + x * x / 2;
      return { q: m`Estimate $${c ? m`\cos ${x}` : `e^{${x}}`}$ with the terms up to $x^2$.`, a: tidy(a), p: { x, c }, wrong: [[tidy(c ? 1 - x * x : 1 + x + x * x), 'factorial'], [tidy(c ? 1 + x * x / 2 : 1 - x + x * x / 2), 'sign'], [tidy(c ? 1 - x : 1 + x), 'slip'], [tidy(c ? 1 - x / 2 : 1 + x / 2), 'square']],
        why: [m`$${c ? m`\cos x \approx 1 - \frac{x^2}{2}` : m`e^x \approx 1 + x + \frac{x^2}{2}`}$`, m`$${x}^2 = ${num(x * x)}$, and half of it is ${num(x * x / 2)}. The answer is ${num(a)}.`] };
    }),
    long('tay-term', 1200, 40, r => {
      const k = r.int(2, 5), n = r.int(2, 4);
      return { q: m`What is the coefficient of $x^{${n}}$ in the series of $e^{${k}x}$ around 0?`, a: `$${frac(k ** n, fact(n))}$`, val: k ** n / fact(n), p: { k, n }, wrong: [[`$${k ** n}$`, 'factorial'], [`$${frac(k, fact(n))}$`, 'inner'], [`$${frac(k ** n, n + (n === 2 ? 1 : 0))}$`, 'factorial'], [`$${frac(1, fact(n))}$`, 'inner']],
        why: [m`$e^u = 1 + u + \frac{u^2}{2!} + \frac{u^3}{3!} + \dots$ with $u = ${k}x$`, m`$\frac{(${k}x)^{${n}}}{${n}!} = \frac{${k ** n}}{${fact(n)}}x^{${n}}$`] };
    }),
  ],
},
{
  id: 'change', tier: 3, title: 'Differential equations: rules for change',
  idea: m`A differential equation gives the slope at every point and asks for the curve. The most important one says that the change is proportional to what is there: $y' = ky$. Its answer is always an exponential. Money, bacteria, radioactive atoms and forgetting all follow it.

Add a constant supply, $y' = a - by$, and the value settles where supply and loss balance.`,
  rule: m`y' = ky \;\Rightarrow\; y = y_0 e^{kt} \qquad y' = a - by \;\to\; y_\infty = \frac{a}{b}`,
  ex: { q: m`Solve $y' = \frac{x}{y}$ with $y(0) = 3$. What is $y(4)$?`, lines: [
    [m`y\,dy = x\,dx`, 'Separate: every y on one side, every x on the other.'],
    [m`\frac{y^2}{2} = \frac{x^2}{2} + C`, 'Integrate both sides.'],
    [m`y^2 = x^2 + 9`, 'The start, y(0) = 3, fixes the constant.'],
    [m`y(4) = \sqrt{25} = 5`, '']] },
  trick: 'Half-lives are quicker than exponentials. After ten of them, a thousandth is left.',
  trap: 'Two half-lives leave a quarter, not nothing.',
  see: 1,
  gens: [
    quick('ode-half', 950, 15, r => {
      const h = r.pick([3, 4, 5, 6, 8, 12]), n = r.int(2, 5), a = r.int(1, 9), s = a * 2 ** n;
      return { q: `A medicine has a half-life of ${h} hours. Of ${s} mg, how much is left after ${h * n} hours?`, a, f: v => `${num(v)} mg`, p: { h, t: h * n, s }, wrong: [[a * 2, 'off-by-one'], [tidy(a / 2), 'off-by-one'], [tidy(+(s / n).toFixed(1)), 'linear'], [0, 'linear']],
        why: [`${h * n} hours are ${n} half-lives.`, m`$${s} \div 2^{${n}} = ${a}$`] };
    }),
    quick('ode-solve', 1050, 12, r => {
      const k = r.not(-6, 6, 0, 1, -1), c = r.not(2, 9, Math.abs(k));
      return { q: m`$y' = ${k}y$ and $y(0) = ${c}$. What is $y(t)$?`, a: m`$${c} e^{${k}t}$`, p: { k, c }, wrong: [[m`$${k} e^{${c}t}$`, 'unknown'], [m`$${c} + e^{${k}t}$`, 'concept'], [m`$${c} e^{${-k}t}$`, 'sign'], [m`$${c} ${k < 0 ? '-' : '+'} ${Math.abs(k)}t$`, 'linear']],
        why: [m`The slope is ${k} times the value, and only $e^{${k}t}$ does that.`, m`At $t = 0$ it has to be ${c}, so ${c} goes in front.`] };
    }),
    quick('ode-settle', 1100, 12, r => {
      const b = r.int(2, 9), y = r.int(2, 12), a = b * y;
      return { q: m`$y' = ${a} - ${b}y$. Where does $y$ settle?`, a: y, p: { a, b }, wrong: [[a - b, 'concept'], [a, 'concept'], [0, 'concept'], [b, 'unknown'], [y + 1, 'slip']],
        why: [m`It settles where nothing changes: $${a} - ${b}y = 0$`, m`$y = ${a} \div ${b} = ${y}$, wherever it starts.`] };
    }),
    long('ode-separate', 1350, 90, r => {
      const [a, b, c] = r.pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [6, 8, 10], [8, 6, 10], [8, 15, 17], [9, 12, 15]]);
      return { q: m`$y' = \frac{x}{y}$ and $y(0) = ${a}$. What is $y(${b})$?`, a: c, p: { a, b }, wrong: [[a + b, 'norm'], [c * c, 'no-root'], [tidy(a + b * b / 2), 'concept'], [c + 1, 'slip'], [tidy(+(b / a).toFixed(2)), 'value-slope']],
        why: [m`Separate and integrate: $y^2 = x^2 + C$`, m`$y(0) = ${a}$ gives $C = ${a * a}$`, m`$y(${b}) = \sqrt{${b * b} + ${a * a}} = ${c}$`] };
    }),
  ],
},
];
