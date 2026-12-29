import { m, num, sg, par, co, frac, vec, row, mat, poly, sum, quick, long, pool, tidy } from './kit.js';
const X = (v, p) => p === 0 ? '' : p === 1 ? v : `${v}^{${p}}`;

export default [
{
  id: 'partial', tier: 2, title: 'Partial derivatives and the gradient',
  idea: m`With several inputs, ask one question at a time: if only $x$ moves, how does the output move? That is the partial derivative. While you work it out, every other letter is just a number.

Put all of them in a list and you have the gradient. Training a network means working out this list for every weight.`,
  rule: m`\nabla f = \Big(\frac{\partial f}{\partial x_1}, \dots, \frac{\partial f}{\partial x_n}\Big)`,
  ex: { q: m`Find the gradient of $f = x^2 y + 3y$ at $(2, 1)$.`, lines: [
    [m`\frac{\partial f}{\partial x} = 2xy`, 'y is a constant here, so 3y drops out.'],
    [m`\frac{\partial f}{\partial y} = x^2 + 3`, 'Now x is the constant.'],
    [m`\nabla f(2, 1) = (4, 7)`, '']] },
  trick: 'Cover the other letters with a finger and differentiate what you see.',
  trap: m`A term without your letter vanishes. A term that is multiplied by your letter does not.`,
  see: 26,
  gens: [
    quick('par-point', 1000, 25, r => {
      const a = r.nz(-3, 4), b = r.nz(-4, 5), p = r.int(2, 3), x = r.not(-2, 3, 0), y = r.not(-3, 4, 0, x), wx = r.f() < .5, dx = a * p * x ** (p - 1) * y, dy = a * x ** p + 2 * b * y;
      return { q: m`$f(x, y) = ${co(a)}x^{${p}}y ${b < 0 ? '-' : '+'} ${co(Math.abs(b))}y^2$. What is $\frac{\partial f}{\partial ${wx ? 'x' : 'y'}}$ at $(${x}, ${y})$?`, a: wx ? dx : dy, p: { a, b, p, x, y, wx }, wrong: [[wx ? dy : dx, 'wrong-var'], [wx ? dx + 2 * b * y : a * x ** p, 'wrong-var'], [a * x ** p * y + b * y * y, 'value-slope'], [wx ? a * x ** (p - 1) * y : a * x ** p + b * y, 'power-rule']],
        why: wx ? [m`Treat $y$ as a number: $\frac{\partial f}{\partial x} = ${co(a * p)}${X('x', p - 1)}y$`, m`At $(${x}, ${y})$: $${num(dx)}$`] : [m`Treat $x$ as a number: $\frac{\partial f}{\partial y} = ${co(a)}x^{${p}} ${b < 0 ? '-' : '+'} ${2 * Math.abs(b)}y$`, m`At $(${x}, ${y})$: $${num(a * x ** p)} ${sg(2 * b * y)} = ${num(dy)}$`] };
    }),
    quick('par-gradient', 1050, 25, r => {
      const a = r.int(1, 4), b = r.int(1, 4), c = r.nz(-3, 3), x = r.nz(-3, 3), y = r.not(-3, 3, 0, x), g = [2 * a * x + c * y, 2 * b * y + c * x], F = v => `$${row(v)}$`;
      return { q: m`Find the gradient of $${co(a)}x^2 ${c < 0 ? '-' : '+'} ${co(Math.abs(c))}xy + ${co(b)}y^2$ at $(${x}, ${y})$.`, a: F(g), p: { a, b, c, x, y, g }, wrong: [[F([g[1], g[0]]), 'wrong-var'], [F([2 * a * x, 2 * b * y]), 'wrong-var'], [F([a * x + c * y, b * y + c * x]), 'half'], [F([2 * a * x + c, 2 * b * y + c]), 'wrong-var']],
        why: [m`$\frac{\partial}{\partial x}$: $${2 * a}x ${c < 0 ? '-' : '+'} ${co(Math.abs(c))}y = ${g[0]}$`, m`$\frac{\partial}{\partial y}$: $${2 * b}y ${c < 0 ? '-' : '+'} ${co(Math.abs(c))}x = ${g[1]}$`] };
    }),
  ],
},
{
  id: 'directions', tier: 3, title: 'Which way is up',
  idea: m`Stand on a hillside. The gradient is an arrow on the map that points in the steepest direction up, and its length says how steep. Along any other direction the slope is smaller: it is the gradient's shadow on that direction. At a right angle to the gradient you walk level.

For small steps, this gives the change of the output at once: the dot product of the gradient and the step.`,
  rule: m`f(x + \delta) \approx f(x) + \nabla f \cdot \delta \qquad D_u f = \nabla f \cdot u \;\; (\|u\| = 1)`,
  ex: { q: m`$\nabla f = (3, 4)$. How steep is $f$ in the direction $(1, 0)$, and at most?`, lines: [
    [m`(3, 4) \cdot (1, 0) = 3`, 'The shadow on that direction.'],
    [m`\|(3, 4)\| = 5`, 'The steepest way is along the gradient itself.'],
    [m`-5`, 'And straight down, along minus the gradient. That is why gradient descent works.']] },
  trick: 'Contour lines on a map are always at a right angle to the gradient.',
  trap: 'A direction has to have length one. For the direction (3, 4), divide by 5 first.',
  see: 26,
  gens: [
    quick('dir-steepest', 1050, 10, r => {
      const [a, b, l] = r.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [4, 3, 5], [12, 5, 13]]), s = [r.f() < .5 ? a : -a, r.f() < .5 ? b : -b];
      return { q: m`$\nabla f = ${row(s)}$ at a point. What is the largest slope in any direction there?`, a: l, p: { s }, wrong: [[a + b, 'norm'], [Math.max(a, b), 'concept'], [l * l, 'no-root'], [Math.abs(s[0] + s[1]), 'norm'], [l + 1, 'slip']],
        why: ['The largest slope is the length of the gradient.', m`$\sqrt{${a * a} + ${b * b}} = ${l}$`] };
    }),
    long('dir-slope', 1200, 45, r => {
      const [a, b, l] = r.pick([[3, 4, 5], [4, 3, 5], [-3, 4, 5], [4, -3, 5], [6, 8, 10], [5, 12, 13]]), k = r.nz(-3, 4), j = r.nz(-3, 3), g = [k * a / (l === 10 ? 2 : 1) + j * b / (l === 10 ? 2 : 1), k * b / (l === 10 ? 2 : 1) - j * a / (l === 10 ? 2 : 1)], d = g[0] * a + g[1] * b, v = d / l;
      return { q: m`$\nabla f = ${row(g)}$. What is the slope of $f$ in the direction of $${row([a, b])}$?`, a: v, p: { g, d: [a, b] }, wrong: [[d, 'proj-norm'], [-v, 'sign'], [tidy(v / l), 'proj-norm'], [g[0] + g[1], 'concept'], [v + l, 'slip']],
        why: [m`Make the direction one long: $\frac{1}{${l}}${row([a, b])}$`, m`$\nabla f \cdot u = \frac{${num(g[0] * a)} ${sg(g[1] * b)}}{${l}} = ${num(v)}$`] };
    }),
    quick('dir-small', 1100, 20, r => {
      const g = [r.nz(-6, 8), r.nz(-6, 8)], d = [r.pick([.1, .2, -.1, .3]), r.pick([.1, -.2, -.1, .2])], f = r.int(3, 20), v = tidy(f + g[0] * d[0] + g[1] * d[1]);
      return { q: m`$f = ${f}$ and $\nabla f = ${row(g)}$ at a point. You step by $${row(d)}$. What is $f$ now, about?`, a: v, p: { g, d, f }, wrong: [[tidy(2 * f - v), 'sign'], [tidy(v - f), 'unknown'], [tidy(f + (g[0] + g[1]) * d[0]), 'elementwise'], [tidy(f + 10 * (v - f)), 'place'], [tidy(v + .3), 'slip']],
        why: [m`Change: $${prodTex(g, d)} = ${num(tidy(v - f))}$`, m`$${f} ${sg(tidy(v - f))} = ${num(v)}$`] };
    }),
  ],
},
{
  id: 'jacobian', tier: 3, title: 'Jacobians and paths',
  idea: m`When a function has several outputs, stack their gradients as rows. That table is the Jacobian: one row for each output, one column for each input. It is the best linear stand-in for the function near a point.

The chain rule becomes a matrix product. If one input reaches the output along several paths, multiply along each path and add the paths up. Backpropagation is this sum, done from the end to the start.`,
  rule: m`J_{ij} = \frac{\partial f_i}{\partial x_j} \qquad \frac{dz}{dt} = \frac{\partial z}{\partial x}\frac{dx}{dt} + \frac{\partial z}{\partial y}\frac{dy}{dt}`,
  ex: { q: m`$z = xy$ with $x = 2t$ and $y = t^2$. What is $\frac{dz}{dt}$ at $t = 1$?`, lines: [
    [m`\frac{\partial z}{\partial x}\frac{dx}{dt} = y \cdot 2 = 2`, 'The path through x.'],
    [m`\frac{\partial z}{\partial y}\frac{dy}{dt} = x \cdot 2t = 4`, 'The path through y.'],
    [m`2 + 4 = 6`, 'Check: z = 2t³, and its slope at 1 is 6.']] },
  trick: 'A gradient always has the shape of the thing you differentiate by. It settles most arguments about transposes.',
  trap: 'A skip connection is a second path. Forget it and half of the gradient is missing.',
  see: 26,
  gens: [
    quick('jac-shape', 950, 10, r => {
      const [n, M] = r.shuffle([2, 3, 4, 5, 6, 10, 64, 128]).slice(0, 2), S = (a, b) => m`$${a} \times ${b}$`;
      return { q: m`$f$ takes ${n} numbers and returns ${M}. What is the shape of its Jacobian?`, a: S(M, n), val: M * 1000 + n, p: { n, M }, wrong: [[S(n, M), 'transpose'], [S(n, n), 'shape'], [S(M, M), 'shape']],
        why: [`One row for each of the ${M} outputs, one column for each of the ${n} inputs.`, 'Then J times a small step of the input gives a small step of the output.'] };
    }),
    long('jac-paths', 1200, 60, r => {
      const a = r.nz(-3, 4), b = r.nz(-3, 4), c = r.nz(-3, 4), t = r.not(-2, 3, 0), x = a * t + b, y = c * t * t, p1 = y * a, p2 = x * 2 * c * t, v = p1 + p2;
      return { q: m`$z = xy$ with $x = ${poly([[a, 1], [b, 0]], 't')}$ and $y = ${poly([[c, 2]], 't')}$. What is $\frac{dz}{dt}$ at $t = ${t}$?`, a: v, p: { a, b, c, t }, wrong: [[p1, 'one-path'], [p2, 'one-path'], [a * 2 * c * t, 'product'], [x * y, 'value-slope'], [p1 - p2, 'sign']],
        why: [m`At $t = ${t}$: $x = ${x}$ and $y = ${y}$`, m`Through $x$: $y \cdot ${par(a)} = ${p1}$`, m`Through $y$: $x \cdot ${par(2 * c * t)} = ${p2}$`, m`Together: $${p1} ${sg(p2)} = ${v}$`] };
    }),
    quick('jac-facts', 1150, 15, pool([
      [m`$y = x + f(x)$, a residual block. What is its derivative?`, m`$1 + f'(x)$`, [[m`$f'(x)$`, 'one-path'], [m`$x f'(x)$`, 'product'], [m`$1 \cdot f'(x)$`, 'product']], ['Two paths: straight through with slope 1, and through f. The 1 keeps gradients alive in deep networks.']],
      [m`What is the Jacobian of $f(x) = Ax$?`, m`$A$`, [[m`$A^T$`, 'transpose'], [m`$Ax$`, 'value-slope'], [m`$x$`, 'value-slope']], ['A linear map is its own best linear stand-in.']],
      [m`$W$ is $64 \times 128$ and $L$ is the loss, one number. What shape is $\frac{\partial L}{\partial W}$?`, m`$64 \times 128$`, [[m`$128 \times 64$`, 'transpose'], [m`$1 \times 128$`, 'shape'], [m`$64 \times 64$`, 'shape']], ['One slope for each weight, so the same shape as the weights.']],
      [m`In polar coordinates, the small area $dx\,dy$ becomes`, m`$r\,dr\,d\theta$`, [[m`$dr\,d\theta$`, 'recall'], [m`$r^2\,dr\,d\theta$`, 'square'], [m`$\frac{1}{r}\,dr\,d\theta$`, 'no-flip']], [m`The Jacobian determinant is $r$. The same small angle covers more ground further out.`]],
      ['A loss is one number and there are a million weights. Why go backwards?', 'One backward pass gives all the slopes', [['It uses less memory than forward', 'concept'], ['It is more precise', 'concept'], ['Forward mode is not possible', 'concept']], ['Forward mode needs one pass for each input. Backward mode needs one for each output, and here there is only one output.']],
    ])),
    quick('jac-stretch', 1250, 20, r => {
      const a = r.int(2, 5), d = r.int(2, 5), b = r.int(1, 3), c = r.nz(-2, 2), v = a * d - b * c;
      return { q: m`$u = ${a}x + ${co(b)}y$ and $v = ${co(c)}x + ${d}y$. By what factor do areas grow from $(x, y)$ to $(u, v)$?`, a: v, p: { a, b, c, d }, wrong: [[a * d, 'one-path'], [a * d + b * c, 'sign'], [a + b + c + d, 'concept'], [v + 2, 'slip'], [v * v, 'square']],
        why: [m`The Jacobian is $${mat([[a, b], [c, d]])}$.`, m`Its determinant is $${a * d} ${sg(-b * c)} = ${v}$.`] };
    }),
  ],
},
{
  id: 'matrix-calculus', tier: 3, title: 'Gradients of vectors and matrices',
  idea: m`Three gradients cover most of machine learning. $a^T x$ gives $a$, just like $ax$ gives $a$. $x^T x$ gives $2x$, just like $x^2$. And $x^T A x$ gives $2Ax$ when $A$ is symmetric.

With them, least squares takes one line. The gradient of $\|Ax - b\|^2$ is $2A^T(Ax - b)$: the error, sent back through the matrix. Set it to zero and you have the normal equations.`,
  rule: m`\nabla (a^T x) = a \qquad \nabla (x^T A x) = (A + A^T)x \qquad \nabla \|Ax - b\|^2 = 2A^T(Ax - b)`,
  ex: { q: m`Which $x$ makes $f = \frac{1}{2}x^T A x - b^T x$ smallest, for a symmetric $A$ with positive eigenvalues?`, lines: [
    [m`\nabla f = Ax - b`, 'The half cancels the 2.'],
    [m`Ax = b`, 'Flat at the bottom.'],
    [m`x = A^{-1} b`, 'Solving a linear system and finding the bottom of a bowl are the same problem.']] },
  trick: 'Pretend that everything is a single number, differentiate, and then fix the order and the transposes with the shapes.',
  trap: m`$\nabla(x^T A x) = 2Ax$ only holds for a symmetric $A$. In general it is $(A + A^T)x$.`,
  see: 26,
  gens: [
    quick('mc-forms', 1200, 15, pool([
      [m`$\nabla_x \, \|Ax - b\|^2$`, m`$2A^T(Ax - b)$`, [[m`$2(Ax - b)$`, 'inner'], [m`$2A(Ax - b)$`, 'transpose'], [m`$A^T(Ax - b)$`, 'half']], [m`Outside: $2(Ax - b)$. Inside: $A$, which arrives in front as $A^T$, so that the shape is that of $x$.`]],
      [m`$\nabla_x \, (x^T x)$`, m`$2x$`, [[m`$x$`, 'half'], [m`$2$`, 'shape'], [m`$2x^T x$`, 'power-rule']], [m`It is $x_1^2 + x_2^2 + \dots$, and each entry gives $2x_i$.`]],
      [m`$\nabla_x \, (a^T x)$`, m`$a$`, [[m`$x$`, 'wrong-var'], [m`$a^T x$`, 'value-slope'], [m`$1$`, 'shape']], [m`The slope with respect to $x_i$ is $a_i$.`]],
      [m`$\nabla_x \, (x^T A x)$ for any square $A$`, m`$(A + A^T)x$`, [[m`$2Ax$`, 'transpose'], [m`$Ax$`, 'one-path'], [m`$2A^T x$`, 'transpose']], [m`$x$ appears twice, so there are two paths: $Ax$ and $A^T x$. Only for a symmetric $A$ are they equal.`]],
      [m`$\nabla_w \, \frac{\lambda}{2}\|w\|^2$, the weight penalty`, m`$\lambda w$`, [[m`$2 \lambda w$`, 'half'], [m`$\lambda$`, 'shape'], [m`$\frac{\lambda}{2} w$`, 'half']], [m`The half is there to cancel the 2. In each step the weights shrink a little: weight decay.`]],
      [m`$L$ depends on $W$ through $y = Wx$, and $\frac{\partial L}{\partial y} = g$. What is $\frac{\partial L}{\partial W}$?`, m`$g x^T$`, [[m`$x g^T$`, 'transpose'], [m`$g^T x$`, 'shape'], [m`$W^T g$`, 'wrong-var']], [m`It has to have the shape of $W$: outputs by inputs. $W^T g$ is the gradient with respect to $x$.`]],
    ])),
    long('mc-quadratic', 1300, 75, r => {
      const A = [[r.int(1, 4), r.nz(-2, 2)], [0, r.int(1, 4)]]; A[1][0] = A[0][1];
      const x = [r.nz(-3, 3), r.nz(-3, 3)], b = [r.nz(-4, 4), r.nz(-4, 4)], Ax = [A[0][0] * x[0] + A[0][1] * x[1], A[1][0] * x[0] + A[1][1] * x[1]], g = [Ax[0] - b[0], Ax[1] - b[1]], F = v => `$${vec(v)}$`;
      return { q: m`$f(x) = \frac{1}{2}x^T A x - b^T x$ with $A = ${mat(A)}$ and $b = ${vec(b)}$. What is $\nabla f$ at $x = ${vec(x)}$?`, a: F(g), p: { A, b, x, g }, wrong: [[F(Ax), 'one-path'], [F([Ax[0] + b[0], Ax[1] + b[1]]), 'sign'], [F([2 * Ax[0] - b[0], 2 * Ax[1] - b[1]]), 'half'], [F([-g[0], -g[1]]), 'sign'], [F([Ax[0] / 2, Ax[1] / 2]), 'half']],
        why: [m`$\nabla f = Ax - b$. The half cancels the 2.`, m`$Ax = ${vec(Ax)}$`, m`$${vec(Ax)} - ${vec(b)} = ${vec(g)}$`] };
    }),
    long('mc-least', 1250, 75, r => {
      const x = r.pick([[1, 2], [1, 3], [2, 1], [1, 1], [1, 2, 2], [1, 1, 2]]), n = sum(x.map(v => v * v)), w = r.nz(-3, 4), e = x.length === 2 ? [x[1], -x[0]] : [x[1], -x[0], 0], k = r.pick([1, -1]), y = x.map((v, i) => w * v + k * e[i]), xy = sum(x.map((v, i) => v * y[i])), other = sum(y.map((v, i) => v / x[i])) / x.length;
      return { q: m`Fit $y = wx$ by least squares to ${x.map((v, i) => `$(${v}, ${y[i]})$`).join(', ')}. What is $w$?`, a: w, p: { x, y }, wrong: [[xy, 'proj-norm'], [tidy(+other.toFixed(2)), 'avg'], [-w, 'sign'], [w + 1, 'slip'], [w - 1, 'slip']],
        why: [m`$w = \frac{\sum x_i y_i}{\sum x_i^2}$, from setting the gradient to zero.`, m`$\sum x_i y_i = ${xy}$ and $\sum x_i^2 = ${n}$`, m`$w = ${w}$. The plain average of the ratios would be ${num(+other.toFixed(2))}.`] };
    }),
  ],
},
{
  id: 'hessian', tier: 3, title: 'Curvature: bowls and saddles',
  idea: m`The gradient tells you the slope, and the Hessian tells you how the slope changes. It is the table of all second derivatives, and it is symmetric.

At a flat point, its eigenvalues decide. All positive: a bowl, so a minimum. All negative: a hilltop. Mixed: a saddle, up one way and down the other. In very high dimensions most flat points are saddles, because it is rare for all the signs to agree.`,
  rule: m`H_{ij} = \frac{\partial^2 f}{\partial x_i \partial x_j} \qquad \text{2D: } \det H > 0 \text{ and } H_{11} > 0 \Rightarrow \text{minimum}, \;\; \det H < 0 \Rightarrow \text{saddle}`,
  ex: { q: m`What is at the origin of $f = x^2 + 4xy + y^2$?`, lines: [
    [m`H = \begin{pmatrix}2 & 4\\4 & 2\end{pmatrix}`, 'Second derivatives.'],
    [m`\det H = 4 - 16 = -12`, 'Negative, so the eigenvalues have different signs.'],
    [m`\lambda = 6 \;\text{ and }\; {-2}`, 'A saddle. Along x = −y it falls: try (1, −1), which gives −2.']] },
  trick: 'A strong cross term makes a saddle, even when both squares are positive.',
  trap: 'Looking only along the axes is not enough. The function can rise along x and along y, and still fall in between.',
  see: 27,
  gens: [
    long('hes-kind', 1200, 45, r => {
      const k = r.pick(['A minimum', 'A maximum', 'A saddle point']);
      let a, b, c; do { a = r.nz(-4, 4); c = r.nz(-4, 4); b = r.nz(-7, 7); } while (4 * a * c === b * b || (4 * a * c < b * b ? 'A saddle point' : a > 0 ? 'A minimum' : 'A maximum') !== k);
      const D = 4 * a * c - b * b;
      return { q: m`What does $${co(a)}x^2 ${b < 0 ? '-' : '+'} ${co(Math.abs(b))}xy ${c < 0 ? '-' : '+'} ${co(Math.abs(c))}y^2$ have at the origin?`, a: k, p: { a, b, c, k }, wrong: ['A minimum', 'A maximum', 'A saddle point', 'A flat valley'].filter(x => x !== k).map(x => [x, x === 'A flat valley' || x === 'A saddle point' || k === 'A saddle point' ? 'concept' : 'max-min']),
        why: [m`$H = ${mat([[2 * a, b], [b, 2 * c]])}$, with $\det H = ${num(4 * a * c)} - ${b * b} = ${D}$`, D < 0 ? 'Negative: the eigenvalues have different signs. It is a saddle.' : m`Positive, so both signs agree. $H_{11} = ${2 * a}$ is ${a > 0 ? 'positive: a bowl' : 'negative: a hilltop'}.`] };
    }),
    quick('hes-mixed', 1100, 20, r => {
      const p = r.int(2, 3), q = r.int(1, 3), x = r.not(-2, 3, 0), y = r.not(-2, 2, 0), a = r.int(1, 3), v = a * p * q * x ** (p - 1) * y ** (q - 1);
      return { q: m`$f = ${co(a)}x^{${p}}${X('y', q)}$. What is $\frac{\partial^2 f}{\partial x\,\partial y}$ at $(${x}, ${y})$?`, a: v, p: { a, p, q, x, y }, wrong: [[a * p * (p - 1) * x ** (p - 2) * y ** q, 'wrong-var'], [a * p * x ** (p - 1) * y ** q, 'one-path'], [a * q * x ** p * y ** (q - 1), 'one-path'], [-v, 'sign'], [a * p * q * x ** p * y ** q, 'power-rule']],
        why: [m`First for $x$: $${a * p}${X('x', p - 1)}${X('y', q)}$`, m`Then for $y$: $${a * p * q}${X('x', p - 1)}${X('y', q - 1)} = ${v}$. The other order gives the same.`] };
    }),
    long('hes-newton', 1250, 60, r => {
      const a = r.int(1, 4), s = r.nz(-5, 6), x = s + r.nz(-4, 4), c = r.int(-5, 9), b = -2 * a * s, g = 2 * a * x + b, h = 2 * a;
      return { q: m`One Newton step on $f(x) = ${poly([[a, 2], [b, 1], [c, 0]])}$, from $x = ${x}$. Where do you land?`, a: s, p: { a, b, x }, wrong: [[x - g, 'concept'], [x + (x - s), 'uphill'], [tidy(x - f(a, b, c, x) / (g || 1)), 'value-slope'], [s + 1, 'slip'], [s - 1, 'slip']].filter(w => Number.isInteger(w[0])),
        why: [m`$f'(${x}) = ${g}$ and $f'' = ${h}$`, m`$x - \frac{f'}{f''} = ${x} - \frac{${g}}{${h}} = ${s}$`, 'On a parabola, one step reaches the bottom.'] };
    }),
  ],
},
];
function prodTex(g, d) { return g.map((x, i) => m`${par(x)} \cdot ${par(d[i])}`).join(' + '); }
function f(a, b, c, x) { return a * x * x + b * x + c; }
