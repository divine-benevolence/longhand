import { m, num, sg, frac, quick, long, pool, pct, asFrac, tidy } from './kit.js';

export default [
{
  id: 'multiply', tier: 1, title: 'Multiply in your head',
  idea: m`Split one number so that every part is easy. $23 \times 17$ is $23 \times 10$ plus $23 \times 7$. You never hold more than two numbers at a time.

When the two numbers sit at the same distance from a round one, there is a shorter way: square the middle and take away the square of the distance.`,
  rule: m`a(b + c) = ab + ac \qquad (n - d)(n + d) = n^2 - d^2`,
  ex: { q: m`Work out $47 \times 43$.`, lines: [
    [m`47 = 45 + 2,\quad 43 = 45 - 2`, 'Both are 2 away from 45.'],
    [m`45^2 - 2^2`, 'So it is a difference of squares.'],
    [m`2025 - 4`, 'A number that ends in 5 squares easily: 4 × 5 = 20, then write 25.'],
    [m`2021`, '']] },
  trick: m`To multiply by 5, halve and add a zero: $68 \times 5 = 34 \times 10$. To multiply by 25, take a quarter and add two zeros.`,
  trap: m`$23 \times 17$ is not $20 \times 10 + 3 \times 7$. Two parts times two parts gives four products.`,
  gens: [
    quick('mul-split', 850, 15, r => {
      const a = r.int(12, 29), b = r.int(12, 19), T = n => n - n % 10, u = n => n % 10;
      return { q: m`$${a} \times ${b}$`, a: a * b, p: { a, b },
        wrong: [[T(a) * T(b) + u(a) * u(b), 'cross'], [a * b + 10, 'slip'], [a * b - 10, 'slip'], [a * b + 20, 'slip']],
        why: [m`$${a} \times 10 = ${a * 10}$`, m`$${a} \times ${b - 10} = ${a * (b - 10)}$`, m`$${a * 10} + ${a * (b - 10)} = ${a * b}$`] };
    }),
    quick('mul-middle', 1000, 15, r => {
      const n = r.pick([20, 25, 30, 35, 40, 45, 50, 60, 80]), d = r.int(1, 4), a = n * n - d * d;
      return { q: m`$${n - d} \times ${n + d}$`, a, p: { x: n - d, y: n + d },
        wrong: [[n * n + d * d, 'sign'], [n * n, 'cross'], [n * n - 2 * d, 'half'], [n * n - d, 'square'], [a - 10, 'slip']],
        why: [m`Both are ${d} away from ${n}.`, m`$${n}^2 - ${d}^2 = ${n * n} - ${d * d} = ${num(a)}$`] };
    }),
    quick('mul-five', 900, 8, r => {
      const n = r.int(2, 11), x = 10 * n + 5;
      return { q: m`$${x}^2$`, a: x * x, p: { x },
        wrong: [[n * n * 100 + 25, 'cross'], [x * x + 100, 'slip'], [x * x - 100, 'slip'], [n * (n + 2) * 100 + 25, 'slip']],
        why: [m`Take the ${n} in front of the 5 and multiply by the next number: $${n} \times ${n + 1} = ${n * (n + 1)}$.`, m`Write 25 behind it: $${num(x * x)}$`] };
    }),
    quick('mul-divide', 950, 15, r => {
      const b = r.pick([6, 7, 8, 9, 12, 14, 15, 16, 18]), a = r.int(13, 48);
      return { q: m`$${a * b} \div ${b}$`, a, p: { n: a * b, b }, wrong: [[a + 1, 'slip'], [a - 1, 'slip'], [a + 10, 'slip'], [a - 10, 'slip']],
        why: [m`Take out tens first: $${b} \times ${a - a % 10} = ${b * (a - a % 10)}$`, m`What is left is $${b * (a % 10)} = ${b} \times ${a % 10}$`, m`$${a - a % 10} + ${a % 10} = ${a}$`] };
    }),
  ],
},
{
  id: 'percent', tier: 1, title: 'Percentages without a calculator',
  idea: m`Everything comes from 10% and 1%: move the point one place, or two. 35% is three times 10% plus half of 10%.

A percentage is always a percentage of something. When a price goes up by 25% and you want the old price back, you divide by 1.25. You do not take 25% off, because that would be 25% of the new, larger number.`,
  rule: m`a\% \text{ of } b = b\% \text{ of } a \qquad \text{old} = \frac{\text{new}}{1 + p}`,
  ex: { q: 'A price rises by 25% and is now 150 dollars. What was it before?', lines: [
    [m`\text{new} = 1.25 \times \text{old}`, 'The rise is measured from the old price.'],
    [m`\text{old} = 150 \div 1.25`, 'Undo a multiplication by dividing.'],
    [m`150 \div \tfrac{5}{4} = 150 \times \tfrac{4}{5}`, 'A quarter more is five quarters.'],
    [m`120`, 'Check: a quarter of 120 is 30, and 120 + 30 = 150.']] },
  trick: m`Swap when it helps. 16% of 25 looks awkward. 25% of 16 is 4.`,
  trap: 'Up 10% and then down 10% does not bring you back. You end 1% lower, because the second 10% is taken from a larger number.',
  gens: [
    quick('pct-of', 850, 10, r => {
      const p = r.pick([5, 15, 20, 30, 35, 40, 60, 70, 80, 90]), y = 20 * r.int(3, 24), a = tidy(p * y / 100);
      return { q: `What is ${p}% of ${y}?`, a, p: { p, y }, wrong: [[tidy(y - a), 'complement'], [a * 10, 'place'], [a / 10, 'place'], [tidy(a + y / 20), 'slip']],
        why: [m`10% of ${y} is ${num(y / 10)}.`, m`${p}% is ${num(p / 10)} times that: $${num(p / 10)} \times ${num(y / 10)} = ${num(a)}$`] };
    }),
    quick('pct-swap', 850, 8, r => {
      const x = 4 * r.not(2, 24, 5, 10, 20), y = r.pick([25, 50, 75]), a = x * y / 100;
      return { q: `What is ${x}% of ${y}?`, a, p: { p: x, y }, wrong: [[x * (100 - y) / 100, 'complement'], [a * 10, 'place'], [a + 2, 'slip'], [a - 1, 'slip'], [x, 'pct-base']],
        why: [`Swap it: ${y}% of ${x}.`, m`That is $${frac(y, 100)} \times ${x} = ${num(a)}$`] };
    }),
    long('pct-back', 1100, 40, r => {
      const [p, k] = r.pick([[10, 10], [20, 5], [25, 4], [50, 2], [5, 20]]), old = k * r.int(4, 20) * (p === 50 ? 4 : 2), up = r.f() < .6, now = up ? old * (1 + p / 100) : old * (1 - p / 100);
      return { q: `After ${up ? 'a rise' : 'a fall'} of ${p}%, the price is ${num(tidy(now))}. What was it before?`, a: old, p: { p, up, now },
        wrong: [[tidy(up ? now * (1 - p / 100) : now * (1 + p / 100)), 'pct-base'], [tidy(up ? now - p : now + p), 'pct-base'], [tidy(up ? now * (1 + p / 100) : now * (1 - p / 100)), 'complement'], [old + k, 'slip']],
        why: [m`$\text{new} = ${num(up ? 1 + p / 100 : 1 - p / 100)} \times \text{old}$`, m`$\text{old} = ${num(now)} \div ${num(up ? 1 + p / 100 : 1 - p / 100)} = ${num(old)}$`, m`Check: ${p}% of ${num(old)} is ${num(old * p / 100)}, and $${num(old)} ${sg((up ? 1 : -1) * old * p / 100)} = ${num(now)}$.`] };
    }),
    quick('pct-chain', 1050, 15, r => {
      const p = r.pick([10, 20, 30, 40, 50]), up = r.f() < .5, a = -p * p / 100;
      return { q: `A value goes ${up ? 'up' : 'down'} by ${p}% and then ${up ? 'down' : 'up'} by ${p}%. What is the change overall?`, a, f: pct, p: { p },
        wrong: [[0, 'pct-base'], [-a, 'sign'], [-p, 'concept'], [a * 2, 'half'], [-p / 2, 'concept']],
        why: [m`$${num(1 + p / 100)} \times ${num(1 - p / 100)} = 1 - ${num(p / 100)}^2 = ${num(1 - p * p / 1e4)}$`, m`That is ${num(-a)}% below where you started, in either order.`] };
    }),
  ],
},
{
  id: 'fractions', tier: 1, title: 'Fractions, quickly',
  idea: m`A fraction is a division that has not been carried out yet, and leaving it that way is often the fast choice. $\frac{3}{8} \times 40$ is $3 \times 5$. With 0.375 you would still be busy.

To add, cut both into pieces of the same size. To divide, turn the second one over and multiply.`,
  rule: m`\frac{a}{b} + \frac{c}{d} = \frac{ad + bc}{bd} \qquad \frac{a}{b} \div \frac{c}{d} = \frac{a}{b} \times \frac{d}{c}`,
  ex: { q: m`Work out $\frac{2}{3} - \frac{1}{4}$.`, lines: [
    [m`\frac{8}{12} - \frac{3}{12}`, 'Twelfths fit both thirds and quarters.'],
    [m`\frac{8 - 3}{12}`, 'Same pieces, so subtract the counts.'],
    [m`\frac{5}{12}`, 'Rough check: 0.67 − 0.25 is a bit over 0.4.']] },
  trick: m`Learn the eighths: 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875. Learn also $\frac{1}{7} \approx 0.143$ and $\frac{1}{6} \approx 0.167$.`,
  trap: m`$\frac{1}{2} + \frac{1}{3}$ is not $\frac{2}{5}$. That would be less than the half you started with.`,
  gens: [
    quick('frac-add', 900, 20, r => {
      const b = r.int(2, 8), d = r.not(3, 9, b), a = r.int(1, b - 1), c = r.int(1, d - 1), s = r.f() < .6 || a * d <= c * b ? 1 : -1, n = a * d + s * c * b;
      return { q: m`$\frac{${a}}{${b}} ${s > 0 ? '+' : '-'} \frac{${c}}{${d}}$`, a: `$${frac(n, b * d)}$`, val: n / (b * d), p: { a, b, c, d, s },
        wrong: [[`$${frac(a + s * c, s > 0 ? b + d : (b * d))}$`, 'add-across'], [`$${frac(a + c, b * d)}$`, 'add-across'], [`$${frac(a * c, b * d)}$`, 'concept'], [`$${frac(n + 1, b * d)}$`, 'slip'], [`$${frac(n + 2, b * d)}$`, 'slip']],
        why: [m`Bring both to ${b * d}: $\frac{${a * d}}{${b * d}} ${s > 0 ? '+' : '-'} \frac{${c * b}}{${b * d}}$`, m`$\frac{${n}}{${b * d}} = ${frac(n, b * d)}$`] };
    }),
    quick('frac-divide', 900, 15, r => {
      const b = r.int(2, 9), d = r.int(3, 9), a = r.int(1, 7), c = r.not(1, 7, a, d);
      return { q: m`$\frac{${a}}{${b}} \div \frac{${c}}{${d}}$`, a: `$${frac(a * d, b * c)}$`, val: a * d / (b * c), p: { a, b, c, d },
        wrong: [[`$${frac(a * c, b * d)}$`, 'no-flip'], [`$${frac(b * c, a * d)}$`, 'no-flip'], [`$${frac(b * d, a * c)}$`, 'no-flip'], [`$${frac(a * d + 1, b * c)}$`, 'slip']],
        why: [m`Turn the second one over: $\frac{${a}}{${b}} \times \frac{${d}}{${c}}$`, m`$\frac{${a * d}}{${b * c}} = ${frac(a * d, b * c)}$`] };
    }),
    quick('frac-decimal', 800, 6, r => {
      const [a, b] = r.pick([[1, 8], [3, 8], [5, 8], [7, 8], [1, 16], [3, 16], [3, 20], [7, 20], [9, 20], [4, 25], [9, 25], [1, 40], [3, 40]]), v = a / b;
      return { q: m`Write $\frac{${a}}{${b}}$ as a decimal.`, a: v, p: { a, b }, wrong: [[tidy(v + 1 / b), 'recall'], [tidy(v - 1 / b), 'recall'], [tidy(v / 10), 'place'], [tidy(v + 2 / b), 'recall']].filter(w => w[0] > 0),
        why: [m`$\frac{1}{${b}} = ${num(1 / b)}$`, a > 1 ? m`$${a} \times ${num(1 / b)} = ${num(v)}$` : 'Worth knowing by heart.'] };
    }),
    quick('frac-part', 900, 12, r => {
      const b = r.pick([3, 4, 5, 6, 7, 8, 9, 12]), a = r.int(2, b - 1), k = r.int(3, 15);
      return { q: m`$\frac{${a}}{${b}}$ of a number is ${a * k}. What is the number?`, a: b * k, p: { a, b, v: a * k },
        wrong: [[a * a * k / b % 1 ? a * k + b : a * a * k / b, 'no-flip'], [k, 'unknown'], [b * k + b, 'slip'], [b * k - k, 'off-by-one'], [a * k * 2, 'concept']],
        why: [m`One ${b === 4 ? 'quarter' : 'part'} is $${a * k} \div ${a} = ${k}$.`, m`The whole is ${b} parts: $${b} \times ${k} = ${b * k}$`] };
    }),
  ],
},
{
  id: 'powers-of-two', tier: 1, title: 'Powers of two, bits and bytes',
  idea: m`One fact does most of the work: $2^{10} = 1024$, which is close to a thousand. So every ten doublings are three more zeros. $2^{34}$ is $2^4$ times three thousands multiplied together, about 16 billion.

Memory follows. Parameters times bits, divided by eight, is bytes. Seven billion parameters in 4 bits are 3.5 GB.`,
  rule: m`2^{10k + j} \approx 2^j \times 10^{3k} \qquad \text{bytes} = \frac{\text{parameters} \times \text{bits}}{8}`,
  ex: { q: m`About how large is $2^{33}$?`, lines: [
    [m`2^{33} = 2^3 \times 2^{30}`, 'Split off the tens.'],
    [m`2^{30} \approx 10^9`, 'Ten doublings, three times.'],
    [m`8 \times 10^9`, 'Eight billion. The exact value is 7% higher, because 1024 is a little more than 1000.']] },
  trick: 'Know the first ten: 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024. Then 65,536 is 16 of them.',
  trap: 'Network speeds are given in bits, file sizes in bytes. A gigabyte over a gigabit line takes eight seconds, not one.',
  see: 32,
  gens: [
    quick('pow2-value', 800, 6, r => {
      const n = r.int(5, 14), a = 2 ** n;
      return { q: m`$2^{${n}}$`, a, p: { n }, wrong: [[a * 2, 'off-by-one'], [a / 2, 'off-by-one'], [2 * n, 'power-times'], [a * 4, 'off-by-one']], why: [n > 10 ? m`$2^{10} \times 2^{${n - 10}} = 1024 \times ${2 ** (n - 10)} = ${num(a)}$` : m`Double from $2^5 = 32$, or halve from $2^{10} = 1024$: $${num(a)}$`] };
    }),
    quick('pow2-memory', 950, 12, r => {
      const B = r.pick([1, 3, 7, 8, 13, 14, 32, 70]), b = r.pick([2, 4, 8, 16, 32]), a = B * b / 8;
      return { q: `A model has ${B} billion parameters, stored in ${b} bits each. How much memory do the weights take?`, a, f: n => `${num(tidy(n))} GB`, p: { B, b },
        wrong: [[B * b, 'bits'], [a * 2, 'half'], [a / 2, 'half'], [B * 8 / b, 'no-flip'], [B, 'bits']], why: [m`$${b}$ bits are $${frac(b, 8)}$ ${b === 8 ? 'byte' : b < 8 ? 'of a byte' : 'bytes'}.`, m`$${B} \times 10^9 \times ${frac(b, 8)}$ bytes is ${num(a)} GB.`] };
    }),
    quick('pow2-size', 1000, 12, r => {
      const j = r.int(1, 5), k = r.int(1, 4), f = (c, e) => m`$${c} \times 10^{${e}}$`, c = 2 ** j;
      return { q: m`About how large is $2^{${10 * k + j}}$?`, a: f(c, 3 * k), val: c * 10 ** (3 * k), p: { n: 10 * k + j }, wrong: [[f(c, 3 * k + 1), 'place'], [f(c * 2, 3 * k), 'off-by-one'], [f(c, 3 * k - 1), 'place'], [f(2 * j === c ? c + 1 : 2 * j, 3 * k), 'power-times']],
        why: [m`$2^{${10 * k + j}} = 2^{${j}} \times 2^{${10 * k}}$`, m`Every ten doublings are about a thousand: $${c} \times 10^{${3 * k}}$`] };
    }),
  ],
},
{
  id: 'estimate', tier: 1, title: 'Estimate before you calculate',
  idea: m`An estimate is the best guard against a wrong answer from a calculator, a colleague or a chatbot. Write each number as something between 1 and 10 times a power of ten. Multiply the fronts, add the exponents.

For a square root, start from the nearest square you know and correct: $\sqrt{70}$ is a little more than 8, and the correction is what is left over, divided by twice the root.`,
  rule: m`(a \times 10^m)(b \times 10^n) = ab \times 10^{m+n} \qquad \sqrt{k^2 + e} \approx k + \frac{e}{2k}`,
  ex: { q: m`Estimate $\sqrt{70}$.`, lines: [
    [m`70 = 64 + 6`, 'The nearest square below is 8 × 8.'],
    [m`8 + \frac{6}{2 \times 8}`, 'What is left over, divided by twice the root.'],
    [m`8.375`, 'The true value is 8.367.']] },
  trick: m`A year has about $\pi \times 10^7$ seconds. The error is under half a percent.`,
  trap: 'A million and a billion feel alike. A million seconds are 12 days. A billion seconds are 32 years.',
  gens: [
    quick('est-root', 1000, 15, r => {
      const k = r.int(4, 12), e = r.int(2, k), n = k * k + e, a = +Math.sqrt(n).toFixed(1);
      return { q: m`Which is closest to $\sqrt{${n}}$?`, a, p: { n }, wrong: [[+(k + e / k).toFixed(1), 'half'], [+(a + .4).toFixed(1), 'slip'], [+(a - .3).toFixed(1), 'slip'], [+(a + .8).toFixed(1), 'slip'], [+(a - .6).toFixed(1), 'slip']],
        why: [m`$${n} = ${k}^2 + ${e}$`, m`$${k} + \frac{${e}}{${2 * k}} \approx ${num(+(k + e / 2 / k).toFixed(2))}$`] };
    }),
    quick('est-powers', 950, 12, r => {
      const a = r.int(2, 4), b = r.int(2, a === 2 ? 4 : a === 3 ? 3 : 2), x = r.int(3, 9), y = r.not(-6, 6, 0, 1), div = r.f() < .4, f = (c, e) => m`$${c} \times 10^{${e}}$`;
      const c = div ? b : a * b, e = div ? x - y : x + y;
      return { q: div ? m`$(${a * b} \times 10^{${x}}) \div (${a} \times 10^{${y}})$` : m`$(${a} \times 10^{${x}}) \times (${b} \times 10^{${y}})$`, a: f(c, e), val: c * 10 ** e, p: { x: (div ? a * b : a) * 10 ** x, y: (div ? a : b) * 10 ** y, div },
        wrong: [[f(c, div ? x + y : x - y), 'exp-neg'], [f(c, e + 1), 'place'], [f(c, e - 1), 'place'], [f(div ? a * b - a : a + b === c ? c + 1 : a + b, e), 'concept']],
        why: [m`Fronts: $${div ? m`${a * b} \div ${a}` : m`${a} \times ${b}`} = ${c}$`, m`Exponents: $${x} ${div ? '-' : '+'} ${y < 0 ? `(${y})` : y} = ${e}$`] };
    }),
    quick('est-know', 900, 12, pool([
      ['About how many seconds are in a day?', '86,000', [['8,600', 'place'], ['3,600', 'recall'], ['860,000', 'place']], [m`$24 \times 3600 = 86{,}400$`]],
      ['About how many seconds are in a year?', '30 million', [['3 million', 'place'], ['300 million', 'place'], ['1 billion', 'place']], [m`$86{,}400 \times 365 \approx 9 \times 10^4 \times 3.6 \times 10^2 \approx 3.2 \times 10^7$`]],
      ['About how long is a billion seconds?', '32 years', [['12 days', 'place'], ['3 years', 'place'], ['320 years', 'place']], [m`A year is about $3.15 \times 10^7$ seconds.`, m`$10^9 \div (3.15 \times 10^7) \approx 32$`]],
      ['A service answers 100 requests per second. About how many is that per day?', '9 million', [['900,000', 'place'], ['90 million', 'place'], ['360,000', 'recall']], [m`A day has 86,400 seconds.`, m`$100 \times 86{,}400 = 8.64 \times 10^6$`]],
      ['A model reads 50 tokens per second. About how long does it need for a million tokens?', '5.5 hours', [['33 minutes', 'place'], ['2.3 days', 'place'], ['20 hours', 'slip']], [m`$10^6 \div 50 = 20{,}000$ seconds`, m`$20{,}000 \div 3600 \approx 5.6$ hours`]],
      ['About how many hours are in a year?', '8,800', [['3,650', 'recall'], ['88,000', 'place'], ['5,200', 'slip']], [m`$24 \times 365 = 8760$`]],
      ['A GPU draws 700 watts for a whole day. About how much energy is that?', '17 kWh', [['1.7 kWh', 'place'], ['170 kWh', 'place'], ['29 kWh', 'no-flip']], [m`$0.7 \times 24 = 16.8$ kWh`]],
    ])),
  ],
},
];
