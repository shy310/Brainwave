import { describe, expect, it } from 'vitest';
import { NO_FOCUS, focusInput } from '../../src/features/media/FocusPicker';
import { describeSource } from '../../server/ai/ops/media';
import { MediaSourceSchema } from '../../shared/media';

const WRONG = [{ question: 'What does friction do to a moving box?', answer: 'It slows it down' }];
const lecture = { title: 'Forces', text: 'Transcript:\nFriction acts against the motion.' };

describe('what a video or podcast should focus on', () => {
  it('nothing chosen means all of it', () => {
    expect(focusInput(NO_FOCUS, WRONG)).toBeUndefined();
    expect(focusInput({ ...NO_FOCUS, wish: '  ' }, WRONG)).toBeUndefined();
    // Came from a quiz, but there is nothing on the list.
    expect(focusInput({ ...NO_FOCUS, wrong: true }, [])).toBeUndefined();
    expect(describeSource({ lecture })).not.toContain('WHAT THIS STUDENT NEEDS');
  });
  it('sends the mistakes only when they were asked for', () => {
    expect(focusInput({ parts: ['Friction'], wrong: false, wish: ' slowly ' }, WRONG)).toEqual({ parts: ['Friction'], wrong: [], wish: 'slowly' });
    expect(focusInput({ parts: [], wrong: true, wish: '' }, WRONG)).toEqual({ parts: [], wrong: WRONG, wish: '' });
  });
  it('tells the AI what to teach, after the lecture itself', () => {
    const source = MediaSourceSchema.parse({ lecture, focus: { parts: ['Friction', 'Mass'], wrong: WRONG, wish: 'use football' } });
    const text = describeSource(source);
    expect(text.indexOf('WHAT THIS STUDENT NEEDS')).toBeGreaterThan(text.indexOf('against the motion'));
    expect(text).toContain('Teach only these parts: "Friction", "Mass"');
    expect(text).toContain('- What does friction do to a moving box? (right answer: It slows it down)');
    expect(text).toContain('use football');
  });
  it('an app from before this still works', () => {
    expect(MediaSourceSchema.parse({ topicId: 'x' })).toEqual({ topicId: 'x' });
  });
});
