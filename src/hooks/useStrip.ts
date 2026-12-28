'use client';

import { useEffect, useState, type RefObject } from 'react';
import { ANIM } from '@/animations/config';

/**
 * Swipe strip (phone, client change 2026-12-28): a horizontal scroll-snap row. On every scroll frame each slide gets
 * `--d` (0 = centred, 1 = one slide away or more) and `--s` (the same, signed: − left of centre, + right), which the
 * section's CSS turns into scale / dim / inner parallax; the centred slide gets `data-active` and its index is
 * returned for the dots. The scroller gets `--v`, the swipe speed (−1…1, eased back to 0 when the finger stops), and
 * the centred slide gets `data-landed` once the strip has come to rest (~140 ms without scrolling). `enabled` false = no listeners (other breakpoints).
 */
export function useStrip(scroller: RefObject<HTMLElement | null>, enabled: boolean) {
  const [active, setActive] = useState(0);
  useEffect(() => {
    const el = scroller.current;
    if (!enabled || !el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0, vRaf = 0, rest = 0, lastX = el.scrollLeft, lastT = performance.now(), v = 0, target = 0;
    const { speedFull, ease } = ANIM.phone.strip.velocity;
    // swipe speed: chase the measured speed, then relax to 0 (spring-like) once scrolling stops
    const tickV = () => {
      v += (target - v) * ease;
      target *= 0.85;
      el.style.setProperty('--v', v.toFixed(3));
      vRaf = Math.abs(v) > 0.002 || Math.abs(target) > 0.002 ? requestAnimationFrame(tickV) : (el.style.setProperty('--v', '0'), 0);
    };
    const land = (i: number) => [...el.children].forEach((c, k) => (c as HTMLElement).toggleAttribute('data-landed', k === i));
    let best = 0;
    const update = () => {
      raf = 0;
      if (!reduce) {
        const now = performance.now(), dt = Math.max(8, now - lastT);
        target = Math.max(-1, Math.min(1, ((el.scrollLeft - lastX) / dt) * 16 / speedFull));
        lastX = el.scrollLeft; lastT = now;
        if (!vRaf) vRaf = requestAnimationFrame(tickV);
      }
      const mid = el.scrollLeft + el.clientWidth / 2;
      let bestD = Infinity;
      best = 0;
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
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
      clearTimeout(rest);
      rest = window.setTimeout(() => land(best), 140);
    };
    update();
    // first view: land the centred slide just after the deck's entrance (curtain), so its accents play once seen
    let firstLand = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      firstLand = window.setTimeout(() => land(best), 900);
    }, { threshold: 0.5 });
    io.observe(el);
    el.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      el.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf); cancelAnimationFrame(vRaf); clearTimeout(rest); clearTimeout(firstLand); io.disconnect();
    };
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
