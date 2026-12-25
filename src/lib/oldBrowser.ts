/**
 * Sizes that follow their own box (container queries) came with Safari 16 and Chrome 105. Video lessons are drawn with them, so on
 * an older device (iPads that stay on iOS 15) a small script does the same work. Nobody else downloads it.
 */
export const teachContainers = (): Promise<unknown> =>
  typeof CSS !== 'undefined' && CSS.supports('container-type: inline-size') ? Promise.resolve() : import('container-query-polyfill').catch((err) => console.error('Old browser help did not load', err));
