/**
 * A pattern that looks behind itself, `(?<!…)`, is a mistake in Safari before 16.4 (every iPhone 6s, 7 and iPad Air 2:
 * they stay on iOS 15). Written as /…/ it stops the whole file from loading, so half the app would be missing there.
 * Such patterns go through here: on an old device the look behind is left out, and the pattern is a little less picky.
 */
export const withoutLookbehind = (source: string) => source.replace(/\(\?<[!=](?:\[(?:\\.|[^\]\\])*\]|\\p\{\w+\}|\\.|[^()\\])*\)/g, '');

export const regex = (source: string, flags = ''): RegExp => {
  try { return new RegExp(source, flags); } catch { return new RegExp(withoutLookbehind(source), flags); }
};
