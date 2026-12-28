'use client';

import { useEffect, useRef } from 'react';
import { ANIM } from '@/animations/config';
import styles from './Timecode.module.css';

const pad = (n: number) => String(n).padStart(2, '0');

/** HH:MM:SS:FF for a frame count at `fps` (film timecode). */
export function formatTimecode(frames: number, fps: number) {
  const f = Math.max(0, Math.floor(frames));
  const s = Math.floor(f / fps);
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}:${pad(f % fps)}`;
}

/**
 * Phone timecode chip (client change 2026-12-28): runs with the page scroll, one frame per `pxPerFrame` px, like
 * scrubbing through a film. A red "rec" dot blinks while scrolling. Hidden above the phone breakpoint (CSS); the
 * text is decorative (aria-hidden). Writes the DOM directly on scroll frames, so React never re-renders it.
 */
export function Timecode() {
  const text = useRef<HTMLSpanElement>(null);
  const root = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const { fps, pxPerFrame } = ANIM.phone.timecode;
    let raf = 0, idle = 0;
    const paint = () => {
      raf = 0;
      if (text.current) text.current.textContent = formatTimecode(window.scrollY / pxPerFrame, fps);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(paint);
      root.current?.setAttribute('data-rolling', '');
      clearTimeout(idle);
      idle = window.setTimeout(() => root.current?.removeAttribute('data-rolling'), 400);
    };
    paint();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); clearTimeout(idle); };
  }, []);
  return (
    <span ref={root} className={styles.tc} aria-hidden="true">
      <span className={styles.rec} />
      <span className={styles.label}>REC</span>
      <span ref={text}>00:00:00:00</span>
    </span>
  );
}
