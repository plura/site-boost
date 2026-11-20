/*
 * Shared client runtime: Lenis smooth scroll and the frame loop, scroll subscribers, page activation, overlays
 * and a few helpers. Every component script imports from here, so this module runs once per page.
 */
import Lenis from 'lenis';

const html = document.documentElement;

/* ------------------------------------------------------------------ helpers */
export const clamp = (x: number, a: number, b: number): number => Math.min(b, Math.max(a, x));
export const maxWidth = (px: number): boolean => matchMedia(`(max-width: ${px}px)`).matches;
export const noHover = (): boolean => matchMedia('(hover: none)').matches;

/**
 * Runs a callback after two animation frames, once styles from a just-added class have been applied.
 * @param fn Callback.
 */
export const nextPaint = (fn: () => void): void => {
  requestAnimationFrame(() => requestAnimationFrame(fn));
};

/* ------------------------------------------------------------------ page activation */
/** How this page was reached: 'load' (typed, reload, back/forward), 'curtain' or 'flight' (set by the head script). */
export type Via = 'load' | 'curtain' | 'flight';
export const via = (): Via => (html.dataset.via as Via) || 'load';

/**
 * Runs a callback once the page is shown. A prerendered page waits for activation, so timers and reveals
 * start when the visitor arrives, not while the page renders in the background.
 * @param fn Callback.
 */
export function whenActive(fn: () => void): void {
  if ((document as Document & { prerendering?: boolean }).prerendering) {
    document.addEventListener('prerenderingchange', fn, { once: true });
  } else fn();
}

/* ------------------------------------------------------------------ frame loop and scroll */
export interface ScrollInfo {
  scroll: number;
  velocity: number;
}
type RafFn = (time: number) => void;
type ScrollFn = (info: ScrollInfo) => void;

const rafFns = new Set<RafFn>();
const scrollFns = new Set<ScrollFn>();

/**
 * Calls a function on every animation frame.
 * @param fn Frame callback.
 * @returns Unsubscribe function.
 */
export function onFrame(fn: RafFn): () => void {
  rafFns.add(fn);
  return () => rafFns.delete(fn);
}

/**
 * Calls a function on every scroll update (Lenis' animated position, or native scroll without Lenis).
 * @param fn Scroll callback.
 * @returns Unsubscribe function.
 */
export function onScroll(fn: ScrollFn): () => void {
  scrollFns.add(fn);
  return () => scrollFns.delete(fn);
}

const emitScroll = (info: ScrollInfo): void => scrollFns.forEach(fn => fn(info));

/**
 * The visitor asked the system for less motion: no smooth scroll, page transitions, custom cursor, autoplay or
 * scroll effects (each script checks this), and CSS transitions finish at once (base.css).
 */
export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

export const lenis: Lenis | null = (() => {
  const native = (): null => {
    addEventListener('scroll', () => emitScroll({ scroll: scrollY, velocity: 0 }), { passive: true });
    return null;
  };
  if (reducedMotion) return native();
  try {
    const l = new Lenis({ lerp: 0.1, smoothWheel: true, syncTouch: false, wheelMultiplier: 1, touchMultiplier: 1, autoRaf: false });
    l.on('scroll', e => emitScroll({ scroll: e.scroll, velocity: e.velocity }));
    return l;
  } catch (err) {
    console.warn('Lenis did not start; native scroll.', err);
    return native();
  }
})();

/** The scroll position the page is drawn at (Lenis' interpolated value while it animates). */
export const currentScroll = (): number => (lenis ? lenis.animatedScroll : scrollY) || scrollY || 0;

function loop(time: number): void {
  lenis?.raf(time);
  rafFns.forEach(fn => fn(time));
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

/* nested stop/start: scrolling resumes only when every caller that stopped it has started it again */
let stops = 0;
export function stopScroll(): void {
  stops++;
  lenis?.stop();
}
export function startScroll(): void {
  stops = Math.max(0, stops - 1);
  if (!stops) lenis?.start();
}

/**
 * Scrolls to an element or position.
 * @param target Element, or y in px.
 * @param smooth Animate (1.4 s) or jump.
 */
function scrollToTarget(target: HTMLElement | number, smooth: boolean): void {
  smooth &&= !reducedMotion;
  if (lenis) {
    lenis.scrollTo(target, smooth ? { duration: 1.4 } : { immediate: true, force: true });
    return;
  }
  const y = typeof target === 'number' ? target : target.getBoundingClientRect().top + scrollY;
  window.scrollTo({ top: y, behavior: smooth ? 'smooth' : 'auto' });
}

/**
 * Scrolls to the section a hash names, or to the top.
 * @param hash Location hash ('#estudio') or ''.
 * @param smooth Animate or jump.
 */
export function scrollToHash(hash: string, smooth: boolean): void {
  const el = hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
  scrollToTarget(el ?? 0, smooth);
}

/* ------------------------------------------------------------------ overlays (menu, search, contact form) */
const overlayClosers = new Set<(immediate: boolean) => void>();

/**
 * Closes every open overlay.
 * @param immediate Skip the closing transitions.
 */
export function closeOverlays(immediate = false): void {
  overlayClosers.forEach(close => close(immediate));
}

export interface Overlay {
  /** Opens the overlay. */
  show(): void;
  /** Closes it; `immediate` skips the transition (navigation). */
  hide(immediate?: boolean): void;
}

/**
 * Wires an overlay: `[data-open=name]` opens it (instead of following a link), `[data-close=name]`, Escape, a click
 * on the backdrop (the root itself) and navigation close it. Opening closes any other overlay. While open it is reachable and the page behind stops.
 * @param root Overlay root, closed in the markup (`is-fechado`, `aria-hidden`, `inert`).
 * @param name Name used by the data-open / data-close hooks.
 * @param hooks Component work done on opening (before the transition starts) and on closing.
 * @returns Controls to open and close it.
 */
export function overlay(root: HTMLElement, name: string, hooks: { onShow?(): void; onHide?(): void } = {}): Overlay {
  let open = false;
  const show = (): void => {
    if (open) return;
    overlayClosers.forEach(close => close !== hide && close(false));
    open = true;
    hooks.onShow?.();
    root.classList.remove('is-fechado');
    root.removeAttribute('aria-hidden');
    root.inert = false;
    stopScroll();
  };
  const hide = (immediate = false): void => {
    if (!open) return;
    open = false;
    // transitions off for that frame, so an overlay closing as the page changes is gone at once
    if (immediate) {
      root.classList.add('bst-sem-transicao');
      nextPaint(() => root.classList.remove('bst-sem-transicao'));
    }
    root.classList.add('is-fechado');
    root.setAttribute('aria-hidden', 'true');
    if (document.activeElement instanceof HTMLElement && root.contains(document.activeElement)) document.activeElement.blur();
    root.inert = true;
    hooks.onHide?.();
    startScroll();
  };
  document.querySelectorAll(`[data-open="${name}"]`).forEach(el => el.addEventListener('click', e => { e.preventDefault(); show(); }));
  root.querySelectorAll(`[data-close="${name}"]`).forEach(el => el.addEventListener('click', () => hide()));
  root.addEventListener('click', e => { if (e.target === root) hide(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && open) hide(); });
  overlayClosers.add(hide);
  return { show, hide };
}

/* ------------------------------------------------------------------ resize and late layout */
type ResizeFn = () => void;
const resizeFns = new Set<ResizeFn>();
let resizeFrame = 0;
addEventListener('resize', () => {
  cancelAnimationFrame(resizeFrame);
  resizeFrame = requestAnimationFrame(() => resizeFns.forEach(fn => fn()));
});

/**
 * Calls a function on window resize (once per frame) and whenever the page's height changes (fonts, images).
 * @param fn Callback.
 */
export function onLayout(fn: ResizeFn): void {
  resizeFns.add(fn);
}
const app = document.getElementById('app');
if (app) new ResizeObserver(() => resizeFns.forEach(fn => fn())).observe(app);

/* the first interaction cancels the post-font re-jump to the hash target */
let interacted = false;
for (const ev of ['wheel', 'touchstart', 'keydown', 'pointerdown']) {
  addEventListener(ev, () => { interacted = true; }, { once: true, passive: true });
}
document.fonts?.ready.then(() => {
  lenis?.resize();
  if (!interacted && location.hash) scrollToHash(location.hash, false);
  resizeFns.forEach(fn => fn());
});
