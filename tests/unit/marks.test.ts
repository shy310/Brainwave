import { describe, expect, it } from 'vitest';
import { OWN_NOTE, addMark, jotsOf, markSegment, markedSegments, momentsOf, transcriptWithMarks, withJots, withoutOwnNotes } from '../../shared/marks';

const segs = [{ start: 0, text: 'Intro.' }, { start: 60, text: 'Derivatives are slopes.' }, { start: 120, text: 'This is on the exam!' }, { start: 300, text: 'Homework.' }];

describe('marking important moments', () => {
  it('adds marks in order and ignores a second tap right after the first', () => {
    let m = addMark([], 130);
    m = addMark(m, 132);
    m = addMark(m, 20);
    expect(m).toEqual([20, 130]);
  });

  it('marks the part said just before the tap (and a little after)', () => {
    expect(markedSegments(segs, [150])).toEqual([false, false, true, false]);
    // A tap early in a segment also catches the end of the one before it.
    expect(markedSegments(segs, [125])).toEqual([false, true, true, false]);
    expect(markedSegments(segs, [])).toEqual([false, false, false, false]);
  });

  it('puts a star before the marked parts for the AI', () => {
    expect(transcriptWithMarks(segs, [150])).toBe('Intro.\n\nDerivatives are slopes.\n\n⭐ This is on the exam!\n\nHomework.');
    expect(markSegment(segs, 130)).toBe(2);
    expect(markSegment(segs, 0)).toBe(0);
  });
});

describe('what the student typed while recording', () => {
  const jots = [{ at: 65, text: 'why  a\nslope?' }, { at: 150, text: 'exam!!' }, { at: 151, text: '  ' }];
  const noted = withJots(segs, jots);
  it('stands with the part that was being said, and comes out again in order', () => {
    expect(noted.map((s) => s.jots?.map((j) => j.text))).toEqual([undefined, ['why a slope?'], ['exam!!'], undefined]);
    expect(jotsOf(noted)).toEqual([{ at: 65, text: 'why a slope?' }, { at: 150, text: 'exam!!' }]);
    expect(withJots(noted, [])).toEqual(segs);
    expect(segs[1]).not.toHaveProperty('jots');
  });
  it('finds a new place when its part of the transcript is deleted, and survives a silent recording', () => {
    const edited = noted.filter((_, i) => i !== 2).map(({ start, text }) => ({ start, text }));
    expect(withJots(edited, jotsOf(noted))[1].jots!.map((j) => j.text)).toEqual(['why a slope?', 'exam!!']);
    expect(withJots([], jots)).toHaveLength(1);
  });
  it('a star and a note within seconds are one moment', () => {
    expect(momentsOf(noted, [20, 148])).toEqual([{ at: 20 }, { at: 65, text: 'why a slope?' }, { at: 150, text: 'exam!!' }]);
  });
  it('is told to the AI as the student’s, and can’t be quoted as the lecture', () => {
    const text = transcriptWithMarks(noted, []);
    expect(text).toBe(`⭐ Intro.\n\n⭐ Derivatives are slopes.\n\n${OWN_NOTE} why a slope?\n\n⭐ This is on the exam!\n\n${OWN_NOTE} exam!!\n\nHomework.`);
    expect(withoutOwnNotes(text)).toBe(transcriptWithMarks(segs, [65, 150]));
  });
});
