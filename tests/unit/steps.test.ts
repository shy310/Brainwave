import { describe, expect, it } from 'vitest';
import { checkWork, lineTex, nextMove, nextMoveFor, proofOf, readLine, solutionsOf, type StepStatus, type SlipId } from '../../shared/math/steps';
import { EXERCISES, makeExercise } from '../../shared/math/practice';
import { compilePlot } from '../../shared/math/plot';
import { evalExpr, parseExpr, show, tidyMath } from '../../shared/math/expr';

const last = (problem: string, ...lines: string[]) => checkWork(problem, lines).at(-1)!;

describe('reading what students type', () => {
  it.each<[string, Record<string, number>, number]>([
    ['2x+3', { x: 4 }, 11], ['2(x+1)', { x: 4 }, 10], ['-x²', { x: 3 }, -9], ['(-3)^2', {}, 9], ['1/2x', { x: 4 }, 2], ['3½', {}, 3.5], ['√9 + 1', {}, 4], ['√(x+5)', { x: 4 }, 3],
    ['|x-5|', { x: 2 }, 3], ['2π', {}, 2 * Math.PI], ['\\frac{x+1}{2}', { x: 3 }, 2], ['6 ÷ 2 × 3', {}, 9], ['xy', { x: 2, y: 5 }, 10], ['sin(x)^2', { x: 1 }, Math.sin(1) ** 2], ['sin x^2', { x: 2 }, Math.sin(4)], ['√(x)^2', { x: -1 }, NaN], ['1,000 + 1', {}, 1001], ['٣ + ٤', {}, 7], ['x(x-1)', { x: 5 }, 20], ['2^-1', {}, 0.5],
  ])('%s', (text, at, value) => { const got = evalExpr(parseExpr(tidyMath(text))!, at); if (Number.isNaN(value)) expect(got).toBeNaN(); else expect(got).toBeCloseTo(value, 9); });
  it.each(['2 3', 'x +', '(x', 'hello world!', 'שלום', '3..2', ''])('does not read "%s"', (t) => expect(parseExpr(tidyMath(t))).toBeNull());
  it('reads a decimal comma only where it is one', () => {
    expect(evalExpr(parseExpr(tidyMath('0,5 + 1', true))!)).toBe(1.5);
    expect(checkWork('x² - 5x + 6 = 0', ['x = 2, 3'])[0].status).toBe('done');
    expect(checkWork('2x = 5', ['x = 2,5'], true)[0].status).toBe('done');
  });
  it('prints what it read, and reads what it prints', () => {
    for (const s of ['2(x+3)-4/(x-1)', '-(x-2)^2', 'x^2-3x+2', '(1/2)/3', '1-(2-3)', '2*3+4', '-3*(-2)', '(2/3)x', '√(x^2+1)', '(-2)^2', '2^(x+1)', '5-(-3)', 'x*(1/2)']) {
      const e = parseExpr(tidyMath(s))!, back = parseExpr(tidyMath(show(e)));
      expect(back, `${s} → ${show(e)}`).not.toBeNull();
      for (const x of [1.7, -2.3, 4]) { const v = evalExpr(e, { x }); if (Number.isFinite(v)) expect(evalExpr(back!, { x }), `${s} → ${show(e)}`).toBeCloseTo(v, 9); }
    }
  });
  it('agrees with the plotter about precedence', () => {
    for (const s of ['2*x^2-3*x+1', '-x^2', '(x+1)/(x-3)', '2^x', '-(2)*x']) expect(evalExpr(parseExpr(s)!, { x: 1.3 })).toBeCloseTo(compilePlot(s)!.evaluate({ x: 1.3 }), 9);
  });
  it('shows maths as maths', () => expect(lineTex(readLine('(x+1)/2 <= 3')!)).toBe('\\frac{x + 1}{2} \\le  3'));
});

describe('right work', () => {
  it.each<[string, string[]]>([
    ['2(x+3) = 10', ['2x + 6 = 10', '2x = 4', 'x = 2']],
    ['3x - 5 = x + 7', ['2x = 12', 'x = 12/2', 'x = 6']],
    ['x/3 + 1 = 5', ['x/3 = 4', 'x = 12']],
    ['x² = 9', ['x = ±3']],
    ['x² - 5x + 6 = 0', ['(x-2)(x-3) = 0', 'x = 2 or x = 3']],
    ['x² - 5x + 6 = 0', ['x - 2 = 0 או x - 3 = 0', 'x = 3 או x = 2']],
    ['x² - 2x - 1 = 0', ['x = (2 ± √8)/2', 'x = 1 ± √2']],
    ['-2x < 6', ['x > -3']],
    ['1 < 2x+1 ≤ 7', ['0 < 2x ≤ 6', '0 < x ≤ 3']],
    ['x² > 4', ['x < -2 or x > 2']],
    ['3/(x-1) = 6', ['3 = 6(x-1)', '1/2 = x-1', 'x = 3/2']],
    ['x³ - 6x² + 11x - 6 = 0', ['(x-1)(x-2)(x-3)=0', 'x=1, x=2, x=3']],
    ['2 + 3 × 4', ['2 + 12', '14']],
    ['1/2 + 1/3', ['= 3/6 + 2/6 = 5/6']],
    ['3(x+2) - x', ['3x + 6 - x', '2x + 6']],
    ['x² - 9', ['(x-3)(x+3)']],
    ['√50', ['√(25·2)', '5√2']],
    ['2x + y = 7, x - y = 2', ['3x = 9', 'x = 3', 'x = 3, y = 1']],
    ['2x + y = 7, x - y = 2', ['y = 7 - 2x', 'x - (7 - 2x) = 2', '3x = 9', 'x = 3', 'y = 1']],
    ['2x + 3y = 8, 3x - y = 1', ['9x - 3y = 3', '11x = 11', 'x = 1', '3 - y = 1', 'y = 2']],
  ])('%s', (problem, lines) => {
    const got = checkWork(problem, lines).map((c) => c.status);
    expect(got.slice(0, -1).every((s) => s === 'ok'), got.join()).toBe(true);
    expect(got.at(-1)).toBe('done');
  });
  it.each([['ax + b = c', 'x = (c-b)/a'], ['A = πr²', 'r = √(A/π)'], ['y = 2x + 3', 'x = (y-3)/2'], ['2x + 4y = 8', 'x + 2y = 4']])('formulas: %s', (p, l) => expect(last(p, l).status).toBe('ok'));
  it('takes a rounded answer as rounded', () => { expect(last('3x = 5', 'x = 1.67').status).toBe('rounded'); expect(last('2/3', '0.67').status).toBe('rounded'); expect(last('3x = 5', 'x = 1.76').status).toBe('wrong'); });
  it('is not finished before the end', () => { expect(last('2x = 12', 'x = 12/2').status).toBe('ok'); expect(last('x+x=4', '2x=4').status).toBe('ok'); expect(last('x² = 9', 'x = √9 or x = -√9').status).toBe('ok'); });
});

describe('the usual mistakes, by name', () => {
  it.each<[string, string, SlipId]>([
    ['2x + 6 = 10', '2x = 16', 'signMove'], ['5x = 2x + 9', '7x = 9', 'signMove'], ['x - 4 = 3', 'x = -1', 'signMove'],
    ['2(x + 3) = 10', '2x + 3 = 10', 'distribute'], ['4(2x - 1)', '8x - 1', 'distribute'],
    ['-3(x - 2) = 9', '-3x - 6 = 9', 'distributeSign'], ['5 - (x - 2)', '5 - x - 2', 'distributeSign'], ['10 - 2(x - 4)', '10 - 2x - 8', 'distributeSign'],
    ['(x + 3)²', 'x² + 9', 'square'], ['3x + 2', '5x', 'unlike'],
    ['4x = 12', 'x = 8', 'inverse'], ['x/3 = 6', 'x = 2', 'inverse'], ['2x + 6 = 10', 'x + 6 = 5', 'divideAll'],
    ['-2x < 6', 'x < -3', 'flip'], ['1/2 + 1/3', '2/5', 'fractionAdd'], ['2 + 3 × 4', '20', 'order'], ['(-3)²', '-9', 'negativeSquare'],
    ['x² · x³', 'x^6', 'powerRule'], ['√(9 + 16)', '7', 'rootSum'], ['3x = 12', 'x = -4', 'signOnly'], ['2x + 6 = 10', '2x = 5', 'arithmetic'], ['7 × 8', '54', 'arithmetic'],
  ])('%s → %s', (problem, line, slip) => expect(last(problem, line)).toEqual({ status: 'wrong', slip }));
  it('says which solution went missing, or came in', () => {
    expect(last('x² = 9', 'x = 3')).toEqual({ status: 'lost', values: ['-3'] });
    expect(last('x² = 3x', 'x = 3')).toEqual({ status: 'lost', values: ['0'] });
    expect(last('√(x+2) = x', 'x + 2 = x²')).toEqual({ status: 'extra', values: ['-1'] });
  });
  it('blames the first wrong line, not the ones that follow from it', () => {
    const s: StepStatus[] = checkWork('2(x+3) = 10', ['2x + 3 = 10', '2x = 7', 'x = 7/2']).map((c) => c.status);
    expect(s).toEqual(['wrong', 'carried', 'carried']);
    expect(checkWork('2(x+3) = 10', ['2x + 3 = 10', '2x + 6 = 10']).map((c) => c.status)).toEqual(['wrong', 'ok']);
  });
});

describe('never guesses', () => {
  it.each([['sin(x) = 1/2', 'x = π/6'], ['2x = 4', 'u = 2'], ['x + 1', 'x = 5'], ['a² + b² = c²', 'a + b = c + d']])('%s → %s', (p, l) => expect(['unsure', 'lost']).toContain(last(p, l).status));
  it('leaves words alone', () => expect(last('2x = 4', 'divide by two').status).toBe('unreadable'));
});

describe('the next move', () => {
  it.each(['2(x+3) = 10', '3x - 5 = x + 7', 'x/3 + 1 = 5', '-4x + 1 ≥ 9', '5 = 2x - 1', '7 - 3x = 1', 'x² - 5x + 6 = 0', '2x² = 18', 'x² = 5', 'x² + 3x = 10', '2x² - 3x - 2 = 0', 'x² - 2x - 1 = 0', '2(x-1) + 3(x+2)', '2 + 3 × (8 - 3)²', '1/2 + 1/3', 'x/2 + x/3 = 5'])('walks %s to the end, every line right', (problem) => {
    const lines: string[] = [];
    for (let at = problem, i = 0; i < 10; i++) { const m = nextMove(at); if (!m) break; lines.push(m.line); at = m.line; }
    const checks = checkWork(problem, lines);
    expect(checks.every((c) => c.status === 'ok' || c.status === 'done'), JSON.stringify([lines, checks])).toBe(true);
    expect(checks.at(-1)?.status, lines.join(' | ')).toBe('done');
  });
});

describe('exercises made by code', () => {
  it.each(EXERCISES)('%s: hundreds of them, all solvable', (kind) => {
    let seed = 7;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = 0; i < 300; i++) {
      const p = makeExercise(kind, rnd);
      const lines: string[] = [];
      for (let k = 0; k < 14; k++) { const m = nextMoveFor(p, lines); if (!m) break; lines.push(m.line); }
      const checks = checkWork(p, lines);
      expect(checks.every((c) => c.status === 'ok' || c.status === 'done'), `${p}: ${lines.join(' | ')} ${JSON.stringify(checks)}`).toBe(true);
      expect(checks.at(-1)?.status, `${p}: ${lines.join(' | ')}`).toBe('done');
      if (kind === 'linear' || kind === 'brackets' || kind === 'quadratic') expect(solutionsOf(p), p).not.toBeNull();
    }
  });
});

describe('two equations', () => {
  const pair = '2x + y = 7, x - y = 2';
  it.each<[string, string, SlipId | undefined]>([
    [pair, 'x = 10', undefined], [pair, 'x = 9', 'combine'], [pair, '3x = 5', 'combine'], ['3x + 2y = 12, x + 2y = 8', '2x = 20', 'combine'], ['3x + 2y = 12, x - 2y = -4', '2x = 8', 'combine'],
    ['2x + 3y = 8, 3x - y = 1', '9x - 3y = 1', 'scaleAll'], ['y = x + 2, 3x + 2y = 14', '3x + 2x + 2 = 14', 'distribute'], ['y = x - 3, 5x - y = 11', '5x - x - 3 = 11', 'distributeSign'],
  ])('%s → %s', (p, line, slip) => expect(last(p, line)).toEqual({ status: 'wrong', ...(slip && { slip }) }));
  it('one unknown is not the end, both are, in either order', () => {
    expect(checkWork(pair, ['x = 3', 'y = 1']).map((c) => c.status)).toEqual(['ok', 'done']);
    expect(checkWork(pair, ['y = 1', 'x = 3']).map((c) => c.status)).toEqual(['ok', 'done']);
    expect(checkWork(pair, ['x = 3', 'y = 2']).map((c) => c.status)).toEqual(['ok', 'wrong']);
  });
  it('puts both answers back into both equations', () => expect(proofOf(pair).map((p) => p.line)).toEqual(['2 \\cdot 3 + 1 = 7', '3 - 1 = 2']));
});

describe('derivatives', () => {
  it.each<[string, string[]]>([
    ["(x³ - 4x² + 7)'", ['3x² - 8x']], ["(x² sin x)'", ["(x²)' sin x + x² (sin x)'", '2x sin x + x² cos x']], ["d/dx (x^2 + 1)^3", ['3(x²+1)² · 2x', '6x(x²+1)²']],
    ["(sin(3x))'", ["f'(x) = 3cos(3x)"]], ["(x/(x+1))'", ['((x+1) - x)/(x+1)²', '1/(x+1)²']], ["(e^(2x))'", ['2e^(2x)']], ["(√x)'", ['1/(2√x)']], ["(ln(5x))'", ['5/(5x)', '1/x']], ["(1/x)'", ['-1/x²']], ["(t²)'", ["2t"]], ["(cos x)'", ["y' = -sin x"]], ["(x^3)''", ['(3x²)\'', '6x']],
  ])('%s', (p, lines) => { const got = checkWork(p, lines); expect(got.every((c) => c.status === 'ok' || c.status === 'done'), JSON.stringify(got)).toBe(true); expect(got.at(-1)!.status, JSON.stringify(got)).toBe('done'); });
  it.each<[string, string, SlipId]>([
    ["(x² sin x)'", '2x cos x', 'productRule'], ["(sin(3x))'", 'cos(3x)', 'chainRule'], ["((2x+1)^4)'", '4(2x+1)^3', 'chainRule'], ["(x/(x+1))'", '1/1', 'quotientRule'], ["(sin x/x)'", '(sin x - x cos x)/x²', 'quotientRule'],
    ["(x^5)'", 'x^4', 'powerDown'], ["(x^5)'", '5x^5', 'powerDown'], ["(x² + 7)'", '2x + 7', 'derivConstant'], ["(cos x)'", 'sin x', 'trigSign'], ["(x² cos x)'", '2x cos x + x² sin x', 'trigSign'], ["(e^x)'", 'x e^(x-1)', 'expRule'],
  ])('%s → %s', (p, line, slip) => expect(last(p, line)).toEqual({ status: 'wrong', slip }));
  it('is not finished while a mark or plain arithmetic is left', () => {
    for (const l of ["(x³)' + (x²)'", '3x² + 2·1x', '3x^2 + 2x^1', '3x^(3-1) + 2x']) expect(last("(x³ + x²)'", l).status, l).toBe('ok');
  });
  it('a name the student gives a part is not a mistake', () => { for (const l of ['u = x²', "u' = 2x", "u'v + uv'"]) expect(last("(x² sin x)'", l).status, l).toBe('unsure'); });
  it('sin(x)\' is the derivative of the whole', () => expect(evalExpr(parseExpr("sin(x)'")!, { x: 1 })).toBeCloseTo(Math.cos(1), 9));
  it.each(["(x² sin(3x))'", "((x²+1)/(x-1))'", "(3x² + sin(2x))'", "(-2(x+1)^3)'", "(x e^(-x))'", "(√(x²+1))'", "((x+1)(x-2)²)'", "(5 ln x)'", "(2^x)'", "(tan(2x))'"])('the hints lead to the end of %s', (p) => {
    const lines: string[] = [];
    for (let k = 0; k < 14; k++) { const m = nextMoveFor(p, lines); if (!m) break; lines.push(m.line); }
    const got = checkWork(p, lines);
    expect(got.every((c) => c.status === 'ok' || c.status === 'done') && got.at(-1)?.status === 'done', JSON.stringify([lines, got])).toBe(true);
  });
});
