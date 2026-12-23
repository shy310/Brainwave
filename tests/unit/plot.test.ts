import { describe, expect, it } from 'vitest';
import { all, create } from 'mathjs';
import { compilePlot, samplePlot } from '../../shared/math/plot';

const math = create(all, { number: 'number' });
/** What mathjs says at x: the reference our small parser must agree with. Complex results count as "no value". */
const reference = (expr: string, x: number) => {
  const v = math.evaluate(expr, { x }) as unknown;
  return typeof v === 'number' ? v : NaN;
};

const SAME = [
  'x', 'x^2 - 2*x', '2x + 1', '-x^2', '(-x)^2', '2^-x', '2^x^2', '-2^2 + x', '3(x+1)', '(x+1)(x-1)', '2 x^2', 'x sin(x)', '2sin(x)cos(x)',
  'sin(2x)', 'sin(x)^2', 'sin(pi*x)', 'e^x', 'e^(-x^2)', '1/x', '1/2x', '1/2 x', '1/(2x)', 'x/2/3', 'x - 1 - 2', '1.5e-1*x', '.5x', '2.5x', '+x', '- -x', '2*-x',
  'sqrt(x)', 'cbrt(x)', 'abs(x - 1)', 'log(x)', 'log(x, 2)', 'log10(x)', 'log2(x)', 'exp(-x)', 'tan(x)', 'asin(x)', 'acos(x/2)', 'atan(x)', 'sinh(x)', 'cosh(x)', 'tanh(x)',
  'floor(x)', 'ceil(x)', 'round(x)', 'round(x*3.7, 1)', 'pow(x, 3)', 'min(x, 1, 2)', 'max(x, x^2)', 'x^(1/3)', 'x^3/3 - x', '100 / (1 + e^(-0.5x))', 'pi x^2', '2pi x', '5!x',
];

describe('compilePlot', () => {
  it.each(SAME)('agrees with mathjs: %s', (expr) => {
    const fn = compilePlot(expr);
    expect(fn, expr).not.toBeNull();
    for (const x of [-3.7, -2, -1, -0.5, 0, 0.5, 0.9, 1, 2, 3.3, 7]) {
      const ours = fn!.evaluate({ x }), theirs = reference(expr, x);
      if (Number.isNaN(theirs)) expect(ours, `${expr} at ${x}`).toBeNaN();
      else if (!Number.isFinite(theirs)) expect(ours, `${expr} at ${x}`).toBe(theirs);
      else expect(ours, `${expr} at ${x}`).toBeCloseTo(theirs, 9);
    }
  });

  it('accepts what AIs and students write: y =, f(x) =, **, ln, unicode operators', () => {
    expect(compilePlot('y = x^2')!.evaluate({ x: 3 })).toBe(9);
    expect(compilePlot('f(x) = x**2')!.evaluate({ x: 3 })).toBe(9);
    expect(compilePlot('ln(x)')!.evaluate({ x: Math.E })).toBeCloseTo(1);
    expect(compilePlot('2·x − 1')!.evaluate({ x: 3 })).toBe(5);
    // mathjs reads x(…) as calling a function named x, so these graphs used to be dropped.
    expect(compilePlot('x(x-2)')!.evaluate({ x: 3 })).toBe(3);
    expect(compilePlot('4x(1-x)')!.evaluate({ x: 0.5 })).toBe(1);
    expect(compilePlot('π × x')!.evaluate({ x: 1 })).toBeCloseTo(Math.PI);
  });

  it('refuses everything that is not plain math in x', () => {
    for (const bad of ['', ' ', 'y', 'x + z', 'alert(1)', 'x.constructor', 'constructor(x)', 'toString(x)', '__proto__', 'x = 2; x', 'x;', 'import("fs")', 'x > 0 ? 1 : 2', '[x, 1]', '"x"',
      'sin', 'sin()', 'sin x', 'pow(x)', '(x', 'x)', 'x +', '* x', '1..2', '2 3', 'x^2 3', 'x'.repeat(201), '('.repeat(150) + 'x' + ')'.repeat(49)]) expect(compilePlot(bad), bad.slice(0, 40)).toBeNull();
  });
});

describe('samplePlot', () => {
  it('breaks the line where there is no value', () => {
    expect(samplePlot('sqrt(x)', -1, 1).flat().every((p) => p.x >= 0)).toBe(true);
    expect(samplePlot('1/x', -1, 1)).toHaveLength(2);
  });
  it('does not join the two sides of an asymptote it steps over', () => {
    // 1/(x - 0.013) jumps from very negative to very positive between two samples.
    expect(samplePlot('1/(x - 0.013)', -1, 1)).toHaveLength(2);
    expect(samplePlot('tan(x)', -4, 4)).toHaveLength(4 - 1);
    // Steep but continuous stays in one piece.
    expect(samplePlot('x^3', -5, 5)).toHaveLength(1);
    expect(samplePlot('100/(1+e^(-20x))', -5, 5)).toHaveLength(1);
  });
});
