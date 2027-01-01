import { describe, expect, it } from 'vitest';
import { popPlace } from '@/ui/popPlace';

const screen = { width: 1366, height: 650 }, pop = { width: 208, height: 200 };
const key = (left: number, top: number, size = 40) => ({ left, top, right: left + size, bottom: top + size });
const at = (o: Partial<Parameters<typeof popPlace>[0]>) => popPlace({ from: key(600, 20), pop, screen, rtl: false, align: 'start', ...o });

describe('where something that opens from a button stands', () => {
  it('stands below its button when there is room, with the edges in line', () => {
    expect(at({})).toMatchObject({ left: 600, top: 68 });
    expect(at({ align: 'end' })).toMatchObject({ left: 640 - 208, top: 68 });
  });
  it('is mirrored in Hebrew and Arabic', () => {
    expect(at({ rtl: true })).toMatchObject({ left: 640 - 208 });
    expect(at({ rtl: true, align: 'end' })).toMatchObject({ left: 600 });
  });
  it('opens upwards from the bottom of the screen', () => {
    expect(at({ from: key(140, 556) })).toMatchObject({ left: 140, top: 556 - 8 - 200 });
  });
  it('takes the other edge of the button when its own would leave the screen', () => {
    expect(at({ from: key(14, 598), align: 'end' })).toMatchObject({ left: 14 });
    expect(at({ from: key(1312, 598) })).toMatchObject({ left: 1352 - 208 });
  });
  it('scrolls inside when neither side is high enough, on the side with more room', () => {
    const p = at({ from: key(600, 400), pop: { width: 208, height: 900 } });
    expect(p).toMatchObject({ top: 8, maxHeight: 384 });
  });
  it('stands beside the narrow menu, towards the page, and stays on the screen', () => {
    expect(at({ from: key(20, 556), beside: true })).toMatchObject({ left: 68, top: 596 - 200 });
    expect(at({ from: key(1306, 556), beside: true, rtl: true })).toMatchObject({ left: 1306 - 8 - 208 });
    expect(at({ from: key(20, 20), beside: true })).toMatchObject({ top: 8 });
  });
});
