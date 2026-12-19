import { gsap } from '../core/gsap';
import { ANIM } from '../config';

/**
 * Join section (client addition 2026-12-19).
 *  entrance:  toggles `data-in` on the root when cfg.enterRatio of it is visible and clears it once it is fully out;
 *             the staggered letter / sentence / pill / meta transitions are CSS (Join.module.css), so they replay
 *             on every entry like the site's B9 appear.
 *  backdrop:  scrubbed zoom + drift of the two backdrop layers across the section's pass through the viewport.
 *  spotlight: the brightened backdrop copy is masked to a circle at (--mx, --my); fine pointers steer it, otherwise
 *             (touch, or idle for cfg.idleAfter s) it wanders slowly over both doodle columns. The rAF loop only
 *             runs while the section is on screen.
 * Reduced motion: the entrance is shown at once (CSS), no zoom, no spotlight.
 * Returns a cleanup that disconnects observers, stops the loop and clears the styles it set.
 */
export function joinSection(root: HTMLElement, layers: { bg: HTMLElement; lit: HTMLElement }, cfg = ANIM.join) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const off: (() => void)[] = [];
  let onScreen = false, raf = 0;
  let mx = 0.2, my = 0.35, tx = mx, ty = my, lastMove = 0;

  // ── entrance ──
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      onScreen = e.isIntersecting;
      if (e.isIntersecting && e.intersectionRatio >= cfg.enterRatio) root.dataset.in = '';
      else if (!e.isIntersecting) delete root.dataset.in;
      if (onScreen) start();
    }
  }, { threshold: [0, cfg.enterRatio] });
  io.observe(root);
  off.push(() => { io.disconnect(); delete root.dataset.in; });

  if (reduce) return () => off.forEach((f) => f());

  // ── backdrop zoom + drift ──
  const targets = [layers.bg, layers.lit];
  const tween = gsap.fromTo(targets,
    { scale: cfg.zoom[0], y: cfg.drift },
    { scale: cfg.zoom[1], y: -cfg.drift, ease: 'none', scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom top', scrub: true } });
  off.push(() => { tween.scrollTrigger?.kill(); tween.kill(); gsap.set(targets, { clearProps: 'transform' }); });

  // ── spotlight ──
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    const r = layers.lit.getBoundingClientRect();
    tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height; lastMove = performance.now();
  };
  const onLeave = () => { lastMove = 0; };
  if (fine) {
    root.addEventListener('pointermove', onMove);
    root.addEventListener('pointerleave', onLeave);
    off.push(() => { root.removeEventListener('pointermove', onMove); root.removeEventListener('pointerleave', onLeave); });
  }
  const w = cfg.wander;
  const loop = (now: number) => {
    if (!onScreen) { raf = 0; return; }
    if (!lastMove || now - lastMove > cfg.idleAfter * 1000) {
      const k = now / 1000;
      tx = 0.5 + Math.sin(k * w.x) * w.spanX; ty = 0.5 + Math.sin(k * w.y + 1) * w.spanY;
    }
    mx += (tx - mx) * cfg.follow; my += (ty - my) * cfg.follow;
    layers.lit.style.setProperty('--mx', `${(mx * 100).toFixed(2)}%`);
    layers.lit.style.setProperty('--my', `${(my * 100).toFixed(2)}%`);
    raf = requestAnimationFrame(loop);
  };
  function start() { if (!raf && !reduce) raf = requestAnimationFrame(loop); }
  root.dataset.lit = '';
  off.push(() => {
    cancelAnimationFrame(raf); raf = 0;
    delete root.dataset.lit;
    layers.lit.style.removeProperty('--mx'); layers.lit.style.removeProperty('--my');
  });

  return () => off.forEach((f) => f());
}
