import { m, num, sg, frac, sum, quick, long, pool, pct, tidy } from './kit.js';
const F = (a, b) => `$${frac(a, b)}$`;

export default [
{
  id: 'describe', tier: 1, title: 'Mean, median and spread',
  idea: m`The mean is the balance point: every value pulls on it, and one billionaire in the room moves it a lot. The median is the one in the middle, and it hardly notices the billionaire. When they are far apart, the data has a long tail.

The standard deviation says how far values typically lie from the mean: square the distances, average them, take the root.`,
  rule: m`\bar{x} = \frac{1}{n}\sum x_i \qquad \sigma^2 = \frac{1}{n}\sum (x_i - \bar{x})^2`,
  ex: { q: 'Find the standard deviation of 2, 4, 4, 6.', lines: [
    [m`\bar{x} = 4`, 'The balance point.'],
    [m`(-2)^2 + 0^2 + 0^2 + 2^2 = 8`, 'Squared distances.'],
    [m`8 \div 4 = 2`, 'Their average is the variance.'],
    [m`\sqrt{2} \approx 1.4`, '']] },
  trick: 'To average numbers close together, guess a middle and average only the differences. For 78, 81, 84, guess 80: −2, +1, +4 average to 1, so 81.',
  trap: 'Averages of averages are wrong when the groups differ in size. Weight each by its size.',
  see: 24,
  gens: [
    quick('dsc-median', 800, 12, r => {
      const base = r.int(2, 12), v = [base, base + r.int(1, 3), base + r.int(4, 6), base + r.int(7, 9), base + r.int(20, 60)], md = v[2], s = sum(v), mean = tidy(+(s / 5).toFixed(1));
      return { q: `What is the median of ${r.shuffle(v).join(', ')}?`, a: md, p: { v }, wrong: [[mean, 'concept'], [v[1], 'slip'], [v[3], 'slip'], [(v[0] + v[4]) / 2, 'concept']], why: [`In order: ${v.join(', ')}`, `The one in the middle is ${md}. The mean, ${num(mean)}, is pulled up by ${v[4]}.`] };
    }),
    quick('dsc-update', 950, 20, r => {
      const n = r.pick([4, 5, 9, 4, 5]), mu = r.int(5, 30), k = r.nz(-3, 6), x = mu + k * (n + 1), a = mu + k;
      return { q: `The mean of ${n} values is ${mu}. You add the value ${num(x)}. What is the mean now?`, a, p: { n, mu, x }, wrong: [[(mu + x) / 2, 'avg'], [tidy(+(mu + x / n).toFixed(1)), 'off-by-one'], [mu + 2 * k, 'half'], [a + 1, 'slip'], [a - 1, 'slip'], [mu, 'concept']],
        why: [m`The new value is ${Math.abs(x - mu)} ${x > mu ? 'above' : 'below'} the mean.`, m`Shared among ${n + 1} values, that moves the mean by $${num(x - mu)} \div ${n + 1} = ${k}$. So it is ${a}.`] };
    }),
    long('dsc-variance', 1050, 45, r => {
      const [d, v] = r.pick([[[-3, -1, 1, 3], 5], [[-2, 0, 0, 2], 2], [[-4, 0, 0, 4], 8], [[-3, -3, 3, 3], 9], [[-2, -1, 0, 1, 2], 2], [[-1, -1, 1, 1], 1], [[-5, -1, 1, 5], 13], [[-4, -2, 0, 2, 4], 8], [[-3, 0, 0, 0, 3], 3.6], [[-1, -1, -1, 3], 3]]), mu = r.int(6, 20), x = r.shuffle(d.map(t => t + mu)), n = x.length, S = v * n;
      return { q: `What is the variance of ${x.join(', ')}? (Divide by the number of values.)`, a: v, p: { x }, wrong: [[tidy(S), 'avg'], [tidy(+(S / (n - 1)).toFixed(1)), 'off-by-one'], [tidy(+Math.sqrt(v).toFixed(1)), 'no-root'], [mu, 'unknown'], [v * v, 'square']],
        why: [`The mean is ${mu}.`, m`Squared distances: $${x.map(t => (t - mu) ** 2).join(' + ')} = ${num(S)}$`, m`$${num(S)} \div ${n} = ${num(v)}$`] };
    }),
  ],
},
{
  id: 'standard-error', tier: 2, title: 'The square root of n',
  idea: m`Take the average of many measurements and the noise partly cancels. How much? The standard error of an average is the standard deviation divided by $\sqrt{n}$. This one formula decides how large an experiment has to be.

It is a hard law. For half the error you need four times the data. For a tenth of the error, a hundred times.`,
  rule: m`\mathrm{SE}(\bar{x}) = \frac{\sigma}{\sqrt{n}} \qquad \mathrm{SE}(\hat{p}) = \sqrt{\frac{p(1 - p)}{n}}`,
  ex: { q: 'A model gets 80% right on a test with 400 questions. What is the standard error?', lines: [
    [m`p(1 - p) = 0.8 \times 0.2 = 0.16`, 'The variance of one right-or-wrong answer.'],
    [m`\sqrt{0.16} = 0.4`, 'Its standard deviation.'],
    [m`\frac{0.4}{\sqrt{400}} = 0.02`, 'Two points. So 80% against 81% on this test proves nothing.']] },
  trick: m`For percentages, $\frac{1}{\sqrt{n}}$ is a safe margin of about two standard errors. With 100 questions, that is ten points.`,
  trap: 'The spread of the data does not shrink with more data. Only the error of the average does.',
  see: 25,
  gens: [
    quick('ste-mean', 950, 12, r => {
      const q = r.pick([2, 3, 4, 5, 6, 8, 10, 20]), k = r.int(1, 6), s = q * k, n = q * q;
      return { q: `Values have a standard deviation of ${s}. What is the standard error of the average of ${n} of them?`, a: k, p: { s, n }, wrong: [[tidy(+(s / n).toFixed(3)), 'root-n'], [s, 'sd-se'], [s * q, 'no-flip'], [k * 2, 'half'], [k + 1, 'slip']], why: [m`$\frac{${s}}{\sqrt{${n}}} = \frac{${s}}{${q}} = ${k}$`] };
    }),
    quick('ste-more', 1000, 10, r => {
      const k = r.pick([2, 3, 4, 5, 10]);
      return { q: `You want the error of an average to be ${k} times smaller. How much more data do you need?`, a: k * k, f: n => `${num(n)} times as much`, p: { k }, wrong: [[k, 'root-n'], [2 * k + (k === 2 ? 2 : 0), 'root-n'], [k ** 3, 'root-n'], [k * k - 1, 'off-by-one']], why: [m`The error goes with $\frac{1}{\sqrt{n}}$.`, m`$\sqrt{n}$ has to grow by ${k}, so $n$ by $${k}^2 = ${k * k}$.`] };
    }),
    long('ste-share', 1150, 45, r => {
      const [p, s] = r.pick([[.5, .5], [.8, .4], [.9, .3], [.2, .4], [.1, .3]]), q = r.pick([10, 20, 5, 50]), n = q * q, a = tidy(100 * s / q);
      return { q: `A model answers ${p * 100}% of ${num(n)} questions correctly. What is the standard error of this score, in percentage points?`, a, p: { p, n }, wrong: [[tidy(100 * s * s / q), 'no-root'], [tidy(+(100 * s / n).toFixed(3)), 'root-n'], [tidy(100 * s), 'sd-se'], [tidy(a * 2), 'half'], [tidy(100 * p / q), 'concept']],
        why: [m`$\sqrt{${p} \times ${num(1 - p)}} = ${s}$`, m`$\frac{${s}}{\sqrt{${num(n)}}} = \frac{${s}}{${q}} = ${num(s / q)}$, so ${num(a)} points`] };
    }),
  ],
},
{
  id: 'intervals', tier: 3, title: 'Intervals, tests and p-values',
  idea: m`A result without an error bar is half a result. The average, plus and minus two standard errors, gives an interval that catches the truth in about 95 of 100 experiments.

A test turns this round. Suppose there is no effect at all: how surprising would this data be? That is the p-value. It is not the probability that there is no effect. And if you test twenty ideas that do nothing, expect one of them to look significant.`,
  rule: m`\bar{x} \pm 2\,\mathrm{SE} \qquad z = \frac{\bar{x}_1 - \bar{x}_2}{\sqrt{\mathrm{SE}_1^2 + \mathrm{SE}_2^2}}`,
  ex: { q: 'Model A scores 74 ± 3 and model B scores 84 ± 4 (standard errors). Is B better?', lines: [
    [m`84 - 74 = 10`, 'The difference.'],
    [m`\sqrt{3^2 + 4^2} = 5`, 'The error of the difference: squares add.'],
    [m`z = 2`, 'Two standard errors: significant at the 5% level, but only just.']] },
  trick: 'On the same questions, compare the models question by question. The shared difficulty cancels, and the error is much smaller.',
  trap: '"Not significant" does not mean "no difference". Often it means "not enough data".',
  see: 25,
  gens: [
    long('inv-range', 1050, 40, r => {
      const q = r.pick([5, 10, 4, 20]), k = r.int(1, 4), s = q * k, n = q * q, mu = r.int(40, 90), up = r.f() < .5, g = up ? 1 : -1, a = mu + g * 2 * k;
      return { q: `The average of ${n} values is ${mu}, with standard deviation ${s}. What is the ${up ? 'upper' : 'lower'} end of the 95% interval for the true mean, using two standard errors?`, a, p: { n, s, mu, up }, wrong: [[mu + g * k, 'half'], [mu + g * 2 * s, 'sd-se'], [mu - g * 2 * k, 'complement'], [mu + g * s, 'sd-se'], [mu + g * 3 * k, 'recall']],
        why: [m`$\mathrm{SE} = \frac{${s}}{\sqrt{${n}}} = ${k}$`, m`$${mu} ${up ? '+' : '-'} 2 \times ${k} = ${a}$`] };
    }),
    quick('inv-false', 1000, 10, r => {
      const [n, a] = r.pick([[20, 5], [40, 5], [100, 5], [100, 1], [200, 1], [60, 5], [500, 1], [200, 5]]), v = n * a / 100;
      return { q: `You test ${n} changes that all do nothing, at the ${a}% level. How many look significant on average?`, a: v, p: { n, a }, wrong: [[0, 'p-value'], [a === v ? v + 4 : a, 'concept'], [n - v, 'complement'], [v * 2, 'half'], [v * 10, 'place']], why: [m`$${n} \times ${a / 100} = ${v}$`, 'Test many things and something will look good. Correct for it, or repeat the winner.'] };
    }),
    long('inv-compare', 1250, 45, r => {
      const [a, b, c] = r.pick([[3, 4, 5], [6, 8, 10], [.6, .8, 1], [1.5, 2, 2.5], [.3, .4, .5]]), z = r.pick([1, 2, 3, 4]), x = r.int(50, 80), y = tidy(x + z * c), sw = r.f() < .5;
      return { q: `Two models score ${x} and ${num(y)}, with standard errors ${sw ? b : a} and ${sw ? a : b}. How many standard errors apart are they?`, a: z, p: { a, b, x, y }, wrong: [[tidy(+(z * c / (a + b)).toFixed(1)), 'sd-add'], [tidy(z * c), 'proj-norm'], [tidy(+(z * c / b).toFixed(1)), 'one-path'], [z + 1, 'slip'], [tidy(+(z * c / (c * c)).toFixed(1)), 'no-root']],
        why: [m`Error of the difference: $\sqrt{${a}^2 + ${b}^2} = ${c}$`, m`$\frac{${num(y - x)}}{${c}} = ${z}$`, z >= 2 ? 'Two or more: more than chance explains comfortably.' : 'Less than two: this could well be chance.'] };
    }),
    quick('inv-meaning', 1150, 20, pool([
      ['A test gives p = 0.03. What does that mean?', 'With no effect, data this extreme would appear 3% of the time', [['The probability that there is no effect is 3%', 'p-value'], ['The effect is real with probability 97%', 'p-value'], ['The effect has a size of 3%', 'p-value']], ['A p-value starts from "no effect" and talks about the data. It says nothing directly about the effect.']],
      ['What is the power of a test?', 'The probability of finding an effect that is there', [['The probability that the effect is real', 'p-value'], ['One minus the p-value', 'p-value'], ['The size of the effect', 'concept']], ['Low power means that you often miss real effects. More data raises it.']],
      ['A tiny difference has p = 0.0001. What do you know?', 'It is probably not zero, but it may be too small to matter', [['It is a large effect', 'p-value'], ['It is an important effect', 'p-value'], ['The experiment was too small', 'concept']], ['With enough data, even a useless difference is significant. Look at its size as well.']],
      ['The 95% interval for an improvement runs from −1 to 7 points. What follows?', 'No improvement is still possible', [['There is no improvement', 'p-value'], ['The improvement is 3 points for sure', 'concept'], ['The improvement is significant', 'concept']], ['Zero lies inside. So does 6. The data does not decide yet.']],
      ['You look at the results every day and stop as soon as p < 0.05. What happens?', 'False alarms become much more frequent than 5%', [['Nothing, that is fine', 'p-value'], ['The power goes down', 'concept'], ['The false alarms stay at 5%', 'p-value']], ['Each look is another chance to be fooled. Fix the size of the experiment first, or use a sequential test.']],
    ])),
  ],
},
{
  id: 'likelihood', tier: 3, title: 'Maximum likelihood',
  idea: m`Which setting of the model makes the data that you saw most likely? Answering that is maximum likelihood, and it is what training a network does. Because products of many small numbers are awkward, we maximise the logarithm, which turns them into sums.

The familiar losses come from here. Assume normal noise and you get the squared error. Assume a class label and you get the cross-entropy. Add a prior belief that weights are small and you get weight decay.`,
  rule: m`\hat{\theta} = \arg\max_\theta \sum_i \log p(x_i \mid \theta)`,
  ex: { q: 'A coin shows 7 heads in 10 flips. What is the most likely value of p?', lines: [
    [m`\ell(p) = 7 \ln p + 3 \ln(1 - p)`, 'The log-likelihood.'],
    [m`\frac{7}{p} - \frac{3}{1 - p} = 0`, 'Flat at the top.'],
    [m`7 - 7p = 3p \;\Rightarrow\; p = 0.7`, 'Just the share of heads.']] },
  trick: 'For most simple models, the answer is what you would have guessed: the share, the average, one over the average waiting time.',
  trap: 'Three heads in three flips give p = 1: never tails again. With little data, add a prior.',
  see: 25,
  gens: [
    quick('lik-share', 950, 12, r => {
      const n = r.pick([10, 12, 15, 16, 20, 25]), k = r.not(2, n - 2, n / 2), sm = r.f() < .5;
      return { q: sm ? `${k} successes in ${n} tries. Add one imagined success and one imagined failure (Laplace). What is the estimate of p?` : `${k} successes in ${n} tries. What is the maximum likelihood estimate of p?`, a: sm ? F(k + 1, n + 2) : F(k, n), val: sm ? (k + 1) / (n + 2) : k / n, p: { n, k, sm }, wrong: [[sm ? F(k, n) : F(k + 1, n + 2), 'prior'], [F(k, n - k), 'odds'], [F(n - k, n), 'complement'], [F(k + 1, n + (sm ? 1 : 0)), 'off-by-one']],
        why: sm ? [m`$\frac{${k} + 1}{${n} + 2} = ${frac(k + 1, n + 2)}$`, 'This is Bayes with a flat prior: the estimate never reaches 0 or 1.'] : [m`The share of successes: $${frac(k, n)}$`] };
    }),
    long('lik-rate', 1200, 60, r => {
      const n = r.pick([3, 4, 5]), avg = r.pick([2, 4, 5, 8, 10]), d = n === 3 ? [-1, 0, 1] : n === 4 ? [-1, -1, 1, 1] : [-1, -1, 0, 1, 1], x = r.shuffle(d.map((t, i) => avg + t * (i % 2 && avg > 4 ? 3 : 1))), S = sum(x);
      return { q: m`Waiting times ${x.join(', ')} come from an exponential distribution, $p(x) = \lambda e^{-\lambda x}$. What is the most likely $\lambda$?`, a: F(n, S), val: n / S, p: { x }, wrong: [[F(S, n), 'no-flip'], [F(1, S), 'one-path'], [F(n, S + n), 'prior'], [F(n + 1, S), 'off-by-one']],
        why: [m`$\ell(\lambda) = ${n} \ln \lambda - ${S}\lambda$`, m`$\frac{${n}}{\lambda} - ${S} = 0$`, m`$\lambda = ${frac(n, S)}$, one over the average waiting time.`] };
    }),
    quick('lik-loss', 1150, 15, pool([
      ['You train with the squared error. Which noise do you assume?', 'Normal noise with a constant width', [['Uniform noise', 'concept'], ['No noise', 'concept'], ['Noise with heavy tails', 'concept']], [m`$-\log e^{-(y - \hat{y})^2 / 2\sigma^2}$ is the squared error, up to a constant.`]],
      ['You train with the absolute error. What does the best constant prediction come to?', 'The median', [['The mean', 'concept'], ['The mode', 'concept'], ['The maximum', 'concept']], ['Squared error leads to the mean, absolute error to the median.']],
      ['Weight decay is the same as which prior on the weights?', 'A normal distribution around zero', [['A uniform distribution', 'prior'], ['A Laplace distribution around zero', 'concept'], ['A normal distribution around one', 'concept']], [m`$-\log e^{-w^2 / 2\tau^2}$ gives a penalty on $w^2$. Laplace gives L1.`]],
      ['Maximising the likelihood of class labels is the same as minimising', 'the cross-entropy', [['the squared error', 'concept'], ['the entropy of the labels', 'concept'], ['the accuracy', 'concept']], [m`The loss is $-\log p(\text{right class})$, averaged over the data.`]],
      ['Why take the logarithm of the likelihood?', 'Products become sums, and the maximum stays in place', [['It makes the likelihood larger', 'concept'], ['It turns it into a probability', 'concept'], ['It removes the need for data', 'concept']], ['The logarithm always rises, so the best parameter is the same. And the sum does not underflow.']],
    ])),
  ],
},
{
  id: 'regression', tier: 3, title: 'Correlation and regression',
  idea: m`Correlation $r$ measures how closely points follow a straight line, from $-1$ to $1$. Its square is the share of the variance that the line explains: with $r = 0.5$ it is only a quarter.

In standard units, the best line has slope $r$. So a parent two standard deviations above average has a child, on average, only $2r$ above. This regression to the mean needs no cause. It happens whenever the relation is not perfect.`,
  rule: m`\text{slope} = r\,\frac{\sigma_y}{\sigma_x} \qquad R^2 = r^2 \qquad r = \frac{\operatorname{Cov}(X, Y)}{\sigma_x \sigma_y}`,
  ex: { q: m`$r = 0.6$, $\sigma_x = 2$, $\sigma_y = 10$. A point lies 3 above the mean of $x$. What do you predict for $y$?`, lines: [
    [m`\text{slope} = 0.6 \times \frac{10}{2} = 3`, 'Per unit of x.'],
    [m`3 \times 3 = 9`, 'Above the mean of y.'],
    [m`\text{In standard units: } 1.5 \times 0.6 = 0.9`, 'It is pulled towards the middle.']] },
  trick: 'After an extreme result, expect something less extreme. No explanation is needed.',
  trap: 'A correlation of zero does not mean no relation. Points on a circle or a parabola can have r = 0.',
  see: 25,
  gens: [
    quick('reg-slope', 1150, 15, r => {
      const c = r.pick([.2, .4, .5, .6, .8, -.5, -.4]), sx = r.pick([2, 4, 5, 10]), sy = sx * r.pick([2, 3, 5, .5]), a = tidy(c * sy / sx);
      return { q: m`$r = ${c}$, $\sigma_x = ${sx}$ and $\sigma_y = ${num(sy)}$. What is the slope of the regression line for $y$?`, a, p: { c, sx, sy }, wrong: [[tidy(c * sx / sy), 'no-flip'], [c, 'concept'], [tidy(sy / sx), 'concept'], [tidy(c * c * sy / sx), 'square'], [-a, 'sign']], why: [m`$r\,\frac{\sigma_y}{\sigma_x} = ${c} \times \frac{${num(sy)}}{${sx}} = ${num(a)}$`] };
    }),
    quick('reg-explained', 1000, 8, r => {
      const c = r.pick([.1, .2, .3, .4, .5, .6, .7, .8, .9, -.5, -.8, -.6]), a = Math.round(c * c * 100);
      return { q: m`Two variables have a correlation of $${c}$. What share of the variance does the regression line explain?`, a, f: pct, p: { c }, wrong: [[Math.abs(c) * 100, 'square'], [100 - a, 'complement'], [tidy(+(Math.sqrt(Math.abs(c)) * 100).toFixed(0)), 'no-root'], [Math.abs(c) * 50, 'half']], why: [m`$R^2 = r^2 = ${num(c * c)}$`] };
    }),
    quick('reg-mean', 1200, 15, r => {
      const c = r.pick([.4, .5, .6, .8]), z = r.pick([-2, 1, 2, 3, -1]), s = r.pick([5, 10, 15, 20]), mu = 10 * r.int(5, 12), a = tidy(mu + c * z * s);
      return { q: `Two exams each have mean ${mu} and standard deviation ${s}, with a correlation of ${c}. A student scores ${mu + z * s} in the first. What do you predict for the second?`, a, p: { c, z, s, mu }, wrong: [[mu + z * s, 'concept'], [mu, 'concept'], [tidy(mu - c * z * s), 'sign'], [tidy((mu + z * s) * c), 'concept'], [tidy(mu + c * c * z * s), 'square']],
        why: [m`The first score is ${Math.abs(z)} standard deviation${Math.abs(z) > 1 ? 's' : ''} ${z > 0 ? 'above' : 'below'} the mean.`, m`Predict $${c} \times ${Math.abs(z)}$ of them for the second: $${mu} ${sg(tidy(c * z * s))} = ${num(a)}$`] };
    }),
    quick('reg-fit', 1050, 15, pool([
      ['The training error is low and the test error is high. What is it?', 'Overfitting: high variance', [['Underfitting: high bias', 'complement'], ['A good fit', 'concept'], ['Too little capacity', 'complement']], ['The model has learned the noise. More data, regularisation or a smaller model help.']],
      ['Training error and test error are both high and close together. What helps?', 'A more capable model', [['More data of the same kind', 'concept'], ['More regularisation', 'complement'], ['Stopping earlier', 'complement']], ['The model is too simple: high bias. More data will not fix that.']],
      [m`You add a column of random numbers to a linear regression. What happens to $R^2$ on the training data?`, 'It stays the same or goes up', [['It goes down', 'concept'], ['It becomes zero', 'concept'], ['It is always unchanged', 'concept']], ['Least squares can always ignore the column, so it cannot do worse. That is why the training score proves little.']],
      ['Ice cream sales and drownings are correlated. What is the most likely reason?', 'Hot weather causes both', [['Ice cream causes drowning', 'concept'], ['Drowning causes ice cream sales', 'concept'], ['It must be chance', 'concept']], ['A common cause: a confounder. Correlation alone cannot tell the cases apart.']],
    ])),
  ],
},
{
  id: 'classify', tier: 2, title: 'Precision, recall and what accuracy hides',
  idea: m`Accuracy misleads when one class is rare. If 1% of payments are fraud, a program that always says "fine" is 99% accurate and useless.

So ask two questions. Of those I flagged, how many were right? That is precision. Of those that were there, how many did I find? That is recall. Moving the threshold trades one for the other. F1 is their harmonic mean, and it stays close to the worse of the two.`,
  rule: m`\text{precision} = \frac{TP}{TP + FP} \qquad \text{recall} = \frac{TP}{TP + FN} \qquad F_1 = \frac{2pr}{p + r}`,
  ex: { q: 'There are 40 defects. The detector reports 50 and 30 of them are real. Precision and recall?', lines: [
    [m`\text{precision} = \frac{30}{50} = 0.6`, 'Out of what was reported.'],
    [m`\text{recall} = \frac{30}{40} = 0.75`, 'Out of what was there.'],
    [m`F_1 = \frac{2 \times 30}{50 + 40} = \frac{2}{3}`, 'Twice the hits over the sum of both totals. Quicker than the formula.']] },
  trick: 'Precision looks at your list. Recall looks at the world.',
  trap: 'The same detector has a lower precision where the thing is rarer. Recall does not change.',
  gens: [
    quick('cls-rates', 1000, 20, r => {
      const [tp, fp, fn] = r.pick([[30, 20, 10], [40, 10, 40], [60, 20, 40], [45, 5, 15], [20, 60, 5], [80, 20, 80], [12, 4, 12], [90, 60, 10], [18, 2, 12], [36, 4, 24]]), pr = r.f() < .5, tn = 100 * r.int(1, 9), v = pr ? tp / (tp + fp) : tp / (tp + fn), o = pr ? tp / (tp + fn) : tp / (tp + fp);
      return { q: `${tp} true positives, ${fp} false positives, ${fn} false negatives, ${tn} true negatives. What is the ${pr ? 'precision' : 'recall'}?`, a: tidy(v), p: { tp, fp, fn, pr }, wrong: [[tidy(o), 'confusion'], [tidy(+((tp + tn) / (tp + tn + fp + fn)).toFixed(2)), 'concept'], [tidy(1 - v), 'complement'], [tidy(+(tp / (tp + fp + fn)).toFixed(2)), 'concept']],
        why: [pr ? m`Out of everything flagged: $\frac{${tp}}{${tp} + ${fp}} = ${num(v)}$` : m`Out of everything that was there: $\frac{${tp}}{${tp} + ${fn}} = ${num(v)}$`] };
    }),
    quick('cls-f1', 1150, 25, r => {
      const [p, q, f] = r.pick([[.6, .3, .4], [.8, .2, .32], [.9, .6, .72], [.4, .6, .48], [.3, .6, .4], [.9, .1, .18], [.5, .75, .6], [.7, .3, .42], [1, .25, .4], [.6, .9, .72]]);
      return { q: `Precision ${p}, recall ${q}. What is F1?`, a: f, p: { p, q }, wrong: [[tidy((p + q) / 2), 'avg'], [tidy(p * q), 'half'], [Math.min(p, q), 'concept'], [tidy(+Math.sqrt(p * q).toFixed(2)), 'avg'], [tidy(f + .1), 'slip']],
        why: [m`$\frac{2 \times ${p} \times ${q}}{${p} + ${q}} = \frac{${num(2 * p * q)}}{${num(p + q)}} = ${f}$`, 'It is always below the plain average, unless the two are equal.'] };
    }),
    quick('cls-base', 950, 10, r => {
      const b = r.pick([.5, 1, 2, 3, 4, 5, 8, 10]);
      return { q: `${b}% of parts are defective. A program calls every part fine. What are its accuracy and its recall for defects?`, a: m`$${num(100 - b)}\%$ and $0\%$`, val: 100 - b, p: { b }, wrong: [[m`$${num(100 - b)}\%$ and $100\%$`, 'confusion'], [m`$${b}\%$ and $0\%$`, 'complement'], [m`$50\%$ and $50\%$`, 'concept']], why: [`It is right about every good part: ${num(100 - b)}%.`, 'It finds no defect at all: 0%.'] };
    }),
  ],
},
];
