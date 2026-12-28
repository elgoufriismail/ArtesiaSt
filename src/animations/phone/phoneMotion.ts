import { gsap } from '../core/gsap';
import { ANIM } from '../config';

/**
 * Phone-only motion (client change 2026-12-28). Every factory returns a cleanup; callers run them inside the phone
 * branch of gsap.matchMedia (useGsap), so leaving the phone breakpoint reverts all inline styles. Callers skip them
 * for prefers-reduced-motion.
 */

const SEEN = 'artesia:letterbox';

/** Cinematic opening: the two bars slide off the hero (full length on the first visit, quicker after) while the headline words rise from a blur. */
export function letterbox(bars: HTMLElement[], words: HTMLElement[], cfg = ANIM.phone.letterbox) {
  let first = true;
  try { first = !sessionStorage.getItem(SEEN); sessionStorage.setItem(SEEN, '1'); } catch { /* private mode */ }
  // repeat visits in the same session: a quicker open, so the bars never feel like a wait
  const open = first ? cfg.open : { ...cfg.open, duration: cfg.open.duration * 0.5 };
  const tl = gsap.timeline({ delay: first ? cfg.hold : 0 });
  tl.to(bars[0], { yPercent: -100, ...open }, 0).to(bars[1], { yPercent: 100, ...open }, 0).set(bars, { display: 'none' });
  const w = cfg.words;
  tl.fromTo(words, w.from, { opacity: 1, y: 0, filter: 'blur(0px)', duration: w.duration, ease: w.ease, stagger: w.stagger, clearProps: 'filter' }, w.delay);
  return () => { tl.kill(); };
}

/** Focus pull: each photo starts soft and slightly zoomed, then pulls into focus the first time it is seen. */
export function focusPull(els: HTMLElement[], cfg = ANIM.phone.focus) {
  if (!els.length) return () => {};
  gsap.set(els, cfg.from);
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    gsap.to(e.target, { filter: 'blur(0px)', scale: 1, ...cfg.t, clearProps: 'filter' });
  }), { threshold: 0, rootMargin: cfg.margin });
  els.forEach((el) => io.observe(el));
  return () => io.disconnect();
}

/** Titles rise from behind a mask (bottom edge) as they enter; reset once fully out, so they replay like B9. */
export function titleRise(els: HTMLElement[], cfg = ANIM.phone.titles) {
  if (!els.length) return () => {};
  const hidden = { y: cfg.y, clipPath: 'inset(-20% -5% 100% -5%)' };
  gsap.set(els, hidden);
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    gsap.killTweensOf(e.target);
    if (e.isIntersecting) gsap.to(e.target, { y: 0, clipPath: 'inset(-20% -5% -20% -5%)', ...cfg.t });
    else gsap.set(e.target, hidden);
  }));
  els.forEach((el) => io.observe(el));
  return () => io.disconnect();
}

/** Curtain reveal (Services deck): once the deck is in view, each card opens from the bottom like a curtain lifting
 *  while its photo settles from a slight zoom, one after another. Inline styles are cleared at the end, so the CSS
 *  drift / parallax take over. */
export function curtainReveal(deck: HTMLElement, cards: HTMLElement[], photos: HTMLElement[], cfg = ANIM.phone.curtain) {
  if (!cards.length) return () => {};
  gsap.set(cards, { clipPath: 'inset(100% 0% 0% 0%)' });
  // the photos' CSS drift transition would smooth every tween frame: off during the reveal, back afterwards
  gsap.set(photos, { scale: cfg.zoomFrom, transition: 'none' });
  let tl: gsap.core.Timeline | null = null;
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    tl = gsap.timeline()
      .to(cards, { clipPath: 'inset(0% 0% 0% 0%)', ...cfg.t, stagger: cfg.stagger, clearProps: 'clipPath' }, 0)
      .to(photos, { scale: 1, ...cfg.t, duration: cfg.t.duration + 0.4, stagger: cfg.stagger, clearProps: 'transform,transition' }, 0);
  }, { threshold: cfg.ratio });
  io.observe(deck);
  return () => { io.disconnect(); tl?.kill(); };
}
