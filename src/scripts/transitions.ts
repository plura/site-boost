/*
 * Page changes without a router. Leaving: the curtain sweeps in (400 ms), then the browser loads the next page,
 * told by sessionStorage how it was reached. Arriving: the head script starts the page covered; here the curtain
 * sweeps out. Links within the current page scroll instead (Lenis, 1.4 s).
 */
import { closeOverlays, lenis, reducedMotion, scrollToHash, startScroll, stopScroll, via, whenActive } from './core';

const html = document.documentElement;
const STORE_KEY = 'bst-via';
const STEP_KEY = 'bst-curtain-step';
const CURTAIN_ORDER = [3, 1, 2]; /* lilac, mint, lime: one step per navigation */
const TRANSITION_CLASSES = ['isTransitioning', 'midTransition', 'hasTransitioned'];
let navigating = false;

/* back/forward and in-page history jump to the target instead of the browser's restored position */
try { history.scrollRestoration = 'manual'; } catch { /* ignore */ }

/**
 * Reads and advances the curtain colour, kept across pages for the session.
 * @returns Gradient number 1–3.
 */
function nextCurtain(): number {
  let step = 0;
  try {
    step = Number(sessionStorage.getItem(STEP_KEY)) || 0;
    sessionStorage.setItem(STEP_KEY, String(step + 1));
  } catch { /* storage blocked: always start at the first colour */ }
  return CURTAIN_ORDER[step % CURTAIN_ORDER.length]!;
}

/**
 * Leaves for another page.
 * @param url Destination.
 * @param how 'curtain' sweeps the curtain in; 'flight' waits while the caller animates a photo.
 * @param swapAt For 'flight': ms before the page changes.
 * @returns False when a page change is already under way.
 */
export function go(url: URL, how: 'curtain' | 'flight' = 'curtain', swapAt = 740): boolean {
  if (navigating) return false;
  navigating = true;
  // less motion: a plain page load, with nothing stored, so the next page does not start covered either
  if (reducedMotion) {
    closeOverlays(true);
    location.href = url.href;
    return true;
  }
  const leave = (gradient?: number): void => {
    closeOverlays(true);
    try {
      sessionStorage.setItem(STORE_KEY, JSON.stringify({ via: how, gradient, path: url.pathname, time: Date.now() }));
    } catch { /* the next page simply arrives without a transition */ }
    location.href = url.href;
  };
  if (how === 'flight') {
    stopScroll();
    setTimeout(() => leave(), swapAt);
    return true;
  }
  const gradient = nextCurtain();
  html.style.setProperty('--curtain', `var(--g${gradient})`);
  html.classList.add('isTransitioning');
  setTimeout(() => leave(gradient), 400);
  return true;
}

document.addEventListener('click', e => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
  if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
  const url = new URL(a.href);
  if (url.origin !== location.origin) return;
  e.preventDefault();
  if (navigating) return;
  if (url.pathname === location.pathname) {
    closeOverlays();
    if (url.hash !== location.hash) history.pushState(null, '', url.hash || url.pathname);
    scrollToHash(url.hash, true);
    return;
  }
  go(url);
});

addEventListener('popstate', () => scrollToHash(location.hash, false));

/* restored from the back/forward cache mid-transition: show the page as it was */
addEventListener('pageshow', e => {
  if (!e.persisted) return;
  html.classList.remove(...TRANSITION_CLASSES);
  if (navigating) startScroll();
  navigating = false;
});

/* arriving behind the curtain: hold scrolling, then sweep it out */
whenActive(() => {
  if (location.hash) scrollToHash(location.hash, false);
  if (via() !== 'curtain') return;
  stopScroll();
  setTimeout(() => {
    html.classList.add('hasTransitioned');
    setTimeout(() => {
      html.classList.remove(...TRANSITION_CLASSES);
      lenis?.resize();
      startScroll();
    }, 300);
  }, 100);
});
