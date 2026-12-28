'use client';

import { useEffect, useState, type RefObject } from 'react';
import { ANIM } from '@/animations/config';

/**
 * Swipe strip (phone, client change 2026-12-28): a horizontal scroll-snap row. On every scroll frame each slide gets
 * `--d` (0 = centred, 1 = one slide away or more) and `--s` (the same, signed: − left of centre, + right), which the
 * section's CSS turns into scale / dim / inner parallax; the centred slide gets `data-active` and its index is
 * returned for the dots. `enabled` false = no listeners (other breakpoints).
 */
export function useStrip(scroller: RefObject<HTMLElement | null>, enabled: boolean) {
  const [active, setActive] = useState(0);
  useEffect(() => {
    const el = scroller.current;
    if (!enabled || !el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    const update = () => {
      raf = 0;
      const mid = el.scrollLeft + el.clientWidth / 2;
      let best = 0, bestD = Infinity;
      [...el.children].forEach((c, i) => {
        const s = c as HTMLElement;
        const sd = Math.max(-1, Math.min(1, (s.offsetLeft + s.offsetWidth / 2 - mid) / s.offsetWidth));
        const d = Math.abs(sd);
        if (!reduce) { s.style.setProperty('--d', d.toFixed(3)); s.style.setProperty('--s', sd.toFixed(3)); }
        if (d < bestD) { bestD = d; best = i; }
      });
      [...el.children].forEach((c, i) => (c as HTMLElement).toggleAttribute('data-active', i === best));
      setActive(best);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    el.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { el.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); cancelAnimationFrame(raf); };
  }, [scroller, enabled]);
  return active;
}

/** Scroll the strip so slide `i` is centred (dot taps). */
export function goToSlide(scroller: HTMLElement | null, i: number) {
  const s = scroller?.children[i] as HTMLElement | undefined;
  if (!scroller || !s) return;
  scroller.scrollTo({ left: s.offsetLeft - (scroller.clientWidth - s.offsetWidth) / 2, behavior: 'smooth' });
}

export const STRIP = ANIM.phone.strip;
