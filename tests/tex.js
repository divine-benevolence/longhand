/* Reads a formula as it is shown and works out its value. Small on purpose: it knows only what the answers use.
   value('\\frac{3x}{2}', { x: 4 }) -> 6. Returns null for anything it cannot read. */
export function value(src, env = {}) {
  let s = src.replace(/\{,\}/g, '').replace(/\\(big|Big|left|right|displaystyle|,|;|!|quad)(?![a-z])/g, ' ').replace(/\\ /g, ' '), i = 0;
  const ws = () => { while (s[i] === ' ') i++; };
  const eat = t => { ws(); if (s.startsWith(t, i)) { i += t.length; return true; } return false; };
  const need = t => { if (!eat(t)) throw 0; };
  const group = () => { ws(); if (eat('{')) { const v = expr(); need('}'); return v; } return atom(); };
  function expr() {
    let v = eat('-') ? -term() : (eat('+'), term());
    for (;;) { if (eat('+')) v += term(); else if (eat('-')) v -= term(); else return v; }
  }
  function term() {
    let v = power();
    for (;;) {
      if (eat('\\div')) { v /= power(); continue; }
      if (eat('\\cdot') || eat('\\times')) { v *= eat('-') ? -power() : power(); continue; }
      ws();
      if (i < s.length && /[\da-z(\\]/.test(s[i])) { v *= power(); continue; }
      return v;
    }
  }
  function power() { const b = atom(); if (eat('^')) return b ** group(); return b; }
  function fn(f) { ws(); if (s[i] === '(') return f(atom()); if (eat('\\frac')) { i -= 5; return f(atom()); } let v = power(); ws(); while (i < s.length && /[a-z]/.test(s[i])) { v *= power(); ws(); } return f(v); }
  function atom() {
    ws();
    const n = /^\d+(\.\d+)?/.exec(s.slice(i)); if (n) { i += n[0].length; return +n[0]; }
    if (eat('(')) { const v = expr(); need(')'); return v; }
    if (eat('\\frac')) { const a = group(), b = group(); return a / b; }
    if (eat('\\sqrt')) return Math.sqrt(group());
    if (eat('\\ln')) return fn(Math.log);
    if (eat('\\sin')) return fn(Math.sin);
    if (eat('\\cos')) return fn(Math.cos);
    if (s[i] === 'e') { i++; return Math.E; }
    if (/[a-zC]/.test(s[i] || '') && s[i] in env) return env[s[i++]];
    throw 0;
  }
  try { const v = expr(); ws(); eat('\\%'); ws(); return i === s.length ? v : null; } catch (e) { if (e === 0) return null; throw e; }
}
/* the part between dollar signs, when that is all there is */
export const inner = h => { const t = /^\$([^$]+)\$( [a-zA-Z²]+)*$/.exec(h) || /^about \$([^$]+)\$$/.exec(h); return t ? t[1].replace(/^x = /, '').replace(/\\ \\text\{m\}\^2$/, '').replace(/\\%$/, '') : /^-?[\d.,]+/.test(h) ? h.replace(/,/g, '').replace(/^(-?[\d.]+) .*$/, '$1') : null; };
