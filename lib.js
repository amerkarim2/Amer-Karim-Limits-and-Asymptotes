// Amer Karim Limits and Asymptotes - the limit of a rational function at a point (including the hole a
// cancelled factor leaves), the limit at infinity, and the vertical asymptotes (no DOM)
(function (root) {
  'use strict';

  function parsePoly(input) {
    if (typeof input !== 'string') throw new Error('اكتب كثيرة الحدود كنص');
    var s = input.replace(/\s+/g, '').replace(/\u2212/g, '-');
    if (s === '') throw new Error('اكتب كثيرة الحدود الأول');
    if (s.indexOf('/') !== -1) throw new Error('اكتب البسط والمقام في خانتين منفصلتين');
    if (/[^0-9x^+\-.]/.test(s)) throw new Error('فيه رمز مش مفهوم في كثيرة الحدود');
    var terms = s.match(/[+-]?[^+-]+/g);
    var powers = {};
    var top = 0;
    terms.forEach(function (term) {
      var sign = 1;
      var t = term;
      if (t.charAt(0) === '+') t = t.slice(1);
      else if (t.charAt(0) === '-') { sign = -1; t = t.slice(1); }
      var m = /^(\d*\.?\d*)(x?)(?:\^(\d+))?$/.exec(t);
      if (!m) throw new Error('الحد "' + term + '" مش مكتوب صح');
      var hasX = m[2] === 'x';
      if (!hasX && m[3] !== undefined) throw new Error('الأس لازم يكون على x');
      var coef = m[1] === '' ? 1 : Number(m[1]);
      if (!isFinite(coef)) throw new Error('معامل الحد "' + term + '" مش رقم');
      var power = hasX ? (m[3] === undefined ? 1 : Number(m[3])) : 0;
      powers[power] = (powers[power] || 0) + sign * coef;
      if (power > top) top = power;
    });
    var out = [];
    for (var i = 0; i <= top; i++) out.push(powers[i] || 0);
    return out;
  }

  function evaluate(coeffs, x) {
    var total = 0;
    for (var i = coeffs.length - 1; i >= 0; i--) total = total * x + coeffs[i];
    return total;
  }

  function degree(coeffs) {
    var d = 0;
    for (var i = 0; i < coeffs.length; i++) if (coeffs[i] !== 0) d = i;
    return d;
  }

  function leading(coeffs) {
    var d = degree(coeffs);
    return coeffs[d];
  }

  function checkDenominator(q) {
    if (degree(q) === 0 && leading(q) === 0) throw new Error('المقام صفر في كل نقطة، مفيش دالة أصلاً');
    return q;
  }

  // the limit at a point: a plain value, a hole left by a cancelled factor, or a pole
  function limitAt(p, q, a) {
    checkDenominator(q);
    var x = Number(a);
    if (!isFinite(x)) throw new Error('النقطة لازم تكون رقم');
    var num = evaluate(p, x);
    var den = evaluate(q, x);
    if (den !== 0) return { kind: 'value', value: num / den, numerator: num, denominator: den };
    if (num !== 0) return { kind: 'pole', value: null, numerator: num, denominator: den };
    // 0/0: look at the derivatives, which is the same as cancelling the shared factor once
    var dp = [], dq = [];
    for (var i = 1; i < p.length; i++) dp.push(p[i] * i);
    for (var j = 1; j < q.length; j++) dq.push(q[j] * j);
    if (dp.length === 0) dp = [0];
    if (dq.length === 0) dq = [0];
    var n2 = evaluate(dp, x);
    var d2 = evaluate(dq, x);
    if (d2 !== 0) return { kind: 'removable', value: n2 / d2, numerator: num, denominator: den };
    return { kind: 'undetermined', value: null, numerator: num, denominator: den };
  }

  function atInfinity(p, q) {
    checkDenominator(q);
    var dp = degree(p), dq = degree(q);
    var lp = leading(p), lq = leading(q);
    if (dp < dq) return { kind: 'horizontal', value: 0, degrees: [dp, dq] };
    if (dp === dq) return { kind: 'horizontal', value: lp / lq, degrees: [dp, dq] };
    if (dp === dq + 1) return { kind: 'oblique', value: null, slope: lp / lq, degrees: [dp, dq] };
    return { kind: 'none', value: null, degrees: [dp, dq] };
  }

  function verticalAsymptotes(p, q) {
    checkDenominator(q);
    var dq = degree(q);
    if (dq === 0) return [];
    if (dq > 2) throw new Error('جذور المقام مدعومة لحد الدرجة التانية');
    var roots = [];
    if (dq === 1) {
      roots.push(-q[0] / q[1]);
    } else {
      var disc = q[1] * q[1] - 4 * q[2] * q[0];
      if (disc < 0) return [];
      if (disc === 0) roots.push(-q[1] / (2 * q[2]));
      else {
        var sq = Math.sqrt(disc);
        roots.push((-q[1] + sq) / (2 * q[2]));
        roots.push((-q[1] - sq) / (2 * q[2]));
      }
    }
    var out = [];
    roots.forEach(function (x) {
      var lim = limitAt(p, q, x);
      if (lim.kind === 'pole') out.push({ x: x, kind: 'asymptote' });
      else if (lim.kind === 'removable') out.push({ x: x, kind: 'hole', value: lim.value });
      else out.push({ x: x, kind: lim.kind, value: lim.value });
    });
    out.sort(function (a, b) { return a.x - b.x; });
    return out;
  }

  var api = {
    parsePoly: parsePoly,
    evaluate: evaluate,
    degree: degree,
    limitAt: limitAt,
    atInfinity: atInfinity,
    verticalAsymptotes: verticalAsymptotes
  };

  if (typeof module === 'object' && module.exports) module.exports = api;
  root.LimitsAsymptotes = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);