/* Photo reveal: the frame's background slides up, a gradient sweeps through and the photo rises (see images.css). */
import { nextPaint, reducedMotion, whenActive } from './core';

/**
 * Plays the reveal on one .bst-img--revela box, after a random 0–300 ms so neighbours don't move in lockstep.
 * @param box The image box.
 * @param when 'mount' plays now; 'view' waits until the box is 20% into the viewport.
 * @returns Cancels a pending reveal.
 */
export function reveal(box: HTMLElement, when = box.dataset.reveal ?? 'mount'): () => void {
  box.classList.remove('is-visivel');
  let alive = true;
  let timer = 0;
  let io: IntersectionObserver | null = null;
  const show = (): void => {
    timer = window.setTimeout(() => alive && box.classList.add('is-visivel'), reducedMotion ? 0 : Math.random() * 300);
  };
  if (when === 'view') {
    io = new IntersectionObserver(entries => {
      if (!entries.some(e => e.isIntersecting)) return;
      io?.disconnect();
      io = null;
      show();
    }, { rootMargin: '0px 0px -20% 0px' });
    io.observe(box);
  } else nextPaint(() => alive && show());
  return () => {
    alive = false;
    clearTimeout(timer);
    io?.disconnect();
  };
}

/* page photos; the search overlay plays its own each time it shows them */
whenActive(() => {
  document.querySelectorAll<HTMLElement>('[data-reveal]').forEach(box => {
    if (!box.closest('.bst-search')) reveal(box);
  });
});
