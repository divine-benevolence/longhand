import { m, num, sg, frac, choose, fact, sum, quick, long, pool, pct, tidy, gcd } from './kit.js';
const F = (a, b) => `$${frac(a, b)}$`;

export default [
{
  id: 'counting', tier: 1, title: 'Counting without listing',
  idea: m`Choices multiply. Three shirts and four trousers make twelve outfits. For places in a row, the number of options goes down by one each time: $8 \times 7 \times 6$ for gold, silver and bronze among eight runners.

If the order does not matter, you have counted every group too often. Three people can be lined up in $3! = 6$ ways, so divide by 6.`,
  rule: m`\binom{n}{k} = \frac{n!}{k!\,(n-k)!} \qquad P(\text{at least one}) = 1 - P(\text{none})`,
  ex: { q: 'How many teams of 3 can you pick from 8 people?', lines: [
    [m`8 \times 7 \times 6 = 336`, 'If the order counted.'],
    [m`\div\; 3! = 6`, 'Each team was counted six times.'],
    [m`56`, '']] },
  trick: m`Choosing 2 out of $n$ is $\frac{n(n-1)}{2}$. And choosing 8 out of 10 is the same as leaving out 2.`,
  trap: '"At least one" is hard to count directly. Count the opposite, "none", and subtract from one.',
  see: 24,
  gens: [
    quick('cnt-choose', 900, 20, r => {
      const n = r.int(5, 10), k = r.int(2, n > 7 ? 3 : 4 > n - 1 ? n - 1 : 4), a = choose(n, k), pm = fact(n) / fact(n - k);
      return { q: `In how many ways can you pick ${k} of ${n} people for a team?`, a, p: { n, k }, wrong: [[pm, 'order'], [n * k, 'concept'], [n ** k, 'replace'], [a + n, 'slip'], [choose(n - 1, k), 'off-by-one']],
        why: [m`In order: $${Array.from({ length: k }, (_, i) => n - i).join(' \\times ')} = ${num(pm)}$`, m`Divide by $${k}! = ${fact(k)}$, because the order does not matter: ${a}`] };
    }),
    quick('cnt-places', 900, 15, r => {
      const n = r.int(5, 12), k = r.int(2, 3), a = fact(n) / fact(n - k);
      return { q: `${n} runners. In how many ways can ${k === 2 ? 'gold and silver' : 'gold, silver and bronze'} be given out?`, a, p: { n, k }, wrong: [[choose(n, k), 'order'], [n ** k, 'replace'], [n * k, 'concept'], [a / n * (n + 1), 'off-by-one']],
        why: [m`$${Array.from({ length: k }, (_, i) => n - i).join(' \\times ')} = ${num(a)}$`, 'Here a swap is a new result, so there is nothing to divide by.'] };
    }),
    quick('cnt-least', 1000, 15, r => {
      const [w, d, n] = r.pick([['head', 2, 3], ['head', 2, 4], ['head', 2, 5], ['six', 6, 2], ['six', 6, 3]]), t = d ** n, no = (d - 1) ** n;
      return { q: `You ${d === 2 ? `flip ${n} fair coins` : `roll ${n} dice`}. What is the probability of at least one ${w}?`, a: F(t - no, t), val: 1 - no / t, p: { d, n }, wrong: [[F(no, t), 'complement'], [F(n, d) === '$1$' ? F(n, t) : n < d ? F(n, d) : F(n, t), 'overlap'], [F(1, t), 'concept'], [F(t - no - 1, t), 'off-by-one']],
        why: [m`None: $\big(${frac(d - 1, d)}\big)^{${n}} = ${frac(no, t)}$`, m`At least one: $1 - ${frac(no, t)} = ${frac(t - no, t)}$`] };
    }),
  ],
},
{
  id: 'conditional', tier: 2, title: 'Conditional probability',
  idea: m`New information shrinks the world. $P(A \mid B)$ asks: among the cases where $B$ is true, what share also has $A$? So divide by $P(B)$, the size of the new and smaller world.

If the information changes nothing, the two are independent. Only then may you simply multiply.`,
  rule: m`P(A \mid B) = \frac{P(A \cap B)}{P(B)} \qquad P(A \cup B) = P(A) + P(B) - P(A \cap B)`,
  ex: { q: 'A bag has 3 red and 2 blue balls. You draw two. What is the probability that both are red?', lines: [
    [m`P(R_1) = \frac{3}{5}`, 'The first draw.'],
    [m`P(R_2 \mid R_1) = \frac{2}{4}`, 'One red ball is gone, and the bag is smaller.'],
    [m`\frac{3}{5} \times \frac{2}{4} = \frac{3}{10}`, '']] },
  trick: 'When in doubt, imagine 100 or 1000 cases and count them.',
  trap: m`$P(A \mid B)$ and $P(B \mid A)$ are different questions. Most rainy days are cloudy. Most cloudy days are not rainy.`,
  see: 24,
  gens: [
    long('con-draw', 1050, 40, r => {
      const a = r.int(2, 6), b = r.int(2, 6), n = a + b, same = r.f() < .7;
      return { q: `A bag has ${a} red and ${b} blue balls. You draw two without putting any back. What is the probability that ${same ? 'both are red' : 'you get one of each colour'}?`, a: same ? F(a * (a - 1), n * (n - 1)) : F(2 * a * b, n * (n - 1)), val: same ? a * (a - 1) / n / (n - 1) : 2 * a * b / n / (n - 1), p: { a, b, same },
        wrong: same ? [[F(a * a, n * n), 'replace'], [F(a * (a - 1), n * n), 'replace'], [F(a, n), 'concept'], [F(b * (b - 1), n * (n - 1)), 'complement']] : [[F(a * b, n * (n - 1)), 'half'], [F(2 * a * b, n * n), 'replace'], [F(a * b, n * n), 'half'], [F(1, 2), 'concept']],
        why: same ? [m`First red: $${frac(a, n)}$`, m`Second red: $\frac{${a - 1}}{${n - 1}}$, because one is gone.`, m`$\frac{${a}}{${n}} \times \frac{${a - 1}}{${n - 1}} = ${frac(a * (a - 1), n * (n - 1))}$`] : [m`Red then blue: $\frac{${a}}{${n}} \times \frac{${b}}{${n - 1}}$`, 'Blue then red has the same probability, so double it.', m`$${frac(2 * a * b, n * (n - 1))}$`] };
    }),
    quick('con-or', 1000, 15, r => {
      const p = r.int(2, 8) / 10, q = r.pick([2, 3, 4, 5, 6, 7, 8].filter(x => x !== p * 10)) / 10, a = tidy(p + q - p * q);
      return { q: m`$A$ and $B$ are independent, with $P(A) = ${p}$ and $P(B) = ${q}$. What is $P(A \text{ or } B)$?`, a, p: { p, q }, wrong: [[tidy(p + q), 'overlap'], [tidy(p * q), 'concept'], [tidy(1 - a), 'complement'], [Math.max(p, q), 'concept'], [tidy(p + q - 2 * p * q), 'half']],
        why: [m`$${p} + ${q} - ${p} \times ${q} = ${num(a)}$`, m`Or: one minus neither, $1 - ${num(1 - p)} \times ${num(1 - q)}$.`] };
    }),
    quick('con-given', 1050, 15, r => {
      const b = r.pick([.2, .25, .4, .5, .6, .8]), g = r.pick([.1, .2, .3, .5, .6, .7, .9]), j = tidy(b * g);
      return { q: m`$P(B) = ${b}$ and $P(A \text{ and } B) = ${j}$. What is $P(A \mid B)$?`, a: g, p: { b, j }, wrong: [[tidy(b * j), 'no-flip'], [tidy(b - j), 'concept'], [tidy(1 - g), 'complement'], [j, 'concept'], [tidy(b + j), 'concept']],
        why: [m`Only the cases with $B$ count now: $\frac{${j}}{${b}} = ${g}$`] };
    }),
    quick('con-classic', 1150, 25, pool([
      ['A family has two children. At least one is a girl. What is the probability that both are girls?', F(1, 3), [[F(1, 2), 'concept'], [F(1, 4), 'concept'], [F(2, 3), 'complement']], ['Older and younger: GG, GB, BG, BB, all equally likely.', 'The information removes BB. One of the three that remain is GG.']],
      ['A family has two children. The older one is a girl. What is the probability that both are girls?', F(1, 2), [[F(1, 3), 'concept'], [F(1, 4), 'concept'], [F(2, 3), 'concept']], ['The information removes BG and BB. One of the two that remain is GG.']],
      ['Two dice. The sum is 8. What is the probability that one of them shows a 3?', F(2, 5), [[F(1, 6), 'concept'], [F(1, 3), 'concept'], [F(1, 5), 'half']], ['Five cases give 8: 2+6, 3+5, 4+4, 5+3, 6+2.', 'Two of them contain a 3.']],
      ['Three doors, one prize. You pick one. The host, who knows, opens another door with nothing behind it. What is the probability of winning if you switch?', F(2, 3), [[F(1, 2), 'concept'], [F(1, 3), 'complement'], [F(3, 4), 'concept']], ['Your first pick is right one time in three.', 'In the other two cases, switching wins.']],
      ['A fair coin shows heads five times in a row. What is the probability of heads on the next flip?', F(1, 2), [[F(1, 64), 'concept'], [F(1, 32), 'concept'], [F(5, 6), 'concept']], ['The flips are independent. The coin has no memory.']],
    ])),
  ],
},
{
  id: 'bayes', tier: 2, title: 'Bayes: change your mind by the right amount',
  idea: m`A test for a rare disease comes back positive. How likely is it that you are ill? Less than most people think, because the few false alarms among the many healthy outnumber the true ones among the few ill.

The quickest way to do this in your head is with odds. Start with the odds before, multiply by how much more likely the evidence is in one case than in the other, and turn the result back into a probability.`,
  rule: m`P(A \mid B) = \frac{P(B \mid A)\,P(A)}{P(B)} \qquad \text{new odds} = \text{old odds} \times \frac{P(E \mid H)}{P(E \mid \lnot H)}`,
  ex: { q: '1% are ill. The test finds 90% of the ill and gives a false alarm for 9% of the healthy. You test positive. How likely is it that you are ill?', lines: [
    [m`1000 \text{ people: } 10 \text{ ill}, \; 990 \text{ healthy}`, 'Count people, not percentages.'],
    [m`9 \text{ true alarms}, \; 89 \text{ false alarms}`, '90% of 10, and 9% of 990.'],
    [m`\frac{9}{98} \approx 9\%`, '']] },
  trick: 'With odds: 1 to 99, times 10, is 10 to 99. That is about 9%.',
  trap: 'The accuracy of the test is not the answer. It says how the test behaves when you already know who is ill.',
  see: 29,
  gens: [
    long('bay-test', 1200, 75, r => {
      const [b, s, f] = [r.pick([1, 2, 5, 10, 20]), r.pick([80, 90, 95, 100]), r.pick([5, 10, 20])], t = b * s, x = (100 - b) * f, v = 100 * t / (t + x);
      return { q: `${b}% of messages are spam. A filter flags ${s}% of the spam and, by mistake, ${f}% of the rest. A message is flagged. How likely is it to be spam?`, a: Math.round(v), f: n => m`about $${num(n)}\%$`, near: true, val: v, p: { b, s, f }, wrong: [[s === 100 ? 99 : s, 'base-rate'], [Math.min(99, 100 - f), 'base-rate'], [b, 'concept'], [Math.round(100 - v), 'complement'], [Math.round(100 * s / (s + f)), 'base-rate']],
        why: [m`Of 10,000 messages, ${num(b * 100)} are spam. ${num(t)} of them are flagged.`, m`Of the other ${num(10000 - b * 100)}, ${num(x)} are flagged by mistake.`, m`$\frac{${num(t)}}{${num(t)} + ${num(x)}} \approx ${Math.round(v)}\%$`] };
    }),
    quick('bay-odds', 1150, 20, r => {
      const n = r.pick([2, 3, 4, 9, 19]), k = r.pick([2, 3, 4, 6, 9, 10]);
      return { q: `The odds of a bug in this change are 1 to ${n}. A failed test is ${k} times more likely with a bug than without. It fails. What is the probability of a bug now?`, a: F(k, k + n), val: k / (k + n), p: { n, k }, wrong: [[F(k, n) === '$1$' ? F(k, k * n) : k < n ? F(k, n) : F(1, k), 'odds'], [F(k, k + 1), 'base-rate'], [F(1, n + 1), 'concept'], [F(n, k + n), 'complement'], [F(k, k * n + 1), 'slip']],
        why: [m`New odds: $1 \times ${k}$ to ${n}, so ${k} to ${n}.`, m`As a probability: $\frac{${k}}{${k} + ${n}} = ${frac(k, k + n)}$`] };
    }),
    quick('bay-coins', 1200, 25, r => {
      const n = r.int(1, 5), k = r.pick([1, 1, 1, 3, 9]), t = 2 ** n;
      return { q: `${k === 1 ? 'One of two coins is' : `One of ${k + 1} coins is`} double-headed, the ${k === 1 ? 'other is' : 'others are'} fair. You pick one at random and flip ${n === 1 ? 'one head' : `${n} heads in a row`}. What is the probability that you hold the double-headed one?`, a: F(t, t + k), val: t / (t + k), p: { n, k }, wrong: [[F(t - 1, t), 'base-rate'], [F(1, k + 1), 'concept'], [F(k, t + k), 'complement'], [F(1, t), 'concept'], [F(t + 1, t + k + 2), 'slip']],
        why: [m`Odds before: 1 to ${k}.`, m`${n === 1 ? 'A head is' : `${n} heads are`} $2^{${n}} = ${t}$ times more likely with the double-headed coin.`, m`Odds now: ${t} to ${k}, so $${frac(t, t + k)}$.`] };
    }),
  ],
},
{
  id: 'expectation', tier: 2, title: 'Expectation and variance',
  idea: m`The expected value is the average over many repetitions: each outcome times its probability, added up. It is linear, always. The expectation of a sum is the sum of the expectations, whether or not the parts depend on each other.

The variance is the average squared distance from that value. It behaves like a square: double the variable and the variance is four times as large. A shift changes nothing. For independent variables, variances add, even when you subtract the variables.`,
  rule: m`E[aX + b] = aE[X] + b \qquad \operatorname{Var}(aX + b) = a^2 \operatorname{Var}(X) \qquad \operatorname{Var}(X) = E[X^2] - E[X]^2`,
  ex: { q: m`$X$ and $Y$ are independent with variances 9 and 16. What is the standard deviation of $X - Y$?`, lines: [
    [m`\operatorname{Var}(X - Y) = 9 + 16`, 'Variances add, also for a difference.'],
    [m`\sqrt{25}`, 'The standard deviation is the root.'],
    [m`5`, 'Not 3 + 4 and not 4 − 3.']] },
  trick: 'Waiting for one success with probability p takes 1/p tries on average. A six takes six rolls.',
  trap: m`$E[X^2]$ is not $E[X]^2$. The gap between them is the variance.`,
  see: 24,
  gens: [
    quick('exp-bet', 950, 20, r => {
      const [p, q] = r.pick([[1, 2], [1, 3], [1, 4], [1, 5], [2, 5], [3, 10], [1, 10]]), w = q * r.int(1, 6), l = q * r.int(1, 4), v = (p * w - (q - p) * l) / q;
      return { q: m`You win ${w} with probability $${frac(p, q)}$ and lose ${l} otherwise. What do you gain on average per game?`, a: v, p: { p, q, w, l }, wrong: [[p * w / q, 'one-path'], [(p * w + (q - p) * l) / q, 'sign'], [w - l, 'concept'], [-v, 'sign'], [p * w / q - l, 'concept']],
        why: [m`$${frac(p, q)} \times ${w} = ${p * w / q}$`, m`$${frac(q - p, q)} \times ${l} = ${(q - p) * l / q}$`, m`$${p * w / q} - ${(q - p) * l / q} = ${v}$`] };
    }),
    quick('exp-scale', 1050, 12, r => {
      const a = r.not(-5, 6, 0, 1, -1), b = r.nz(-9, 9), s = r.int(1, 5), sd = r.f() < .35, V = sd ? s : r.int(1, 6);
      return { q: sd ? m`$X$ has standard deviation ${s}. What is the standard deviation of $${num(a)}X ${sg(b)}$?` : m`$\operatorname{Var}(X) = ${V}$. What is $\operatorname{Var}(${num(a)}X ${sg(b)})$?`, a: sd ? Math.abs(a) * s : a * a * V, p: { a, V, sd }, wrong: sd ? [[Math.abs(a) * s + b, 'var-scale'], [a * a * s, 'var-scale'], [s, 'concept'], [a < 0 ? a * s : s + b, 'sign']] : [[a * V, 'var-scale'], [a * a * V + b, 'var-scale'], [a * V + b, 'var-scale'], [a * a * V * V, 'square'], [V, 'concept']],
        why: ['The shift moves everything by the same amount, so the spread stays.', sd ? m`The standard deviation scales with $|${a}|$: ${Math.abs(a) * s}` : m`The variance scales with the square: $${a * a} \times ${V} = ${a * a * V}$`] };
    }),
    quick('exp-difference', 1050, 12, r => {
      const [a, b, c] = r.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]]), minus = r.f() < .7, sd = r.f() < .5;
      return { q: sd ? m`$X$ and $Y$ are independent with standard deviations ${a} and ${b}. What is the standard deviation of $X ${minus ? '-' : '+'} Y$?` : m`$X$ and $Y$ are independent with variances ${a * a} and ${b * b}. What is the variance of $X ${minus ? '-' : '+'} Y$?`, a: sd ? c : c * c, p: { a, b, sd }, wrong: sd ? [[a + b, 'sd-add'], [b - a, 'var-minus'], [c * c, 'no-root'], [c + 1, 'slip']] : [[b * b - a * a, 'var-minus'], [(a + b) ** 2, 'sd-add'], [c, 'no-root'], [a * a * b * b, 'concept']],
        why: [m`Variances add: $${a * a} + ${b * b} = ${c * c}$`, sd ? m`$\sqrt{${c * c}} = ${c}$` : 'Also for a difference. Two sources of noise never cancel on average.'] };
    }),
    quick('exp-square', 1000, 12, r => {
      const mu = r.not(-6, 7, 0, 1), v = r.int(1, 9), back = r.f() < .5;
      return { q: back ? m`$E[X] = ${mu}$ and $\operatorname{Var}(X) = ${v}$. What is $E[X^2]$?` : m`$E[X] = ${mu}$ and $E[X^2] = ${mu * mu + v}$. What is $\operatorname{Var}(X)$?`, a: back ? mu * mu + v : v, p: { mu, v, back }, wrong: back ? [[mu * mu, 'concept'], [mu * mu - v, 'sign'], [Math.abs(mu + v), 'square'], [v * v + mu, 'concept']] : [[mu * mu + v - mu, 'square'], [2 * mu * mu + v, 'sign'], [mu * mu + v, 'concept'], [mu * mu, 'concept']],
        why: [m`$\operatorname{Var}(X) = E[X^2] - E[X]^2$`, back ? m`$E[X^2] = ${v} + ${mu * mu} = ${mu * mu + v}$` : m`$${mu * mu + v} - ${mu * mu} = ${v}$`] };
    }),
  ],
},
{
  id: 'distributions', tier: 2, title: 'Which distribution is it?',
  idea: m`Most random counts come from a handful of stories. Successes in a fixed number of tries: binomial. Tries until the first success: geometric. Events in a stretch of time, each unlikely by itself: Poisson. Waiting time until the next of them: exponential.

Know the story, and the mean and the variance come with it.`,
  rule: m`\text{Bin}(n, p): \; np, \; np(1-p) \qquad \text{Geo}(p): \; \frac{1}{p} \qquad \text{Poi}(\lambda): \; \lambda, \; \lambda`,
  ex: { q: 'A server gets 2 requests per second on average. What is the probability of a silent second?', lines: [
    [m`\text{Poisson with } \lambda = 2`, 'Many users, each unlikely to call in this very second.'],
    [m`P(0) = e^{-\lambda}`, 'The formula for zero events.'],
    [m`e^{-2} \approx 0.14`, 'About one second in seven.']] },
  trick: 'If something has a chance of 1 in n and you try n times, it fails to happen with probability 1/e, about 37%.',
  trap: 'The variance of a binomial is largest at p = 1/2. At p = 0 or p = 1 there is nothing left to vary.',
  see: 24,
  gens: [
    quick('dst-binomial', 1000, 12, r => {
      const [n, p] = r.pick([[100, .5], [100, .2], [100, .1], [50, .2], [400, .5], [25, .2], [20, .5], [900, .1], [64, .5], [10, .4], [50, .4]]), v = tidy(n * p * (1 - p)), mean = r.f() < .25;
      return { q: m`$X$ counts successes in ${n} tries with probability ${p} each. What is its ${mean ? 'mean' : 'variance'}?`, a: mean ? tidy(n * p) : v, p: { n, p, mean }, wrong: [[mean ? v : tidy(n * p), 'concept'], [tidy(n * p * p), 'complement'], [tidy(+Math.sqrt(v).toFixed(1)), 'no-root'], [tidy(n * (1 - p)), 'complement'], [tidy(v * 2), 'half']],
        why: [mean ? m`$np = ${num(n * p)}$` : m`$np(1 - p) = ${n} \times ${p} \times ${num(1 - p)} = ${num(v)}$`] };
    }),
    quick('dst-wait', 950, 10, r => {
      const [t, p, v] = r.pick([['a six with one die', '', 6], ['a double six with two dice', '', 36], ['heads with a fair coin', '', 2], ['a success, if each try works with probability 0.2', '', 5], ['a success, if each try works with probability 0.05', '', 20], ['a success, if each try works with probability 0.1', '', 10], ['a success, if each try works with probability 0.04', '', 25]]);
      return { q: `How many tries do you need on average to get ${t}?`, a: v, p: { v, t }, wrong: [[v / 2, 'half'], [v + 1, 'off-by-one'], [v * 2, 'half'], [v - 1, 'off-by-one']], why: [m`$\frac{1}{p} = ${v}$`, 'The count includes the try that succeeds.'] };
    }),
    quick('dst-poisson', 1150, 15, r => {
      const l = r.int(2, 6), t = r.not(2, 5, l);
      return { q: `Errors arrive at random, ${l} per hour on average. What is the probability of none in ${t} hours?`, a: m`$e^{-${l * t}}$`, p: { l, t }, wrong: [[m`$e^{-${l}}$`, 'unknown'], [m`$1 - e^{-${l * t}}$`, 'complement'], [m`$e^{-${l}/${t}}$`, 'no-flip'], [m`$\frac{1}{${l * t}}$`, 'linear']],
        why: [m`In ${t} hours, expect $\lambda = ${l * t}$.`, m`Poisson: $P(0) = e^{-\lambda} = e^{-${l * t}}$`] };
    }),
    quick('dst-which', 950, 12, pool([
      ['The number of typos on a page', 'Poisson', [['Binomial with p = 1/2', 'concept'], ['Geometric', 'concept'], ['Uniform', 'concept']], ['Many characters, each with a tiny chance of a typo.']],
      ['How many of 50 users click a button', 'Binomial', [['Poisson, always', 'concept'], ['Exponential', 'concept'], ['Geometric', 'concept']], ['A fixed number of tries with the same probability.']],
      ['The number of login attempts until the first success', 'Geometric', [['Binomial', 'concept'], ['Normal', 'concept'], ['Uniform', 'concept']], ['Tries until the first success.']],
      ['The time until the next request reaches a server', 'Exponential', [['Poisson', 'concept'], ['Binomial', 'concept'], ['Geometric', 'concept']], ['The count of events is Poisson. The waiting time between them is exponential.']],
      ['The average of 1000 independent measurements', 'Close to normal', [['Close to uniform', 'concept'], ['Close to exponential', 'concept'], ['The same as one measurement', 'concept']], ['The central limit theorem: averages of many independent values look normal, whatever each value looks like.']],
      ['The next token that a language model samples', 'Categorical', [['Normal', 'concept'], ['Poisson', 'concept'], ['Exponential', 'concept']], ['One pick from a finite list, each with its own probability.']],
    ])),
    long('dst-exact', 1100, 45, r => {
      const n = r.int(3, 6), k = r.int(1, n - 1), t = 2 ** n, c = choose(n, k);
      return { q: `You flip ${n} fair coins. What is the probability of exactly ${k} head${k > 1 ? 's' : ''}?`, a: F(c, t), val: c / t, p: { n, k }, wrong: [[F(1, t), 'order'], [F(k, n), 'concept'], [F(1, 2 ** k), 'concept'], [F(c + 1, t), 'slip'], [F(choose(n, k - 1), t), 'off-by-one']],
        why: [m`One given order has probability $\frac{1}{${t}}$.`, m`There are $\binom{${n}}{${k}} = ${c}$ orders.`, m`$${frac(c, t)}$`] };
    }),
  ],
},
{
  id: 'normal', tier: 2, title: 'The bell curve in your head',
  idea: m`Two numbers describe a normal distribution: where its middle is, and how wide it is. Count in units of the width. That is the z-score: how many standard deviations a value is from the middle.

Then three percentages are enough for daily life: 68, 95 and 99.7 of the values lie within 1, 2 and 3 standard deviations.`,
  rule: m`z = \frac{x - \mu}{\sigma} \qquad P(|Z| < 1, 2, 3) \approx 68\%, \; 95\%, \; 99.7\%`,
  ex: { q: 'Heights have mean 170 cm and standard deviation 8 cm. What share is taller than 186 cm?', lines: [
    [m`z = \frac{186 - 170}{8} = 2`, 'Two standard deviations above the middle.'],
    [m`100\% - 95\% = 5\%`, 'Outside, on both sides together.'],
    [m`2.5\%`, 'Only the upper half of that.']] },
  trick: 'One in 6 is above one standard deviation, one in 40 above two, and one in 700 above three.',
  trap: '5% lie outside two standard deviations, on both sides together. One side alone is half of that.',
  see: 24,
  gens: [
    quick('nrm-score', 900, 12, r => {
      const s = r.pick([2, 4, 5, 8, 10, 15, 20]), mu = 5 * r.int(6, 40), z = r.pick([-3, -2, -1.5, -.5, .5, 1.5, 2, 2.5, 3]), x = mu + z * s;
      return { q: m`Mean ${mu}, standard deviation ${s}. What is the z-score of ${num(x)}?`, a: z, p: { mu, s, x }, wrong: [[-z, 'sign'], [z * s, 'proj-norm'], [z + 1, 'slip'], [z - 1, 'slip'], [z * 2, 'half']], why: [m`$\frac{${num(x)} - ${mu}}{${s}} = \frac{${num(x - mu)}}{${s}} = ${num(z)}$`] };
    }),
    quick('nrm-share', 1000, 15, r => {
      const mu = 10 * r.int(5, 20), s = r.pick([5, 10, 15]), [t, v] = r.pick([[`above ${mu + s}`, 16], [`above ${mu + 2 * s}`, 2.5], [`below ${mu - s}`, 16], [`below ${mu - 2 * s}`, 2.5], [`between ${mu - s} and ${mu + s}`, 68], [`between ${mu - 2 * s} and ${mu + 2 * s}`, 95], [`below ${mu + s}`, 84], [`between ${mu} and ${mu + s}`, 34], [`below ${mu + 2 * s}`, 97.5]]);
      return { q: `A normal distribution has mean ${mu} and standard deviation ${s}. About what share lies ${t}?`, a: v, f: pct, p: { mu, s, t }, wrong: [16, 2.5, 68, 95, 84, 34, 32, 5, 97.5].filter(w => w !== v).sort((a, b) => Math.abs(a - v) - Math.abs(b - v)).slice(0, 4).map(w => [w, w === 2 * v || v === 2 * w ? 'half' : Math.abs(w + v - 100) < 1e-9 ? 'complement' : 'recall']),
        why: ['68% lie within one standard deviation and 95% within two. Each side has half of what remains.', m`So the share is about $${v}\%$.`] };
    }),
    quick('nrm-sum', 1150, 15, r => {
      const [a, b, c] = r.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13]]), M = r.int(10, 40), N = r.int(10, 40);
      return { q: m`Two independent steps take $${M} \pm ${a}$ ms and $${N} \pm ${b}$ ms (mean and standard deviation). What is the total?`, a: m`$${M + N} \pm ${c}$ ms`, val: (M + N) * 100 + c, p: { M, N, a, b }, wrong: [[m`$${M + N} \pm ${a + b}$ ms`, 'sd-add'], [m`$${M + N} \pm ${b}$ ms`, 'concept'], [m`$${M + N} \pm ${c * c}$ ms`, 'no-root'], [m`$${M + N} \pm ${b - a}$ ms`, 'var-minus']],
        why: ['Means add.', m`Variances add: $\sqrt{${a * a} + ${b * b}} = ${c}$. Delays partly cancel, so the total is steadier than ${a + b}.`] };
    }),
  ],
},
];
