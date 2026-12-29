import { m, num, sg, par, co, frac, sum, quick, long, pool, pct, tidy, row } from './kit.js';
const F = (a, b) => `$${frac(a, b)}$`;

export default [
{
  id: 'softmax', tier: 2, title: 'Logits, softmax and temperature',
  idea: m`A network gives scores, called logits, that can be any number. Softmax turns them into probabilities: take $e$ to the power of each, and divide by the sum. Only the differences between logits matter. A lead of 1 makes an option about 2.7 times as likely, a lead of 2.3 ten times.

Temperature divides the logits first. A low temperature stretches the differences, so the favourite wins more often. A high one flattens them.`,
  rule: m`p_i = \frac{e^{z_i / T}}{\sum_j e^{z_j / T}} \qquad \frac{p_i}{p_j} = e^{(z_i - z_j)/T}`,
  ex: { q: m`The logits are $\ln 6$, $\ln 3$ and $0$. What are the probabilities?`, lines: [
    [m`e^{\ln 6} = 6, \quad e^{\ln 3} = 3, \quad e^0 = 1`, 'Exponentiate. Zero becomes 1, not 0.'],
    [m`6 + 3 + 1 = 10`, 'The sum.'],
    [m`0.6, \; 0.3, \; 0.1`, '']] },
  trick: 'With two options, softmax is the sigmoid of the difference.',
  trap: 'Add 100 to every logit and nothing changes. Multiply every logit by 2 and a lot changes.',
  see: 31,
  gens: [
    quick('sft-logits', 1150, 20, r => {
      const a = r.int(2, 9), b = r.not(1, 6, a), two = r.f() < .4, t = two ? a + 1 : a + b + 1, L = x => x === 1 ? '0' : m`\ln ${x}`;
      return { q: two ? m`The logits are $${L(a)}$ and $0$. What is the probability of the first?` : m`The logits are $${L(a)}$, $${L(b)}$ and $0$. What is the probability of the first?`, a: F(a, t), val: a / t, p: { a, b: two ? 0 : b }, wrong: [[F(a, t - 1), 'softmax'], [F(1, t), 'complement'], [F(1, two ? 2 : 3), 'concept'], [F(a - 1, t), 'slip'], [F(a, t + 1), 'slip']],
        why: [two ? m`Exponentiate: ${a} and 1. A logit of 0 becomes 1.` : m`Exponentiate: ${a}, ${b} and 1. A logit of 0 becomes 1.`, m`$${frac(a, t)}$`] };
    }),
    quick('sft-temperature', 1250, 25, r => {
      const [k, T, v] = r.pick([[9, 2, 3], [16, 2, 4], [4, 2, 2], [25, 2, 5], [100, 2, 10], [3, .5, 9], [2, .5, 4], [8, 3, 2], [27, 3, 3], [5, .5, 25], [2, .25, 16]]);
      return { q: m`At temperature 1, token A is ${k} times as likely as token B. How many times as likely is it at temperature ${T}?`, a: v, p: { k, T }, wrong: [[tidy(+(k / T).toFixed(1)), 'softmax'], [tidy(k * T), 'softmax'], [k, 'concept'], [T > 1 ? k ** 2 : tidy(+Math.sqrt(k).toFixed(1)), 'no-flip']],
        why: [m`The ratio is $e^{\Delta / T}$, so it becomes $${k}^{1/${T}}$.`, m`$${k}^{${num(+(1 / T).toFixed(3))}} ${T === 3 ? '\\approx' : '='} ${v}$. ${T > 1 ? 'Warmer is flatter.' : 'Colder is sharper.'}`] };
    }),
    quick('sft-facts', 1050, 12, pool([
      ['You add 5 to every logit. What happens to the softmax output?', 'Nothing', [['The largest probability grows', 'softmax'], ['All probabilities grow', 'softmax'], ['It becomes flatter', 'softmax']], [m`The factor $e^5$ appears on top and below and cancels.`]],
      ['The temperature goes to zero. What does sampling become?', 'Always picking the largest logit', [['A uniform choice', 'complement'], ['Always picking the smallest logit', 'complement'], ['Unchanged', 'concept']], ['The differences grow without limit, so the favourite takes everything.']],
      ['The temperature goes to infinity. What does sampling become?', 'A uniform choice', [['Always picking the largest logit', 'complement'], ['Unchanged', 'concept'], ['Always the first token', 'concept']], ['All the differences shrink to zero, so every option is equally likely.']],
      [m`Attention divides by $\sqrt{d}$ before the softmax. Why?`, m`Dot products of $d$ terms have a spread of about $\sqrt{d}$`, [['To make the probabilities add up to 1', 'concept'], ['To save memory', 'concept'], [m`Dot products grow like $d^2$`, 'square']], ['Variances add over d independent terms. Without the division, softmax saturates and its gradient vanishes.']],
      [m`What is the gradient of the cross-entropy with respect to the logits?`, m`$p - y$: prediction minus target`, [[m`$y - p$`, 'sign'], [m`$\frac{y}{p}$`, 'inner'], [m`$p(1 - p)$`, 'recall']], ['It is as simple as the squared error of a linear model. That is why softmax and cross-entropy belong together.']],
    ])),
  ],
},
{
  id: 'entropy', tier: 3, title: 'Entropy, cross-entropy and KL',
  idea: m`Surprise is $-\log_2 p$. Something with a chance of one half carries 1 bit, one in eight carries 3 bits. Entropy is the average surprise when you know the true probabilities. It is also the least number of bits per symbol that any code can reach.

Cross-entropy is the average surprise when you believe $q$ and the truth is $p$. It is never less than the entropy. The extra is the KL divergence, the price of being wrong.`,
  rule: m`H(p) = -\sum p \log_2 p \qquad H(p, q) = -\sum p \log_2 q \qquad D_{KL}(p \| q) = H(p, q) - H(p)`,
  ex: { q: m`What is the entropy of $\big(\frac{1}{2}, \frac{1}{4}, \frac{1}{4}\big)$?`, lines: [
    [m`1, \; 2, \; 2 \text{ bits}`, 'The surprise of each outcome.'],
    [m`\tfrac{1}{2} \cdot 1 + \tfrac{1}{4} \cdot 2 + \tfrac{1}{4} \cdot 2`, 'Weighted by how often it happens.'],
    [m`1.5 \text{ bits}`, 'Less than the 1.58 bits of three equal options.']] },
  trick: 'Perplexity is 2 to the power of the loss in bits: among how many equal options the model is choosing. For a loss in nats, use e.',
  trap: 'KL is not a distance. Swap the two distributions and the number changes.',
  see: 28,
  gens: [
    quick('ent-uniform', 950, 10, r => {
      const n = r.int(2, 10), p = r.f() < .4, a = p ? 2 ** n : n;
      return { q: p ? `A language model has a loss of ${n} bits per token. What is its perplexity?` : `What is the entropy, in bits, of a choice among ${num(2 ** n)} equally likely options?`, a, p: { n, p }, wrong: p ? [[n, 'log-split'], [2 * n, 'power-times'], [2 ** (n + 1), 'off-by-one'], [n * n, 'square'], [2 ** (n - 1), 'off-by-one']] : [[2 ** n, 'log-split'], [n + 1, 'off-by-one'], [n - 1, 'off-by-one'], [2 ** (n - 1), 'half']],
        why: p ? [m`$2^{${n}} = ${num(a)}$: as unsure as with ${num(a)} equal options.`] : [m`$\log_2 ${num(2 ** n)} = ${n}$ yes-or-no questions.`] };
    }),
    long('ent-value', 1200, 60, r => {
      const e = r.shuffle(r.pick([[1, 2, 2], [1, 2, 3, 3], [2, 2, 2, 2], [1, 3, 3, 3, 3], [2, 2, 2, 3, 3], [1, 2, 4, 4, 4, 4]])), v = sum(e.map(k => k / 2 ** k)), n = e.length, L = e.map(k => m`\frac{1}{${2 ** k}}`).join(m`,\ `);
      return { q: m`What is the entropy of $\big(${L}\big)$ in bits?`, a: v, p: { e }, wrong: [[sum(e) / n === v ? v + .5 : tidy(+(sum(e) / n).toFixed(2)), 'avg'], [sum(e), 'concept'], [tidy(v + .25), 'slip'], [tidy(v - .25), 'slip'], [tidy(-v), 'sign']],
        why: [m`Surprise of each: $${e.join(',\\ ')}$ bits`, m`$${e.map(k => m`\frac{${k}}{${2 ** k}}`).join(' + ')} = ${num(v)}$`] };
    }),
    quick('ent-loss', 1050, 20, r => {
      const e = Array.from({ length: r.pick([2, 4]) }, () => r.int(1, 5)); while (sum(e) % 2 || e.every(x => x === e[0])) e[0] = r.int(1, 6);
      const v = sum(e) / e.length;
      return { q: m`A model gives the right tokens the probabilities $${e.map(k => frac(1, 2 ** k)).join(',\\ ')}$. What is its loss in bits per token?`, a: v, p: { e }, wrong: [[sum(e), 'avg'], [tidy(-v), 'sign'], [2 ** v % 1 ? v + 1 : 2 ** v, 'concept'], [v + .5, 'slip'], [Math.max(...e) + 1, 'concept']],
        why: [m`Surprise of each: $${e.join(',\\ ')}$ bits`, m`Average: $${sum(e)} \div ${e.length} = ${num(v)}$`] };
    }),
    long('ent-kl', 1350, 75, r => {
      const S = [[1, 2, 2], [2, 1, 2], [2, 2, 1]], T = [[1, 2, 3, 3], [2, 1, 3, 3], [3, 3, 1, 2], [2, 2, 2, 2], [3, 1, 2, 3], [1, 3, 2, 3]], G = r.f() < .4 ? S : T, p = r.pick(G), q = r.pick(G.filter(x => x !== p)), kl = (a, b) => sum(a.map((k, i) => (b[i] - k) / 2 ** k)), v = kl(p, q), H = sum(p.map(k => k / 2 ** k)), L = a => a.map(k => m`\frac{1}{${2 ** k}}`).join(m`,\ `);
      return { q: m`$p = \big(${L(p)}\big)$ and $q = \big(${L(q)}\big)$. What is $D_{KL}(p \| q)$ in bits?`, a: v, p: { p, q }, wrong: [[kl(q, p), 'kl-swap'], [tidy(v + H), 'concept'], [0, 'concept'], [tidy(-v), 'sign'], [tidy(v + .25), 'slip'], [tidy(v * 2), 'half']],
        why: [m`Extra bits of each outcome, $\log_2 \frac{p}{q}$: $${p.map((k, i) => q[i] - k).join(',\\ ')}$`, m`Weighted by $p$: $${p.map((k, i) => q[i] - k ? m`\frac{${q[i] - k}}{${2 ** k}}` : '0').join(' + ')} = ${num(v)}$`] };
    }),
  ],
},
{
  id: 'descent', tier: 2, title: 'Gradient descent by hand',
  idea: m`Look at the slope, take a step downhill, repeat. The learning rate sets the size of the step. On a parabola with curvature $k$, each step multiplies the distance to the bottom by $1 - \eta k$.

That small formula explains a lot. If $\eta k$ is tiny, it crawls. If it is 1, one step does it. Above 2, every step lands further away and the loss explodes. The steepest direction sets the limit, and the flattest one sets how long you wait.`,
  rule: m`w \leftarrow w - \eta \nabla L(w) \qquad L = \tfrac{k}{2} w^2: \;\; w \leftarrow (1 - \eta k)\, w, \;\; \text{stable for } \eta < \frac{2}{k}`,
  ex: { q: m`$L = (w - 3)^2$, $w = 5$, $\eta = 0.1$. Take one step.`, lines: [
    [m`L' = 2(w - 3) = 4`, 'The slope at 5.'],
    [m`w = 5 - 0.1 \times 4`, 'Against the slope.'],
    [m`w = 4.6`, 'The distance to 3 went from 2 to 1.6: times 0.8, which is 1 − 0.1 × 2.']] },
  trick: 'Loss explodes: halve the learning rate a few times. Loss crawls: double it.',
  trap: 'The gradient points uphill. The minus sign is the whole algorithm.',
  see: 27,
  gens: [
    quick('gdc-step', 1000, 20, r => {
      const a = r.nz(-5, 8), d = r.nz(-4, 5), w = a + d, e = r.pick([.1, .2, .25, .4, .05]), v = tidy(w - e * 2 * d);
      return { q: m`$L(w) = (w ${sg(-a)})^2$ and $w = ${w}$. Where are you after one step of gradient descent with learning rate ${e}?`, a: v, p: { a, w, e }, wrong: [[tidy(w + e * 2 * d), 'uphill'], [tidy(w - e * d), 'half'], [tidy(w - e * d * d), 'value-slope'], [w - 2 * d, 'concept'], [tidy(v + e), 'slip']],
        why: [m`Slope: $2(${num(w)} ${sg(-a)}) = ${2 * d}$`, m`$${num(w)} - ${e} \times ${par(2 * d)} = ${num(v)}$`] };
    }),
    quick('gdc-limit', 1200, 15, r => {
      const k = r.pick([2, 4, 5, 8, 10, 20, 40, 100]), f = r.f() < .4;
      return { q: f ? m`The Hessian of a quadratic loss has eigenvalues 1 and ${k}. Below which learning rate is gradient descent stable?` : m`$L(w) = \frac{${k}}{2} w^2$. Below which learning rate does gradient descent converge?`, a: tidy(2 / k), p: { k }, wrong: [[tidy(1 / k), 'half'], [tidy(4 / k), 'half'], [f ? 2 : k / 2, f ? 'max-min' : 'no-flip'], [k, 'no-flip'], [tidy(.5 / k), 'half']],
        why: [m`Each step multiplies the distance by $1 - ${k}\eta$${f ? ' in the steepest direction' : ''}.`, m`That has to stay above $-1$: $\eta < \frac{2}{${k}} = ${num(2 / k)}$`] };
    }),
    quick('gdc-steps', 900, 15, r => {
      const B = r.pick([32, 64, 100, 128, 200, 256, 500]), s = r.pick([100, 200, 500, 1000, 50]), E = r.int(2, 10), N = B * s;
      return { q: `${num(N)} examples, batch size ${B}, ${E} epochs. How many update steps?`, a: s * E, p: { N, B, E }, wrong: [[s, 'unknown'], [N * E, 'concept'], [s * E * 10, 'place'], [s * (E + 1), 'off-by-one'], [s * E / 2, 'half']], why: [m`One epoch: $${num(N)} \div ${B} = ${num(s)}$ steps`, m`$${num(s)} \times ${E} = ${num(s * E)}$`] };
    }),
    long('gdc-shrink', 1250, 45, r => {
      const [k, e] = r.pick([[2, .25], [1, .5], [5, .1], [4, .3], [2, .4], [10, .05], [3, .5], [1, .2], [10, .15], [8, .1]]), f = tidy(1 - e * k), n = r.int(2, 3), w = r.pick([1, 2, 4, 8, 10]) * (r.f() < .5 ? 1 : -1) * (Math.abs(f) === .5 ? 4 : 1), v = tidy(w * f ** n);
      return { q: m`$L(w) = \frac{${k}}{2}w^2$, starting at $w = ${w}$ with learning rate ${e}. Where is $w$ after ${n} steps?`, a: v, p: { k, e, n, w }, wrong: [[tidy(w * (1 - n * e * k)), 'linear'], [tidy(w * f), 'off-by-one'], [tidy(-v), 'sign'], [tidy(w * f ** (n + 1)), 'off-by-one'], [tidy(w * (1 + e * k) ** n), 'uphill']],
        why: [m`Each step multiplies by $1 - ${e} \times ${k} = ${num(f)}$`, m`$${num(w)} \times ${par(f)}^{${n}} = ${num(v)}$`] };
    }),
  ],
},
{
  id: 'backprop', tier: 3, title: 'Backpropagation on paper',
  idea: m`Run the network forward and write down every value. Then walk back from the loss: at each step, multiply by the local slope. When you arrive at a weight, you know how much a tiny change of it would move the loss.

The local slopes are simple. A multiplication by $x$ passes back a factor $x$. An addition passes the gradient on unchanged. A ReLU passes it on or stops it. Everything else is bookkeeping.`,
  rule: m`\frac{\partial L}{\partial w} = \frac{\partial L}{\partial y} \cdot \frac{\partial y}{\partial z} \cdot \frac{\partial z}{\partial w}`,
  ex: { q: m`$\hat{y} = wx + b$ and $L = (\hat{y} - y)^2$, with $w = 2$, $x = 3$, $b = 1$ and $y = 5$. What is $\frac{\partial L}{\partial w}$?`, lines: [
    [m`\hat{y} = 2 \times 3 + 1 = 7`, 'Forward.'],
    [m`\frac{\partial L}{\partial \hat{y}} = 2(7 - 5) = 4`, 'Back through the square.'],
    [m`\frac{\partial L}{\partial w} = 4 \times 3 = 12`, 'Back through the multiplication: times x. For b it would be times 1.']] },
  trick: 'Check with a tiny change. With w = 2.01 the loss goes from 4 to about 4.12.',
  trap: 'Compute the forward values first. The local slopes depend on them.',
  see: 26,
  gens: [
    long('bpr-linear', 1100, 60, r => {
      const w = r.nz(-3, 4), x = r.not(-3, 4, 0, 1), b = r.nz(-4, 4), e = r.nz(-3, 3), o = w * x + b, y = o - e, B = r.f() < .3, v = B ? 2 * e : 2 * e * x;
      return { q: m`$\hat{y} = wx + b$ and $L = (\hat{y} - y)^2$, with $w = ${w}$, $x = ${x}$, $b = ${b}$, $y = ${y}$. What is $\frac{\partial L}{\partial ${B ? 'b' : 'w'}}$?`, a: v, p: { w, x, b, y, B }, wrong: [[B ? 2 * e * x : 2 * e, 'inner'], [v / 2, 'half'], [-v, 'sign'], [e * e, 'value-slope'], [2 * e * w, 'wrong-var']],
        why: [m`Forward: $\hat{y} = ${par(w)} \cdot ${par(x)} ${sg(b)} = ${o}$`, m`Back through the square: $2(${o} ${sg(-y)}) = ${2 * e}$`, B ? 'The addition passes it on unchanged.' : m`Back through the product: $${2 * e} \cdot ${par(x)} = ${v}$`] };
    }),
    long('bpr-relu', 1250, 75, r => {
      const w = r.nz(-3, 4), x = r.nz(-3, 4), u = r.nz(-3, 4), y = r.int(-3, 5), z = w * x, h = Math.max(0, z), o = u * h, g = 2 * (o - y), v = z > 0 ? g * u * x : 0;
      return { q: m`$h = \max(0, w x)$, $\hat{y} = u h$ and $L = (\hat{y} - y)^2$, with $w = ${w}$, $x = ${x}$, $u = ${u}$, $y = ${y}$. What is $\frac{\partial L}{\partial w}$?`, a: v, p: { w, x, u, y }, wrong: [[z > 0 ? 0 : g * u * x, 'gate'], [g * u, 'inner'], [g * x, 'one-path'], [-v || g, 'sign'], [z > 0 ? v / 2 : 2 * (u * z - y) * u * x, z > 0 ? 'half' : 'gate']],
        why: z > 0 ? [m`Forward: $wx = ${z}$, so the gate is open. $\hat{y} = ${o}$`, m`Back: $2(${o} ${sg(-y)}) = ${g}$, times $u = ${u}$, times $x = ${x}$`, m`$${v}$`] : [m`Forward: $wx = ${z}$ is negative, so the gate is closed and $h = 0$.`, 'A small change of w does not open it. The gradient is 0.'] };
    }),
    quick('bpr-vanish', 1100, 12, r => {
      const n = r.int(2, 5);
      return { q: `The slope of a sigmoid is at most 1/4. After ${n} sigmoid layers with weights of 1, what is the largest factor left of the gradient?`, a: F(1, 4 ** n), val: 1 / 4 ** n, p: { n }, wrong: [[F(1, 4 * n), 'power-times'], [F(1, 4 ** (n - 1)), 'off-by-one'], [F(1, 2 ** n), 'half'], [F(1, 4), 'concept'], [F(n, 4), 'power-times']],
        why: [m`One factor for each layer: $\big(\frac{1}{4}\big)^{${n}} = ${frac(1, 4 ** n)}$`, 'This is the vanishing gradient. ReLU, with a slope of 1, and residual paths avoid it.'] };
    }),
  ],
},
{
  id: 'shapes', tier: 2, title: 'Shapes, parameters and memory',
  idea: m`Before you train anything, know its size. A fully connected layer has one weight for each pair of input and output, plus one bias for each output. A convolution has one small filter for each pair of channels, whatever the size of the image.

Attention compares every token with every other. Twice the context means four times the attention scores. The key-value cache only grows in step with the context, and still it is often what fills the memory.`,
  rule: m`\text{out} = \Big\lfloor \frac{W - K + 2P}{S} \Big\rfloor + 1 \qquad \text{conv: } K^2 C_{in} C_{out} + C_{out}`,
  ex: { q: 'KV cache: 32 layers, width 4096, 1024 tokens, 2 bytes per number. How much memory?', lines: [
    [m`2 \times 32 \times 4096 \times 1024 \times 2`, 'Keys and values, for each layer, width, token and byte.'],
    [m`2^1 \cdot 2^5 \cdot 2^{12} \cdot 2^{10} \cdot 2^1`, 'All are powers of two, so add the exponents.'],
    [m`2^{29} = 512 \text{ MiB}`, 'For one conversation of a thousand tokens.']] },
  trick: 'Kernel 3 with padding 1, or kernel 5 with padding 2, keeps the size. Add stride 2 and you halve it.',
  trap: 'One plus one: a window that fits exactly once still gives one output.',
  see: 33,
  gens: [
    quick('shp-conv', 1050, 20, r => {
      const [K, P, S] = r.pick([[3, 0, 1], [3, 1, 1], [3, 1, 2], [5, 2, 1], [5, 0, 1], [7, 3, 2], [2, 0, 2], [1, 0, 1], [4, 1, 2]]), W = r.pick([28, 32, 56, 64, 112, 128, 224]), o = Math.floor((W - K + 2 * P) / S) + 1;
      return { q: `An image is ${W} pixels wide. Convolution with kernel ${K}, padding ${P}, stride ${S}. How wide is the output?`, a: o, p: { W, K, P, S }, wrong: [[o - 1, 'fencepost'], [Math.floor((W - K + P) / S) + 1, 'half'], [Math.floor((W - K) / S) + 1, 'concept'], [Math.floor(W / S), 'concept'], [o + 1, 'fencepost'], [W - K, 'concept']],
        why: [m`$\Big\lfloor \frac{${W} - ${K} + 2 \times ${P}}{${S}} \Big\rfloor + 1 = ${o}$`] };
    }),
    long('shp-params', 1100, 45, r => {
      const conv = r.f() < .6, K = r.pick([1, 3, 5]), a = conv ? r.pick([3, 10, 16, 20, 32]) : r.pick([10, 20, 50, 100, 200]), b = r.pick([8, 10, 16, 20]), v = conv ? K * K * a * b + b : a * b + b;
      return { q: conv ? `A convolution with a ${K} by ${K} kernel, ${a} input channels, ${b} output channels and biases. How many parameters?` : `A fully connected layer from ${a} to ${b}, with biases. How many parameters?`, a: v, p: { conv, K, a, b }, wrong: [[v - b, 'off-by-one'], [v - b + a, 'row-col'], [conv ? K * a * b + b : a + b, conv ? 'square' : 'concept'], [conv ? K * K * b + b : 2 * a * b, 'one-path'], [v - b + 1, 'off-by-one']],
        why: [conv ? m`Weights: $${K}^2 \times ${a} \times ${b} = ${num(v - b)}$` : m`Weights: $${a} \times ${b} = ${num(v - b)}$`, m`Biases, one for each output: ${b}`, m`${num(v)}`] };
    }),
    quick('shp-attention', 1000, 10, r => {
      const k = r.pick([2, 3, 4, 8, 10]), kv = r.f() < .5;
      return { q: `The context gets ${k} times longer. How does the ${kv ? 'size of the KV cache' : 'number of attention scores'} change?`, a: kv ? k : k * k, f: n => `${num(n)} times`, p: { k, kv }, wrong: [[kv ? k * k : k, kv ? 'square' : 'linear'], [k === 2 ? 8 : 2 * k, 'power-times'], [k ** 3, 'power-times'], [1, 'concept']],
        why: [kv ? 'One key and one value for each token, so it grows in step.' : m`Every token looks at every token: $n^2$ scores, so $${k}^2 = ${k * k}$ times. A causal mask saves half, in both cases.`] };
    }),
    long('shp-cache', 1300, 75, r => {
      const L = r.int(4, 6), d = r.int(10, 13), T = r.int(10, 15), b = r.int(0, 1), e = 1 + L + d + T + b, U = x => x >= 30 ? `${2 ** (x - 30)} GiB` : `${2 ** (x - 20)} MiB`;
      return { q: `KV cache without sharing between heads: ${2 ** L} layers, width ${num(2 ** d)}, ${num(2 ** T)} tokens, ${2 ** b} byte${b ? 's' : ''} per number. How much memory?`, a: U(e), val: 2 ** e, p: { L, d, T, b }, wrong: [[U(e - 1), 'half'], [U(e + 1), 'half'], [U(e + 3), 'bits'], [U(e - 2), 'half']],
        why: [m`Keys and values: $2 \times ${2 ** L} \times ${num(2 ** d)} \times ${num(2 ** T)} \times ${2 ** b}$`, m`Add the exponents: $1 + ${L} + ${d} + ${T} + ${b} = ${e}$`, m`$2^{${e}}$ bytes are ${U(e)}, since $2^{20}$ is a MiB and $2^{30}$ a GiB.`] };
    }),
  ],
},
{
  id: 'quantize', tier: 3, title: 'Quantization with a pencil',
  idea: m`Quantization puts numbers on a ruler with few marks. The scale is the distance between two marks. The zero point is the mark where real zero sits. To quantize, divide by the scale, round, and add the zero point. To come back, do the reverse.

Rounding is wrong by at most half a step. One more bit means twice as many marks, half the step and about 6 dB less noise.`,
  rule: m`q = \operatorname{round}\Big(\frac{x}{s}\Big) + z \qquad s = \frac{x_{max} - x_{min}}{2^b - 1} \qquad \text{SNR} \approx 6.02\,b + 1.76 \text{ dB}`,
  ex: { q: m`Map the range $[-1, 4]$ to 8 bits, 0 to 255. Which integer is real zero?`, lines: [
    [m`s = \frac{4 - (-1)}{255} = \frac{5}{255} = \frac{1}{51}`, '256 marks have 255 steps between them.'],
    [m`z = \operatorname{round}\Big(\frac{0 - (-1)}{s}\Big)`, 'How many steps from the lower end to zero?'],
    [m`z = 51`, 'Zero sits a fifth of the way up. It is exact, which matters for padding and ReLU.']] },
  trick: 'The zero point is the share of the range that lies below zero, times 255.',
  trap: 'One outlier stretches the ruler for everybody. Clip it, and the others get finer marks.',
  see: 32,
  gens: [
    quick('qnt-value', 1050, 15, r => {
      const s = r.pick([.01, .02, .05, .1, .25, .5]), z = r.pick([0, 0, 10, 128, -5]), k = r.not(-50, 60, 0), off = r.pick([-.3, .2, .3, -.2]), x = tidy(s * (k + off)), q = k + z;
      return { q: m`Scale $s = ${s}$, zero point $z = ${z}$. Which integer stands for $${num(x)}$?`, a: q, p: { s, z, x }, wrong: [[off > 0 ? q + 1 : q - 1, 'slip'], [z ? k - z : -k, 'sign'], [z ? k : q * 2, z ? 'one-path' : 'half'], [z ? q + 2 : q * 10, z ? 'slip' : 'place']],
        why: [m`$${num(x)} \div ${s} = ${num(k + off)}$, rounded to $${k}$`, z ? m`Add the zero point: $${k} ${sg(z)} = ${q}$` : 'The zero point is 0, so nothing is added.'] };
    }),
    quick('qnt-error', 1000, 10, r => {
      const s = r.pick([.01, .02, .04, .05, .1, .2, .5]);
      return { q: `Neighbouring marks are ${s} apart. What is the largest rounding error for a value inside the range?`, a: tidy(s / 2), p: { s }, wrong: [[s, 'half'], [tidy(s / 4), 'half'], [tidy(2 * s), 'half'], [tidy(s * s), 'square']], why: ['The worst case is exactly between two marks: half a step away from both.', m`$${s} \div 2 = ${num(s / 2)}$`] };
    }),
    quick('qnt-decibel', 1100, 12, r => {
      const [a, b] = r.pick([[8, 4], [16, 8], [8, 6], [4, 3], [8, 5], [6, 4], [4, 2], [12, 8]]);
      return { q: `About how much signal-to-noise ratio do you lose from ${a} bits to ${b} bits?`, a: 6 * (a - b), f: n => `${n} dB`, p: { a, b }, wrong: [[3 * (a - b), 'half'], [10 * (a - b), 'recall'], [6 * b, 'complement'], [a - b, 'concept'], [12 * (a - b), 'half']], why: [m`Each bit halves the step, and that is $20 \log_{10} 2 \approx 6$ dB.`, m`$${a - b} \times 6 = ${6 * (a - b)}$ dB`] };
    }),
    long('qnt-zero', 1250, 60, r => {
      const k = r.pick([1, 1, 2, .5]), [lo, hi, z] = r.pick([[-1, 4, 51], [-2, 3, 102], [-1, 2, 85], [-3, 2, 153], [-2, 1, 170], [-4, 1, 204], [-2, 13, 34], [-6, 9, 102]]);
      return { q: m`Map the range $[${num(lo * k)},\ ${num(hi * k)}]$ to the integers 0 to 255. Which integer stands for zero?`, a: z, p: { lo: lo * k, hi: hi * k }, wrong: [[128, 'recall'], [255 - z, 'complement'], [0, 'concept'], [Math.round(255 * -lo / hi) > 255 ? z + 10 : Math.round(255 * -lo / hi), 'odds'], [z + 1, 'range']],
        why: [m`$s = \frac{${num((hi - lo) * k)}}{255}$`, m`$z = \frac{${num(-lo * k)}}{s} = 255 \times \frac{${num(-lo * k)}}{${num((hi - lo) * k)}} = ${z}$`] };
    }),
    quick('qnt-levels', 1000, 12, r => {
      const b = r.pick([2, 3, 4, 5, 6, 8]), n = 2 ** b - 1, s = r.pick([.1, .2, .5, 1, 2]);
      return { q: m`You use ${b} bits for the range from 0 to ${num(n * s)}, with both ends on a mark. How far apart are the marks?`, a: s, p: { b, R: n * s }, wrong: [[tidy(s * 2), 'half'], [tidy(+(n * s / (n + 1)).toFixed(3)), 'range'], [tidy(+(n * s / b).toFixed(2)), 'range'], [tidy(s / 2), 'half']],
        why: [m`$2^{${b}} = ${n + 1}$ marks have ${n} steps between them.`, m`$${num(n * s)} \div ${n} = ${s}$`] };
    }),
  ],
},
];
