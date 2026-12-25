/**
 * Bring one paragraph of the transcript (or the words quoted from it) to the middle of the screen and light it up.
 * A long transcript is drawn in the background, so the paragraph may not be there yet.
 */
export const showPart = (start: number, quoted = false) => {
  const until = performance.now() + 10_000;
  const look = () => {
    const el = (quoted && document.getElementById('said')) || document.getElementById(`seg-${start}`);
    if (!el) {
      if (performance.now() < until) requestAnimationFrame(look);
      return;
    }
    el.scrollIntoView({ block: 'center' });
    el.classList.add('animate-flash');
    el.addEventListener('animationend', () => el.classList.remove('animate-flash'), { once: true });
    // The paragraphs around it get their real height only once they're on the screen.
    requestAnimationFrame(() => requestAnimationFrame(() => el.scrollIntoView({ block: 'center' })));
  };
  requestAnimationFrame(look);
};
