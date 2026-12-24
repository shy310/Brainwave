/**
 * What pdf.js needs and older browsers don't have. Its "legacy" build used to bring all of this along; version 6 leaves some out,
 * so without this file no PDF opened on iPhones before iOS 17.4 or in Chrome before 119 ("may be damaged").
 * Loaded before pdf.js on the page (src/features/lectures/documents.ts) and put in front of its worker (vite.config.ts).
 */
const add = (to: object, name: string, value: unknown) => {
  if (!(name in to)) Object.defineProperty(to, name, { value, configurable: true, writable: true });
};

export const fillIn = () => {
  add(Promise, 'withResolvers', function withResolvers() {
    let resolve, reject;
    const promise = new Promise((yes, no) => { resolve = yes; reject = no; });
    return { promise, resolve, reject };
  });
  add(Array.prototype, 'toSpliced', function toSpliced(this: unknown[], ...args: [number, number, ...unknown[]]) {
    const copy = Array.from(this);
    copy.splice(...args);
    return copy;
  });
  add(ArrayBuffer.prototype, 'transferToFixedLength', function transferToFixedLength(this: ArrayBuffer, length: number) { return this.slice(0, length); });
  add(AbortSignal, 'any', (signals: Iterable<AbortSignal>) => {
    const one = new AbortController(), all = [...signals];
    const stop = (e: Event) => { one.abort((e.target as AbortSignal).reason); all.forEach((s) => s.removeEventListener('abort', stop)); };
    const over = all.find((s) => s.aborted);
    if (over) one.abort(over.reason); else all.forEach((s) => s.addEventListener('abort', stop));
    return one.signal;
  });
};
