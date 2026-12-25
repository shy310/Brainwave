import type { ChatTurn } from './learn.js';

/** How many questions a student answers alone after a chat with the tutor. */
export const OWN_COUNT = 3;
/** Turns (the student's and the tutor's) before there is something to try alone. */
export const OWN_FROM = 4;

/** One way of writing a sum: "2 · (x + 3) = 10", "2 \cdot (x+3)=10" and "2(x+3) = 10" are the same exercise. */
const plain = (s: string) => s.toLowerCase()
  .replace(/\\(?:d|t)?frac\{([^{}]*)\}\{([^{}]*)\}/g, '$1/$2')
  .replace(/\\(?:cdot|times)(?![a-z])|[·×∙⋅]/g, '*').replace(/\\div(?![a-z])|[÷:]/g, '/').replace(/[−–]/g, '-')
  .replace(/\\(?:left|right)(?![a-z])|\\[,;! ]/g, '').replace(/[{}$\\]/g, '').replace(/,(?=\d)/g, '.')
  .replace(/([\d)])\s*\*\s*(?=[a-z(])/g, '$1')
  .replace(/\s+/g, '');

const PIECE = /[\d.,\s()+\-−–*·×∙⋅÷/:=<>≤≥^²³√a-z{}\\]+/gi;
/** The sums and equations in a text: at least two different numbers and a sign between them. A formula like a² + b² = c² is not an exercise. */
export const exercisesIn = (text: string): string[] => {
  const tex = [...text.matchAll(/\$+([^$]+)\$+/g)].map((m) => m[1]);
  // Outside of $…$ words stand around the sum: only one-letter "words" can belong to it.
  const bare = text.replace(/\$+[^$]+\$+/g, ' ; ').replace(/\p{L}{2,}/gu, ' ; ').split(/[;?!]|[.,](?!\d)/).flatMap((s) => s.match(PIECE) ?? []);
  return [...new Set([...tex, ...bare].map(plain).filter((s) =>
    /[\d)a-z][*/+\-=<>≤≥^(][\d(a-z-]/.test(s) && new Set(s.match(/\d+(?:\.\d+)?/g) ?? []).size >= 2))];
};

/** The question asks for a sum or equation that stands in the chat already, so remembering would be enough. */
export const alreadySolved = (prompt: string, turns: Pick<ChatTurn, 'content'>[]): boolean => {
  const asked = exercisesIn(prompt);
  if (!asked.length) return false;
  const chat = turns.map((m) => plain(m.content));
  // The digits around it matter: 3+4 is not in 13+45.
  const holds = (text: string, e: string) => {
    for (let at = text.indexOf(e); at >= 0; at = text.indexOf(e, at + 1)) {
      if (!/\d\.?$/.test(text.slice(Math.max(0, at - 2), at)) && !/^\.?\d/.test(text.slice(at + e.length))) return true;
    }
    return false;
  };
  return asked.some((e) => chat.some((c) => holds(c, e)));
};
