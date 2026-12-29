/* How the lessons build on each other. For each lesson: a short name for the map, and the lessons that have to come first.
   Only direct ones: what those need in turn follows by itself. The map on the Learn page and the order of the daily
   lessons both come from here. */
export const map = {
  multiply: ['Multiplying', []],
  fractions: ['Fractions', ['multiply']],
  'powers-of-two': ['Powers of two', ['multiply']],
  percent: ['Percentages', ['fractions']],
  estimate: ['Estimating', ['powers-of-two']],

  equations: ['Equations', ['fractions']],
  exponents: ['Exponents', ['powers-of-two']],
  quadratics: ['Quadratics', ['equations', 'exponents']],
  logs: ['Logarithms', ['equations', 'exponents']],
  sums: ['Series', ['equations']],

  derivative: ['Derivative', ['equations', 'exponents']],
  'chain-rule': ['Chain rule', ['derivative', 'logs']],
  extremes: ['Extremes', ['derivative', 'quadratics']],
  integral: ['Integrals', ['chain-rule']],
  taylor: ['Taylor series', ['chain-rule', 'sums']],
  change: ['Diff. equations', ['integral']],

  vectors: ['Vectors', ['equations']],
  matrices: ['Matrices', ['vectors']],
  determinant: ['Determinants', ['matrices']],
  rank: ['Rank', ['matrices']],
  eigen: ['Eigenvalues', ['determinant', 'quadratics']],
  projection: ['Projections', ['eigen', 'rank']],

  partial: ['Partials', ['derivative', 'vectors']],
  directions: ['Gradient', ['partial']],
  jacobian: ['Jacobian', ['partial', 'chain-rule', 'matrices']],
  'matrix-calculus': ['Matrix calculus', ['jacobian']],
  hessian: ['Hessian', ['directions', 'eigen', 'extremes']],

  counting: ['Counting', ['fractions']],
  conditional: ['Conditional', ['counting']],
  bayes: ['Bayes', ['conditional', 'percent']],
  expectation: ['Expectation', ['conditional']],
  distributions: ['Distributions', ['expectation', 'exponents']],
  normal: ['Bell curve', ['expectation']],

  describe: ['Mean and spread', ['percent']],
  classify: ['Precision', ['conditional', 'describe']],
  'standard-error': ['Standard error', ['describe', 'expectation']],
  intervals: ['Tests', ['standard-error', 'normal']],
  likelihood: ['Likelihood', ['distributions', 'extremes', 'logs']],
  regression: ['Regression', ['standard-error']],

  softmax: ['Softmax', ['logs', 'counting']],
  shapes: ['Shapes', ['matrices', 'powers-of-two']],
  descent: ['Descent', ['extremes']],
  entropy: ['Entropy', ['softmax', 'expectation']],
  backprop: ['Backprop', ['chain-rule', 'descent']],
  quantize: ['Quantization', ['shapes', 'logs']],
};
