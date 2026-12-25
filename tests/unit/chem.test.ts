import { describe, expect, it } from 'vitest';
import { FIELD, countSides, imbalance, isBalanced, modelOf, parseReaction, parseSubstance, planAtoms, reactionTex, reactionText, sameSubstances } from '../../shared/chem';
import { FLAME_LESSON } from '../../shared/examples/flame';
import { LESSON_EXAMPLES, fullLesson } from '../../shared/examples/lessons';
import { prepareLesson, sceneBeats, sceneText, toVideoLesson, type LessonScript } from '../../shared/videoLesson';

describe('reading formulas and equations', () => {
  it('counts atoms, brackets included', () => {
    expect(parseSubstance('Ca(OH)2')?.atoms).toEqual({ Ca: 1, O: 2, H: 2 });
    expect(parseSubstance('C6H12O6')?.atoms).toEqual({ C: 6, H: 12, O: 6 });
    expect(parseSubstance('CH3COOH')?.atoms).toEqual({ C: 2, H: 4, O: 2 });
    expect(parseSubstance('$\\mathrm{H_2O}$')?.atoms).toEqual({ H: 2, O: 1 });
    expect(parseSubstance('NaCl(aq)')).toMatchObject({ formula: 'NaCl', state: 'aq' });
  });
  it.each([['Na+', 'Na', 1], ['Fe3+', 'Fe', 3], ['Ca^2+', 'Ca', 2], ['O2-', 'O', -2], ['NH4+', 'NH4', 1], ['MnO4-', 'MnO4', -1], ['SO4^2-', 'SO4', -2], ['SO4 2-', 'SO4', -2], ['SO42-', 'SO4', -2], ['CO₃²⁻', 'CO3', -2]])('knows the charge of %s', (text, formula, charge) => {
    expect(parseSubstance(text)).toMatchObject({ formula, charge });
  });
  it.each(['Hydrogen + O2 -> H2O', '1/2 O2 + H2 -> H2O', 'Zn -> Zn2+ + 2 e-', 'Xx2', 'h2o', '', 'A -> B -> C', '2 -> 3', 'H0', 'Ca(OH2'])('does not guess at %s', (text) => {
    expect(parseReaction(text)).toBeNull();
  });
  it('tells a plus between substances from the plus of an ion', () => {
    const r = parseReaction('Na+ + Cl- -> NaCl')!;
    expect(r.left.map((t) => [t.formula, t.charge])).toEqual([['Na', 1], ['Cl', -1]]);
    expect(isBalanced(r)).toBe(true);
    expect(isBalanced(parseReaction('Fe3+ + 2 OH- -> Fe(OH)3')!)).toBe(false);
  });
  it('says what does not fit', () => {
    const r = parseReaction('CH4 + O2 -> CO2 + H2O')!;
    expect(countSides(r)).toEqual([{ el: 'C', left: 1, right: 1 }, { el: 'H', left: 4, right: 2 }, { el: 'O', left: 2, right: 3 }]);
    expect(imbalance(r)).toBe('4 H on the left but 2 on the right, 2 O on the left but 3 on the right');
    // Same atoms, but a charge has appeared from nowhere.
    expect(imbalance(parseReaction('Na -> Na+')!)).toContain('charge');
    expect(sameSubstances(r, parseReaction('CH4 + 2 O2 -> CO2 + 2 H2O')!)).toBe(true);
    expect(sameSubstances(r, parseReaction('CH4 + 2 O2 -> CO + 2 H2O')!)).toBe(false);
  });
  it.each(['2 H2 + O2 -> 2 H2O', 'N2 + 3 H2 <-> 2 NH3', 'Ca^2+ + CO3^2- -> CaCO3(s)', '2 NaHCO3 = Na2CO3 + H2O + CO2'])('writes %s so that it can be read again', (text) => {
    const r = parseReaction(text)!;
    expect(parseReaction(reactionText(r))).toEqual(r);
    expect(reactionTex(r)).toMatch(/^\$.*\\right.*\$$/);
  });
});

const REACTIONS = ['CH4 + 2 O2 -> CO2 + 2 H2O', '2 C2H6 + 7 O2 -> 4 CO2 + 6 H2O', 'C6H12O6 + 6 O2 -> 6 CO2 + 6 H2O', 'AgNO3 + NaCl -> AgCl + NaNO3', '4 Fe + 3 O2 -> 2 Fe2O3', 'CaCO3 + 2 HCl -> CaCl2 + H2O + CO2',
  'N2 + 3 H2 <-> 2 NH3', 'H2SO4 + 2 NaOH -> Na2SO4 + 2 H2O', 'Fe3+ + 3 OH- -> Fe(OH)3', 'P4 + 5 O2 -> 2 P2O5', 'NH4Cl + NaOH -> NH3 + H2O + NaCl', '2 H2O2 -> 2 H2O + O2', '(NH4)2CO3 -> 2 NH3 + H2O + CO2', '2 C4H10 + 13 O2 -> 8 CO2 + 10 H2O', 'H2 + Cl2 -> 2 HCl', 'CuSO4 + Zn -> ZnSO4 + Cu'];

describe('drawing molecules', () => {
  it('every drawing has exactly the atoms of its formula, and its bonds join its atoms', () => {
    const known = [...REACTIONS.flatMap((x) => { const r = parseReaction(x)!; return [...r.left, ...r.right]; }),
      ...['CO', 'NO', 'NO2', 'N2O', 'O3', 'SO2', 'SO3', 'HCN', 'HClO', 'C2H2', 'C2H4', 'C3H8', 'CH3OH', 'C2H5OH', 'HCHO', 'HCOOH', 'CH3COOH', 'H2CO3', 'HNO3', 'H3PO4', 'H2S', 'PH3', 'CCl4', 'CS2', 'Al2O3', 'Mg(OH)2', 'Ca3(PO4)2', 'KMnO4', 'Al2(SO4)3', 'K2MnO4', 'H3O+', 'NH4+', 'PO4^3-', 'HCO3-', 'Hg2Cl2'].map((x) => parseSubstance(x)!)];
    for (const s of known) {
      const m = modelOf(s), count: Record<string, number> = {};
      for (const b of m.balls) count[b.el] = (count[b.el] ?? 0) + 1;
      expect(count, s.formula).toEqual(s.atoms);
      for (const [a, b] of m.bonds) expect(a !== b && Boolean(m.balls[a] && m.balls[b]), s.formula).toBe(true);
      // No atom lies on another.
      m.balls.forEach((a, i) => m.balls.slice(i + 1).forEach((b) => expect(Math.hypot(a.x - b.x, a.y - b.y), `${s.formula}: ${a.el} ${b.el}`).toBeGreaterThan(s.formula === 'P4' ? 0.6 : Math.max(a.r, b.r))));
    }
  });
  it('atoms have the bonds they make in school chemistry', () => {
    const usual: Record<string, number> = { H: 1, C: 4, O: 2 };
    for (const x of ['H2', 'O2', 'H2O', 'CO2', 'CH4', 'H2O2', 'C2H2', 'C2H4', 'C2H6', 'C3H8', 'C4H10', 'CH3OH', 'C2H5OH', 'HCHO', 'HCOOH', 'CH3COOH', 'H2CO3']) {
      const m = modelOf(parseSubstance(x)!);
      m.balls.forEach((b, i) => expect(m.bonds.filter(([p, q]) => p === i || q === i).reduce((n, [, , k]) => n + k, 0), `${x}: ${b.el}`).toBe(usual[b.el]));
    }
  });
  it('salts are ions with charges that cancel out, and no bond between plus and minus', () => {
    for (const x of ['NaCl', 'MgO', 'CaCl2', 'Fe2O3', 'FeO', 'NaOH', 'Ca(OH)2', 'CuSO4', 'Al2O3', 'NH4Cl', 'Ca3(PO4)2']) {
      const m = modelOf(parseSubstance(x)!), charges = [...m.balls.map((b) => b.charge ?? 0), ...m.signs.map((s) => s.charge)];
      expect(charges.reduce((a, b) => a + b, 0), x).toBe(0);
      expect(charges.some((c) => c > 0), x).toBe(true);
    }
    expect(modelOf(parseSubstance('NaCl')!).bonds).toEqual([]);
  });
  it('a shape the app doesn’t know is only counted, never made up', () => {
    for (const x of ['C6H12O6', 'P2O5', 'Fe3O4', 'C2H6O', 'HgCl2']) expect(modelOf(parseSubstance(x)!), x).toMatchObject({ counted: true, bonds: [] });
  });
});

describe('a reaction', () => {
  it.each(REACTIONS)('%s: fits the picture, and every atom has one place to go', (text) => {
    const { steps: [step], journey } = planAtoms([text]);
    const balls = new Map(step.molecules.flatMap((m) => m.balls.map((b, i) => [`${m.key}#${i}` as string, { ...b, side: m.side }] as const)));
    for (const b of balls.values()) {
      expect(b.y - b.r).toBeGreaterThanOrEqual(FIELD.top - 0.1); expect(b.y + b.r).toBeLessThanOrEqual(FIELD.top + FIELD.height + 0.1);
      expect(b.x - b.r).toBeGreaterThanOrEqual(b.side === 'left' ? -0.1 : 54); expect(b.x + b.r).toBeLessThanOrEqual(b.side === 'left' ? 46 : 100.1);
    }
    const list = [...balls.values()];
    list.forEach((a, i) => list.slice(i + 1).forEach((b) => expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(Math.min(a.r, b.r))));
    expect(journey.size).toBe(list.length / 2);
    expect(new Set(journey.values()).size).toBe(journey.size);
    for (const [to, from] of journey) { expect(balls.get(to)).toMatchObject({ el: balls.get(from)!.el, side: 'right' }); expect(balls.get(from)!.side).toBe('left'); }
  });
  it('an equation that does not fit sends no atom anywhere', () => {
    expect(planAtoms(['H2 + O2 -> H2O']).journey.size).toBe(0);
  });
  it('keeps its size when the numbers change, so nothing jumps', () => {
    const { steps } = planAtoms(['CH4 + O2 -> CO2 + H2O', 'CH4 + 2 O2 -> CO2 + 2 H2O']);
    expect(steps[0].molecules[0].balls[0].r).toBe(steps[1].molecules[0].balls[0].r);
  });
});

describe('reactions in a lesson', () => {
  const lesson = (...scenes: object[]) => {
    const base = fullLesson(LESSON_EXAMPLES.en), blank = fullLesson({ title: 'x', scenes: scenes as never }).scenes;
    const { lesson: out, problems } = prepareLesson({ ...base, scenes: [base.scenes[0], ...blank, ...base.scenes.slice(1)] } as LessonScript, 'en');
    return { atoms: out.scenes.filter((s) => s.kind === 'atoms'), problems: problems.join('\n'), out };
  };
  const say = 'Hydrogen meets oxygen. {e} Out comes water.';
  const eq = (...text: string[]) => ({ kind: 'atoms', say, items: text.map((t, i) => ({ id: i ? `e${i}` : 'e', text: t })) });

  it('an unbalanced equation is sent back, unless the lesson solves it', () => {
    expect(lesson(eq('H2 + O2 -> H2O')).problems).toContain('is not balanced: 2 O on the left but 1 on the right');
    expect(lesson(eq('H2 + O2 -> H2O', '2 H2 + O2 -> 2 H2O')).problems).not.toContain('balanced');
    expect(lesson(eq('H2 + O2 -> H2O'), eq('2 H2 + O2 -> 2 H2O')).problems).not.toContain('balanced');
    // The wrong order leaves the student with the wrong one.
    expect(lesson(eq('2 H2 + O2 -> 2 H2O'), eq('H2 + O2 -> H2O')).problems).toContain('is not balanced');
  });
  it('what can’t be read, or is too much to see, never reaches a student', () => {
    const { atoms, problems } = lesson(eq('water + fire'));
    expect(problems).toMatch(/not an equation or a formula[\s\S]*nothing to draw/);
    expect(atoms).toEqual([]);
    expect(lesson(eq('2 C8H18 + 25 O2 -> 16 CO2 + 18 H2O')).problems).toContain('too many to see');
  });
  it('the counting and the reaction come in even when the voice forgets them, the reaction last', () => {
    const [s] = lesson(eq('2 H2 + O2 -> 2 H2O')).atoms;
    const order = sceneBeats(s).flatMap((b) => b.cues.map((c) => c.id));
    expect(order).toEqual(['e', 'count', 'go']);
  });
  it('a molecule can be named in a cue', () => {
    expect(lesson({ ...eq('2 H2 + O2 -> 2 H2O'), say: '{h2} Hydrogen meets {o2} oxygen. {e} Out comes water. {go} Look. {x9} Yes.' }).problems).toMatch(/the cue \{x9\} has/);
  });
  it('is the same after saving, and is described in words', () => {
    const { atoms, out } = lesson(eq('2 H2 + O2 -> 2 H2O'));
    expect(toVideoLesson(JSON.parse(JSON.stringify(out)))!.scenes.find((s) => s.kind === 'atoms')).toEqual(atoms[0]);
    expect(sceneText(atoms[0])).toContain('2 H₂ + O₂ → 2 H₂O');
  });
});

describe('the lesson about the flame', () => {
  it.each(['en', 'he', 'ar', 'ru'] as const)('has nothing to correct (%s)', (locale) => {
    const { lesson, problems } = prepareLesson(fullLesson(FLAME_LESSON[locale]), locale);
    expect(problems).toEqual([]);
    expect(lesson.scenes.map((s) => s.kind)).toEqual(['hook', 'atoms', 'atoms', 'question', 'atoms', 'math', 'compare', 'recap']);
    expect(lesson.scenes[3].keep).toBe(true);
    expect(lesson.cards).toHaveLength(4);
  });
});
