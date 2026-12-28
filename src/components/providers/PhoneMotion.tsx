'use client';

import { useEffect } from 'react';
import { withBreakpoints } from '@/animations/core/media';
import { focusPull, titleRise } from '@/animations/phone/phoneMotion';

/** Photos that pull into focus on phones: service cards, Works gallery, Big Quote, team portraits. */
const FOCUS = [
  '[data-ref^="Our Services/Cards/Container/"][data-ref$="/Image"]',
  '[data-ref*="/Gallery/Photo"]',
  '[data-ref$="/Photo/Frame"]',
  '[data-ref^="Journal/Articles/"][data-ref$="/Image"]',
].join(', ');

/** Section titles that rise on phones (the hero, Balance, Philosophy and Join titles have their own motion). */
const TITLES = ['Story A', 'How It Works', 'Text Section', 'Big Quote', 'Journal', 'FAQ', 'Footer Container']
  .map((r) => `[data-ref^="${r}"] h2`).join(', ');

/**
 * Page-wide phone motion (client change 2026-12-28): focus pull on photos and rising section titles. Phone
 * breakpoint only (reverted when leaving it); nothing runs for prefers-reduced-motion.
 */
export function PhoneMotion() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    return withBreakpoints(document.body, (bp) => {
      if (bp !== 'phone') return;
      const all = (sel: string) => [...document.querySelectorAll<HTMLElement>(sel)];
      const stops = [focusPull(all(FOCUS)), titleRise(all(TITLES))];
      return () => stops.forEach((s) => s());
    });
  }, []);
  return null;
}
