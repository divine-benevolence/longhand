import { m, num, sg, par, frac, vec, row, mat, sum, quick, long, pool, pct, tidy, gcd } from './kit.js';
const dot = (a, b) => sum(a.map((x, i) => x * b[i]));
const prod = (a, b) => a.map((x, i) => `${par(x)} \\cdot ${par(b[i])}`).join(' + ');

export default [
{
  id: 'vectors', tier: 1, title: 'Vectors, length and angle',
  idea: m`A vector is a list of numbers, and also an arrow. The dot product multiplies matching entries and adds them up. It measures agreement: large when two arrows point the same way, zero when they stand at a right angle, negative when they point apart.

Divide the dot product by both lengths, and only the angle is left. That is cosine similarity, the usual way to compare two embeddings.`,
  rule: m`a \cdot b = \sum_i a_i b_i = \|a\| \|b\| \cos\theta \qquad \|a\| = \sqrt{a \cdot a}`,
  ex: { q: m`What is the cosine similarity of $(3, 4)$ and $(4, 3)$?`, lines: [
    [m`a \cdot b = 12 + 12 = 24`, 'Matching entries, multiplied and added.'],
    [m`\|a\| = \|b\| = 5`, 'The 3-4-5 triangle.'],
    [m`\cos\theta = \frac{24}{25}`, 'Close to 1, so they point nearly the same way.']] },
  trick: 'Lengths worth knowing: (3, 4) is 5, (5, 12) is 13, (1, 2, 2) is 3, (2, 3, 6) is 7.',
  trap: 'A large dot product does not prove similarity. Long vectors have large dot products.',
  see: 7,
  gens: [
    quick('dot-value', 800, 15, r => {
      const n = r.int(2, 3), a = Array.from({ length: n }, () => r.nz(-5, 6)), b = Array.from({ length: n }, () => r.nz(-5, 6)), v = dot(a, b);
      return { q: m`$${vec(a)} \cdot ${vec(b)}$`, a: v, p: { a, b }, wrong: [[sum(a.map((x, i) => Math.abs(x * b[i]))), 'sign'], [v - 2 * a[n - 1] * b[n - 1], 'sign'], [sum(a) + sum(b), 'concept'], [sum(a) * sum(b), 'concept'], [a[0] * b[0], 'slip']],
        why: [m`$${prod(a, b)}$`, m`$${a.map((x, i) => x * b[i]).map((x, i) => i ? sg(x) : num(x)).join(' ')} = ${v}$`] };
    }),
    quick('dot-length', 850, 10, r => {
      const [v, l] = r.pick([[[3, 4], 5], [[6, 8], 10], [[5, 12], 13], [[8, 15], 17], [[1, 2, 2], 3], [[2, 3, 6], 7], [[2, 4, 4], 6], [[1, 4, 8], 9], [[4, 4, 7], 9], [[2, 6, 9], 11], [[1, 1, 1, 1], 2], [[2, 2, 2, 2], 4]]), a = r.shuffle(v).map(x => r.f() < .3 ? -x : x);
      return { q: m`What is the length of $${row(a)}$?`, a: l, p: { a }, wrong: [[sum(v), 'norm'], [l * l, 'no-root'], [Math.max(...v), 'concept'], [l + 1, 'slip'], [l - 1, 'slip']],
        why: [m`$\sqrt{${v.map(x => x * x).join(' + ')}} = \sqrt{${l * l}} = ${l}$`] };
    }),
    long('dot-cosine', 1050, 45, r => {
      const T = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [6, 8, 10], [8, 6, 10]], a = r.pick(T), b = r.pick(T.filter(t => t[0] / t[1] !== a[0] / a[1])), v = a[0] * b[0] + a[1] * b[1], F = (x, y) => `$${frac(x, y)}$`;
      return { q: m`What is the cosine similarity of $${row(a.slice(0, 2))}$ and $${row(b.slice(0, 2))}$?`, a: F(v, a[2] * b[2]), val: v / a[2] / b[2], p: { a: a.slice(0, 2), b: b.slice(0, 2) }, wrong: [[F(v, a[2] ** 2 * b[2]), 'proj-norm'], [F(v, a[2] + b[2]), 'proj-norm'], [F(v - 1, a[2] * b[2]), 'slip'], [F(v, (a[2] * b[2]) ** 2), 'no-root'], [F(Math.abs(a[0] * b[1] - a[1] * b[0]), a[2] * b[2]), 'elementwise']],
        why: [m`Dot product: $${a[0] * b[0]} + ${a[1] * b[1]} = ${v}$`, m`Lengths: ${a[2]} and ${b[2]}`, m`$\frac{${v}}{${a[2] * b[2]}}${gcd(v, a[2] * b[2]) > 1 ? ` = ${frac(v, a[2] * b[2])}` : ''}$`] };
    }),
    quick('dot-right', 1000, 20, r => {
      const a = r.nz(1, 5), b = r.nz(-4, 5), c = r.nz(-4, 4), k = -b * c;
      return { q: m`For which $k$ is $${row([a, b])}$ at a right angle to $(k,\ ${num(a * c)})$?`, a: k, p: { a, b, d: a * c }, wrong: [[-k, 'sign'], [tidy(a * a * c / b), 'concept'], [0, 'concept'], [b * c + a, 'slip'], [k + 1, 'slip']].filter(w => Number.isInteger(w[0])),
        why: [m`A right angle means a dot product of zero.`, m`$${a === 1 ? '' : a}k ${sg(b * a * c)} = 0$, so $k = ${num(k)}$`] };
    }),
  ],
},
{
  id: 'matrices', tier: 1, title: 'Multiplying matrices',
  idea: m`A matrix is a machine that takes a vector and returns another. Multiplying two matrices puts one machine behind the other. Each entry of the product is a row of the left one times a column of the right one.

Always write down the shapes first. $(m \times n)(n \times p)$ gives $m \times p$: the inner numbers must match, and they vanish. Half of all bugs in a neural network are visible at this step.`,
  rule: m`(AB)_{ij} = \sum_k A_{ik} B_{kj} \qquad (m \times n)(n \times p) \to (m \times p)`,
  ex: { q: m`Work out $\begin{pmatrix}1 & 2\\3 & 4\end{pmatrix}\begin{pmatrix}5\\6\end{pmatrix}$.`, lines: [
    [m`(2 \times 2)(2 \times 1) \to (2 \times 1)`, 'Shapes first.'],
    [m`5 \begin{pmatrix}1\\3\end{pmatrix} + 6 \begin{pmatrix}2\\4\end{pmatrix}`, 'Another way to see it: a mix of the columns.'],
    [m`\begin{pmatrix}17\\39\end{pmatrix}`, '']] },
  trick: 'Order changes the cost. For A(Bx), multiply the vector first: two cheap products take the place of one expensive one.',
  trap: m`$AB$ and $BA$ are usually different. And $(AB)^T = B^T A^T$, with the order turned round.`,
  see: 7,
  gens: [
    quick('mat-shape', 850, 10, r => {
      const [a, b, c] = r.shuffle([2, 3, 4, 5, 8, 16, 32, 64, 128]).slice(0, 3), t = r.f() < .5, S = (x, y) => m`$${x} \times ${y}$`;
      return { q: t ? m`$A$ is $${b} \times ${a}$ and $B$ is $${b} \times ${c}$. What is the shape of $A^T B$?` : m`$A$ is $${a} \times ${b}$ and $B$ is $${b} \times ${c}$. What is the shape of $AB$?`, a: S(a, c), val: a * 1000 + c, p: { a, b, c, t }, wrong: [[S(b, b), 'shape'], [S(c, a), 'transpose'], [t ? 'It does not work' : S(a, b), 'shape'], [S(b, c), 'shape']],
        why: [t ? m`$A^T$ is $${a} \times ${b}$.` : 'Write the shapes next to each other.', m`$(${a} \times ${b})(${b} \times ${c})$: the ${b} matches and vanishes.`] };
    }),
    quick('mat-entry', 950, 20, r => {
      const A = [[r.nz(-3, 5), r.nz(-3, 5)], [r.nz(-3, 5), r.nz(-3, 5)]], B = [[r.nz(-3, 5), r.nz(-3, 5)], [r.nz(-3, 5), r.nz(-3, 5)]], i = r.int(0, 1), j = r.int(0, 1), e = (X, Y, i, j) => X[i][0] * Y[0][j] + X[i][1] * Y[1][j];
      return { q: m`What is the ${i ? 'lower' : 'upper'} ${j ? 'right' : 'left'} entry of $${mat(A)}${mat(B)}$?`, a: e(A, B, i, j), p: { A, B, i, j }, wrong: [[e(B, A, i, j), 'row-col'], [A[i][j] * B[i][j], 'elementwise'], [e(A, B, 1 - i, j), 'row-col'], [e(A, B, i, 1 - j), 'row-col']],
        why: [m`Row ${i + 1} of the left, column ${j + 1} of the right.`, m`$${prod(A[i], [B[0][j], B[1][j]])} = ${e(A, B, i, j)}$`] };
    }),
    quick('mat-rules', 950, 12, pool([
      [m`$(AB)^T$ is equal to`, m`$B^T A^T$`, [[m`$A^T B^T$`, 'transpose'], [m`$AB$`, 'transpose'], [m`$BA$`, 'transpose']], [m`Turning a product round turns the order round. Check the shapes: only this one always fits.`]],
      [m`$(AB)^{-1}$ is equal to`, m`$B^{-1} A^{-1}$`, [[m`$A^{-1} B^{-1}$`, 'concept'], [m`$BA$`, 'concept'], [m`$\frac{1}{AB}$, entry by entry`, 'elementwise']], ['Socks and shoes: what went on last comes off first.']],
      [m`Which is always true for square matrices $A$ and $B$?`, m`$(A + B)C = AC + BC$`, [[m`$AB = BA$`, 'concept'], [m`$AB = 0$ means $A = 0$ or $B = 0$`, 'concept'], [m`$(A + B)^2 = A^2 + 2AB + B^2$`, 'concept']], [m`Matrices distribute over sums, but the order matters. $(A+B)^2$ is $A^2 + AB + BA + B^2$.`]],
      [m`$Q$ has orthonormal columns and is square. What is $Q^T Q$?`, 'The identity', [['The zero matrix', 'concept'], [m`$Q^2$`, 'transpose'], [m`$2Q$`, 'concept']], ['Each entry is the dot product of two columns: 1 with itself, 0 with any other.']],
      [m`$x$ is a column vector with $n$ entries. What is the shape of $x x^T$?`, m`$n \times n$`, [[m`$1 \times 1$`, 'transpose'], [m`$n \times 1$`, 'shape'], [m`$1 \times n$`, 'shape']], [m`$(n \times 1)(1 \times n) \to n \times n$. This is the outer product. $x^T x$ is the single number.`]],
    ])),
    quick('mat-cost', 1100, 20, r => {
      const k = r.int(1, 3), n = 10 ** k, F = (c, e) => m`$${c} \times 10^{${e}}$`;
      return { q: m`$A$ and $B$ are $${num(n)} \times ${num(n)}$ and $x$ is a vector. How many multiplications does $A(Bx)$ take?`, a: F(2, 2 * k), val: 2 * n * n, p: { n }, wrong: [[F(1, 3 * k), 'concept'], [F(1, 2 * k), 'half'], [F(2, 3 * k), 'place'], [F(2, k), 'square']],
        why: [m`$Bx$ takes $n^2 = 10^{${2 * k}}$ multiplications and gives a vector.`, m`$A$ times that takes $n^2$ again. $(AB)x$ would take $n^3$ for the first step alone.`] };
    }),
  ],
},
{
  id: 'determinant', tier: 2, title: 'Determinants and inverses',
  idea: m`The determinant says how much a matrix stretches area. Two means areas double. Negative means the picture is also flipped. Zero means it is squashed flat, and then there is no way back: no inverse.

For a 2 by 2 matrix, both fit in your head. The inverse swaps the diagonal, turns the signs of the other two, and divides by the determinant.`,
  rule: m`\det\begin{pmatrix}a & b\\c & d\end{pmatrix} = ad - bc \qquad \begin{pmatrix}a & b\\c & d\end{pmatrix}^{-1} = \frac{1}{ad - bc}\begin{pmatrix}d & -b\\-c & a\end{pmatrix}`,
  ex: { q: m`Find the inverse of $\begin{pmatrix}3 & 5\\1 & 2\end{pmatrix}$.`, lines: [
    [m`\det = 3 \cdot 2 - 5 \cdot 1 = 1`, 'Not zero, so there is an inverse.'],
    [m`\begin{pmatrix}2 & -5\\-1 & 3\end{pmatrix}`, 'Swap the diagonal, turn the signs of the others.'],
    [m`\begin{pmatrix}3 & 5\\1 & 2\end{pmatrix}\begin{pmatrix}2 & -5\\-1 & 3\end{pmatrix} = \begin{pmatrix}1 & 0\\0 & 1\end{pmatrix}`, 'Check it. It takes ten seconds.']] },
  trick: 'The determinant of a triangular matrix is the product of its diagonal.',
  trap: m`$\det(2A)$ for a 3 by 3 matrix is $8 \det A$, not $2 \det A$. All three directions are stretched.`,
  see: 7,
  gens: [
    quick('det-two', 850, 12, r => {
      const [a, b, c, d] = [r.nz(-5, 7), r.nz(-5, 7), r.nz(-5, 7), r.nz(-5, 7)], v = a * d - b * c;
      return { q: m`$\det${mat([[a, b], [c, d]])}$`, a: v, p: { a, b, c, d }, wrong: [[a * d + b * c, 'sign'], [-v, 'sign'], [a * c - b * d, 'row-col'], [a * b - c * d, 'row-col'], [a * d, 'slip']],
        why: [m`$${par(a)} \cdot ${par(d)} - ${par(b)} \cdot ${par(c)} = ${num(a * d)} ${sg(-b * c)} = ${v}$`] };
    }),
    quick('det-scale', 1100, 12, r => {
      const n = r.int(2, 4), k = r.pick([2, 3, -1, 10, -2]), D = r.not(2, 7, Math.abs(k));
      return { q: m`$A$ is $${n} \times ${n}$ with $\det A = ${D}$. What is $\det(${k === -1 ? '-' : k}A)$?`, a: k ** n * D, p: { n, k, D }, wrong: [[k * D, 'det-scale'], [n * k * D, 'power-times'], [k ** n * D ** n, 'det-scale'], [k ** (n - 1) * D * (k === -1 ? 2 : 1), 'off-by-one'], [D * 2, 'det-scale']],
        why: [m`Each of the ${n} rows is scaled, and each brings out a factor $${k}$.`, m`$${par(k)}^{${n}} \times ${D} = ${num(k ** n * D)}$`] };
    }),
    long('det-inverse', 1150, 45, r => {
      let a, b, c, d; do { a = r.nz(-4, 6); b = r.nz(-4, 6); c = r.nz(-4, 6); d = r.nz(-4, 6); } while (Math.abs(a * d - b * c) !== 1 || a === d);
      const s = a * d - b * c, inv = [[d / s, -b / s], [-c / s, a / s]], F = M => `$${mat(M)}$`;
      return { q: m`Find the inverse of $${mat([[a, b], [c, d]])}$.`, a: F(inv), p: { A: [[a, b], [c, d]], inv }, wrong: [[F([[a / s, -b / s], [-c / s, d / s]]), 'recall'], [F([[d / s, b / s], [c / s, a / s]]), 'sign'], [F(inv.map(q => q.map(x => -x))), 'sign'], [F([[d / s, -c / s], [-b / s, a / s]]), 'transpose']],
        why: [m`$\det = ${s}$`, m`Swap the diagonal and turn the signs of the other two: $${mat([[d, -b], [-c, a]])}$`, s < 0 ? 'Divide by −1: every sign turns.' : 'Dividing by 1 changes nothing.'] };
    }),
    quick('det-product', 1050, 12, r => {
      const a = r.int(2, 9), b = r.not(2, 9, a), k = r.int(0, 2), F = (x, y) => `$${frac(x, y)}$`;
      return { q: m`$\det A = ${a}$ and $\det B = ${b}$. What is $\det(${['AB', 'A^{-1}B', 'A^2 B'][k]})$?`, a: [F(a * b, 1), F(b, a), F(a * a * b, 1)][k], val: [a * b, b / a, a * a * b][k], p: { a, b, k }, wrong: [[F(a + b, 1), 'concept'], [[F(a, b), F(a, b), F(2 * a * b, 1)][k], k === 2 ? 'square' : 'no-flip'], [[F(a * b + b, 1), F(a * b, 1), F(a * b, 1)][k], 'concept'], [F(Math.abs(a - b), 1), 'concept']],
        why: ['Areas stretch one after the other, so determinants multiply.', ['', m`$\det A^{-1} = \frac{1}{\det A}$, because it undoes the stretch.`, m`$\det A^2 = (\det A)^2$`][k] || m`$${a} \times ${b} = ${a * b}$`] };
    }),
  ],
},
{
  id: 'rank', tier: 2, title: 'Rank: how much a matrix really knows',
  idea: m`The rank counts the directions that survive. A 1000 by 1000 matrix whose columns are all multiples of one column has rank 1: a million numbers, but only 2000 worth of information.

What does not survive is the null space, the inputs that are sent to zero. Together they use up every input: rank plus null space is the number of columns. LoRA builds on this. It trains a change of low rank, $BA$, with few numbers in place of many.`,
  rule: m`\operatorname{rank}(A) + \dim \operatorname{null}(A) = n \;\;\text{(columns)} \qquad \operatorname{rank}(AB) \le \min(\operatorname{rank} A, \operatorname{rank} B)`,
  ex: { q: m`What is the rank of $\begin{pmatrix}1 & 2 & 3\\2 & 4 & 6\\1 & 0 & 1\end{pmatrix}$?`, lines: [
    [m`R_2 = 2 R_1`, 'The second row adds nothing new.'],
    [m`R_3 \ne k R_1`, 'The third row is no multiple of the first.'],
    [m`\operatorname{rank} = 2`, 'So one direction of the input is lost.']] },
  trick: 'The rank of the rows and of the columns is the same number. Count whichever is easier.',
  trap: 'Two rows that look different can still say the same thing. Look for sums, not only for multiples.',
  see: 30,
  gens: [
    quick('rank-null', 1050, 12, r => {
      const M = r.int(3, 9), n = r.not(4, 12, M), k = r.int(1, Math.min(M, n) - 1);
      return { q: m`$A$ is $${M} \times ${n}$ with rank ${k}. What is the dimension of its null space?`, a: n - k, p: { M, n, k }, wrong: [[M - k, 'row-col'], [k, 'complement'], [n, 'concept'], [Math.abs(M - n), 'concept'], [n - k + 1, 'slip']],
        why: [`Inputs live in ${n} dimensions, one for each column.`, m`$${n} - ${k} = ${n - k}$ of them are lost.`] };
    }),
    long('rank-find', 1200, 60, r => {
      const u = [r.nz(1, 3), r.nz(-2, 3), r.nz(-2, 3)], v = [r.nz(-2, 3), r.nz(-2, 3), r.nz(1, 3)], k = r.pick([1, 2, 2, 3]), c = r.pick([2, -1, 3]), e = r.pick([-1, 2]);
      let R = k === 1 ? [u, u.map(x => c * x), u.map(x => e * x * (c === e ? 2 : 1))] : [u, v, u.map((x, i) => x + (c > 2 ? 1 : c) * v[i])];
      if (k === 3) R[2] = R[2].map((x, i) => i === 1 ? x + 1 : x);
      R = r.shuffle(R);
      const D = R[0][0] * (R[1][1] * R[2][2] - R[1][2] * R[2][1]) - R[0][1] * (R[1][0] * R[2][2] - R[1][2] * R[2][0]) + R[0][2] * (R[1][0] * R[2][1] - R[1][1] * R[2][0]);
      const two = R.some((a, i) => R.some((b, j) => j > i && (a[0] * b[1] !== a[1] * b[0] || a[0] * b[2] !== a[2] * b[0] || a[1] * b[2] !== a[2] * b[1]))), a = D ? 3 : two ? 2 : 1;
      return { q: m`What is the rank of $${mat(R)}$?`, a, p: { R }, wrong: [1, 2, 3, 0].filter(x => x !== a).map(x => [x, x ? 'concept' : 'slip']),
        why: a === 1 ? ['Every row is a multiple of the first.', 'One direction is left, so the rank is 1.'] : a === 2 ? ['One row can be built from the other two, by adding them or taking multiples.', 'The two that remain are not multiples of each other. The rank is 2.'] : [m`No row can be built from the others. The determinant is $${D}$, not zero.`, 'The rank is 3.'] };
    }),
    quick('rank-lora', 1100, 20, r => {
      const n = r.pick([512, 1024, 2048, 4096]), k = r.pick([4, 8, 16]), a = n / (2 * k);
      return { q: m`A weight matrix is $${num(n)} \times ${num(n)}$. LoRA trains $BA$ with rank ${k}. How many times fewer numbers are trained?`, a, f: v => `${num(v)} times`, p: { n, k }, wrong: [[n / k, 'half'], [a / 2, 'half'], [n * n / k, 'square'], [k * k, 'concept']],
        why: [m`$B$ is $${num(n)} \times ${k}$ and $A$ is $${k} \times ${num(n)}$: together $2 \times ${k} \times ${num(n)}$ numbers.`, m`$\frac{${num(n)}^2}{2 \times ${k} \times ${num(n)}} = \frac{${num(n)}}{${2 * k}} = ${a}$`] };
    }),
    quick('rank-same', 1000, 15, r => {
      const a = r.int(1, 5), k = r.not(-4, 5, 0, 1), b = r.nz(-5, 6);
      return { q: m`For which $k$ does $${mat([[a, b], [a * k, 0]]).replace(/0(?=\\end)/, 'k')}$ have rank 1?`, a: b * k, p: { a, b, c: a * k }, wrong: [[-b * k, 'sign'], [0, 'concept'], [b + a * k - a, 'concept'], [b * k + 1, 'slip'], [k, 'unknown']],
        why: [m`The second row has to be a multiple of the first: $${num(a * k)} = ${num(k)} \times ${a}$`, m`So $k = ${num(k)} \times ${par(b)} = ${num(b * k)}$, and the determinant is zero.`] };
    }),
  ],
},
{
  id: 'eigen', tier: 2, title: 'Eigenvalues',
  idea: m`Most arrows change direction when a matrix acts on them. An eigenvector does not. It is only stretched, and the eigenvalue says by how much.

That makes powers easy: apply the matrix 50 times, and an eigenvector is stretched 50 times by the same factor. A factor above 1 explodes and a factor below 1 dies out. For a 2 by 2 matrix you need only two numbers: the eigenvalues add up to the trace and multiply to the determinant.`,
  rule: m`Av = \lambda v \qquad \lambda_1 + \lambda_2 = \operatorname{tr} A \qquad \lambda_1 \lambda_2 = \det A`,
  ex: { q: m`Find the eigenvalues of $\begin{pmatrix}4 & 1\\2 & 3\end{pmatrix}$.`, lines: [
    [m`\lambda_1 + \lambda_2 = 7`, 'The trace: 4 + 3.'],
    [m`\lambda_1 \lambda_2 = 10`, 'The determinant: 12 − 2.'],
    [m`\lambda = 5 \;\text{ and }\; 2`, 'Two numbers with sum 7 and product 10. No polynomial needed.']] },
  trick: m`If every row adds up to the same number, that number is an eigenvalue, with the eigenvector $(1, 1, \dots, 1)$.`,
  trap: m`The eigenvalues of $A + B$ are not the sums of the eigenvalues. The ones of $A + kI$ are: each moves up by $k$.`,
  see: 8,
  gens: [
    long('eig-two', 1150, 45, r => {
      const p = r.int(-3, 7), q = r.not(-3, 7, p, -p), hi = Math.max(p, q), lo = Math.min(p, q), t = p + q, D = p * q;
      const a = r.int(lo + 1, Math.max(lo + 1, hi - 1)), d = t - a, bc = a * d - D, b = r.shuffle([1, 2, 3, -1]).find(x => bc % x === 0), c = bc / b;
      return { q: m`What is the larger eigenvalue of $${mat([[a, b], [c, d]])}$?`, a: hi, p: { a, b, c, d }, wrong: [[lo, 'unknown'], [Math.max(a, d), 'concept'], [t, 'concept'], [-lo, 'sign'], [hi + 1, 'slip']],
        why: [m`Trace: $${num(a)} ${sg(d)} = ${t}$`, m`Determinant: $${num(a * d)} ${sg(-b * c)} = ${D}$`, m`Two numbers with that sum and product: $${hi}$ and $${lo}$`] };
    }),
    quick('eig-triangle', 950, 10, r => {
      const [a, b, c] = r.shuffle([-4, -2, 1, 2, 3, 5, 6, 7]), x = [r.nz(-9, 9), r.nz(-9, 9), r.nz(-9, 9)], hi = Math.max(a, b, c);
      return { q: m`What is the largest eigenvalue of $${mat([[a, x[0], x[1]], [0, b, x[2]], [0, 0, c]])}$?`, a: hi, p: { a, b, c }, wrong: [[a * b * c, 'concept'], [a + b + c, 'concept'], [Math.max(...x), 'concept'], [[a, b, c].sort((u, v) => v - u)[1], 'slip'], [hi + 1, 'slip']],
        why: ['The matrix is triangular, so the eigenvalues are on the diagonal.', m`$${num(a)}$, $${num(b)}$ and $${num(c)}$. The largest is $${hi}$.`] };
    }),
    quick('eig-power', 1050, 12, r => {
      const l = r.pick([2, 3, -2, -1, 10, .5]), n = l === 10 ? r.int(3, 5) : r.int(3, l === .5 ? 4 : 5), v = l ** n;
      return { q: m`$Av = ${l}v$. By what factor does $A^{${n}}$ stretch $v$?`, a: tidy(v), p: { l, n }, wrong: [[tidy(l * n), 'power-times'], [tidy(-v), 'sign'], [tidy(l ** (n - 1)), 'off-by-one'], [l, 'concept'], [tidy(v * 2), 'slip']],
        why: [m`Each application multiplies by $${l}$.`, m`$${par(l)}^{${n}} = ${num(v)}$`] };
    }),
    quick('eig-vector', 1100, 20, r => {
      const s = r.nz(-3, 6), a = r.not(-4, 5, 0), c = r.not(-4, 5, 0), M = [[a, s - a], [c, s - c]], F = v => `$${vec(v)}$`, C = r.shuffle([[1, -1], [1, 0], [0, 1], [1, 2], [2, 1], [-1, 2]]).filter(v => { const w = [dot(M[0], v), dot(M[1], v)]; return w[0] * v[1] !== w[1] * v[0]; });
      return { q: m`Which is an eigenvector of $${mat(M)}$?`, a: F([1, 1]), p: { M, v: [1, 1] }, wrong: C.slice(0, 3).map(v => [F(v), 'concept']), others: C.slice(0, 3),
        why: [m`Multiply: $${mat(M)}${vec([1, 1])} = ${vec([s, s])}$`, m`Same direction, stretched by $${s}$. When all rows have the same sum, $(1, 1)$ always works.`] };
    }),
    quick('eig-shift', 1050, 12, r => {
      const a = r.int(-3, 6), b = r.not(-3, 6, a), k = r.not(-4, 6, 0, 1), t = r.f() < .5, x = t ? Math.max(a, b) + k : Math.max(a * k, b * k);
      return { q: m`$A$ has eigenvalues ${m`$${a}$`} and ${m`$${b}$`}. What is the largest eigenvalue of $${t ? `A ${sg(k)}I` : `${num(k) === '-1' ? '-' : num(k)}A`}$?`, a: x, p: { a, b, k, t }, wrong: [[Math.max(a, b), 'concept'], [t ? Math.max(a, b) * k : Math.max(a, b) + k, 'concept'], [t ? Math.min(a, b) + k : Math.min(a * k, b * k), 'max-min'], [x + 1, 'slip'], [a + b + k, 'concept']],
        why: [t ? 'Adding a multiple of the identity shifts every eigenvalue and leaves the eigenvectors alone.' : 'Scaling the matrix scales every eigenvalue.', m`They become $${t ? a + k : num(a * k)}$ and $${t ? b + k : num(b * k)}$.`] };
    }),
  ],
},
{
  id: 'projection', tier: 3, title: 'Projections and singular values',
  idea: m`A projection is the shadow of one vector on another. Take the dot product, and divide by the squared length of the vector you project on. What is left over stands at a right angle to it. Least squares is exactly this.

The singular value decomposition splits any matrix into directions, ordered by how much they matter. Keep the largest few and you have the best small copy of the matrix. Their squares tell you how much you kept.`,
  rule: m`\operatorname{proj}_a b = \frac{a \cdot b}{a \cdot a}\, a \qquad A = \sum_i \sigma_i u_i v_i^T \qquad \|A\|_F^2 = \sum_i \sigma_i^2`,
  ex: { q: m`Singular values 6, 3 and 2. How much of the energy does the first keep?`, lines: [
    [m`36 + 9 + 4 = 49`, 'Energy is the sum of the squares.'],
    [m`\frac{36}{49}`, 'The first one alone.'],
    [m`\approx 73\%`, 'By the values themselves, 6 out of 11, it looks like only 55%.']] },
  trick: 'Projecting twice changes nothing. A shadow of a shadow is the same shadow.',
  trap: 'Singular values are never negative. Eigenvalues can be. They agree only for symmetric matrices without negative eigenvalues.',
  see: 30,
  gens: [
    long('proj-vector', 1100, 45, r => {
      const a = r.pick([[1, 1], [1, 2], [2, 1], [1, -1], [1, 3], [3, 1], [2, -1]]), n = dot(a, a), k = r.nz(-3, 4), o = [-a[1], a[0]], j = r.nz(-2, 2), b = [k * a[0] + j * o[0], k * a[1] + j * o[1]], F = v => `$${row(v)}$`;
      return { q: m`Project $b = ${row(b)}$ onto $a = ${row(a)}$.`, a: F([k * a[0], k * a[1]]), val: k * a[0] * 1000 + k * a[1], p: { a, b }, wrong: [[F([k * n * a[0], k * n * a[1]]), 'proj-norm'], [F([j * o[0], j * o[1]]), 'complement'], [F([-k * a[0], -k * a[1]]), 'sign'], [F(b.map((x, i) => x * a[i])), 'elementwise'], [F([(k + 1) * a[0], (k + 1) * a[1]]), 'slip']],
        why: [m`$a \cdot b = ${dot(a, b)}$ and $a \cdot a = ${n}$`, m`$\frac{${dot(a, b)}}{${n}} = ${k}$`, m`$${k} \cdot ${row(a)} = ${row([k * a[0], k * a[1]])}$`] };
    }),
    long('svd-energy', 1250, 40, r => {
      const s = r.pick([[3, 1], [2, 1], [7, 1], [8, 6], [4, 3], [8, 4, 4, 2], [6, 2], [9, 3], [4, 2, 2, 1], [5, 5, 5, 5]]), k = s.length > 2 ? r.int(1, 2) : 1, sq = s.map(x => x * x), v = 100 * sum(sq.slice(0, k)) / sum(sq), w = 100 * sum(s.slice(0, k)) / sum(s);
      return { q: m`A matrix has singular values ${s.join(', ')}. What share of its energy $\|A\|_F^2$ does the best rank-${k} copy keep?`, a: +v.toFixed(0), f: pct, near: true, val: v, p: { s, k }, wrong: [[Math.round(w), 'square'], [Math.round(100 - v), 'complement'], [Math.round(100 * k / s.length), 'concept'], [Math.round(v) - 8, 'slip'], [Math.min(99, Math.round(v) + 6), 'slip']],
        why: [m`All the squares: $${sq.join(' + ')} = ${sum(sq)}$`, m`The first${k > 1 ? ' ' + k : ''}: $${sum(sq.slice(0, k))}$`, m`$\frac{${sum(sq.slice(0, k))}}{${sum(sq)}} ${Number.isInteger(v) ? '=' : '\\approx'} ${Math.round(v)}\%$`] };
    }),
    quick('svd-facts', 1100, 15, pool([
      [m`The largest singular value of $A$ is 5. What does that say?`, 'No unit vector is stretched to more than 5', [['Every entry of A is at most 5', 'concept'], ['The determinant is 5', 'concept'], ['A has rank 5', 'concept']], ['The largest singular value is the largest possible stretch: the operator norm.']],
      [m`$A$ has singular values 100 and 0.1. What is its condition number?`, m`$1000$`, [[m`$100.1$`, 'concept'], [m`$10$`, 'no-flip'], [m`$0.001$`, 'no-flip']], [m`Largest over smallest: $100 \div 0.1 = 1000$. You can lose about three digits when you solve with it.`]],
      [m`How are the singular values of $A$ found from $A^T A$?`, 'They are the square roots of its eigenvalues', [['They are its eigenvalues', 'no-root'], ['They are its diagonal entries', 'concept'], ['They are the squares of its eigenvalues', 'square']], [m`$A^T A = V \Sigma^2 V^T$, so its eigenvalues are $\sigma_i^2$.`]],
      [m`How many singular values of $A$ are not zero?`, 'As many as its rank', [['As many as it has rows', 'row-col'], ['As many as it has columns', 'row-col'], ['Always exactly one', 'concept']], ['Each one that is not zero is a direction that survives.']],
      [m`PCA keeps the directions of largest variance. What are they?`, 'Eigenvectors of the covariance matrix', [['Rows of the data matrix', 'concept'], ['The axes with the largest mean', 'concept'], ['Eigenvectors of the data matrix', 'concept']], ['They are also the right singular vectors of the centred data.']],
    ])),
    quick('proj-least', 1150, 20, r => {
      const s = r.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]]), i = r.int(0, 1), p = s[i], e = s[1 - i];
      return { q: m`$b$ has length ${s[2]}. Its projection onto a plane has length ${p}. How far is $b$ from the plane?`, a: e, p: { h: s[2], p }, wrong: [[s[2] - p, 'norm'], [s[2] + p, 'norm'], [e * e, 'no-root'], [e + 1, 'slip']],
        why: ['The projection and what is left over form a right angle.', m`$\sqrt{${s[2]}^2 - ${p}^2} = ${e}$`] };
    }),
  ],
},
];
