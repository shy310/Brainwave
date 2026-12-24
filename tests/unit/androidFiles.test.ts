import { beforeEach, describe, expect, it, vi } from 'vitest';

const pieces: string[] = [];
let answer: () => Promise<unknown> = async () => ({});
vi.mock('@capacitor/core', () => ({ registerPlugin: () => ({}) }));
vi.mock('@capacitor/filesystem', () => ({
  Directory: { Cache: 'CACHE' },
  Filesystem: {
    writeFile: async ({ path, data }: { path: string; data: string }) => { pieces.length = 0; pieces.push(data); return { uri: `file:///${path}` }; },
    appendFile: async ({ data }: { data: string }) => { pieces.push(data); },
  },
}));
vi.mock('@capacitor/share', () => ({ Share: { share: () => answer() } }));
const { shareFile } = await import('../../src/app/androidFiles');

beforeEach(() => { answer = async () => ({}); });

describe('files in the Android app', () => {
  it('are sent to the phone in pieces that fit together', async () => {
    const bytes = new Uint8Array(2_000_001).map((_, i) => i % 251);
    await shareFile('lecture.mp3', new Blob([bytes]));
    expect(pieces.length).toBe(3);
    expect(Buffer.concat(pieces.map((p) => Buffer.from(p, 'base64'))).equals(Buffer.from(bytes))).toBe(true);
  });
  it('closing the share sheet is fine, a real failure is not hidden', async () => {
    answer = () => Promise.reject(new Error('Share canceled'));
    await expect(shareFile('a.txt', new Blob(['a']))).resolves.toBeUndefined();
    answer = () => Promise.reject(new Error('No app found'));
    await expect(shareFile('a.txt', new Blob(['a']))).rejects.toThrow('No app found');
  });
});
