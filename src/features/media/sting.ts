// The podcast's own little sound: a few soft notes when an episode starts and
// when a new chapter begins (and one note for a marked moment), so a listener hears the structure without looking.
// Made with the browser's own oscillators: no file, no licence.
let ctx: AudioContext | null = null;

export const sting = (kind: 'open' | 'chapter' | 'mark') => {
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    const now = ctx.currentTime + 0.02;
    (kind === 'open' ? [392, 523.25, 659.25] : kind === 'mark' ? [987.77] : [523.25, 659.25]).forEach((f, i) => {
      const at = now + i * 0.13;
      const o = ctx!.createOscillator(), g = ctx!.createGain();
      o.type = 'triangle';
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(0.07, at + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, at + 0.55);
      o.connect(g).connect(ctx!.destination);
      o.start(at);
      o.stop(at + 0.6);
    });
  } catch { /* no sound here */ }
};
