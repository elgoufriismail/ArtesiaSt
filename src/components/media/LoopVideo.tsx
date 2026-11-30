'use client';

import { useEffect, useRef, type RefObject } from 'react';

export interface LoopVideoSource { src: string; media?: string }

/**
 * Muted, looping, inline background video (client hero). Browsers only autoplay muted inline video; React does not
 * render the `muted` attribute, so it is set on the element and play() is called after mount (the poster shows
 * until then). Paused for prefers-reduced-motion (the poster stays) and while `pauseWhenOutside` is off screen.
 * Sources are tried in order: a source's `media` query picks the smaller file on small screens.
 */
export function LoopVideo({ sources, poster, className, position, pauseWhenOutside }: {
  sources: readonly LoopVideoSource[]; poster: string; className?: string; position: string;
  pauseWhenOutside?: RefObject<HTMLElement | null>;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = true;
    const sync = () => { if (reduce.matches || !visible) v.pause(); else v.play().catch(() => {}); };
    const target = pauseWhenOutside?.current;
    const io = target ? new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }) : null;
    if (io && target) io.observe(target);
    reduce.addEventListener('change', sync);
    sync();
    return () => { io?.disconnect(); reduce.removeEventListener('change', sync); v.pause(); };
  }, [pauseWhenOutside]);
  return (
    <video
      ref={ref}
      className={className}
      poster={poster}
      muted
      loop
      playsInline
      preload="auto"
      aria-hidden="true"
      data-standin="photo"
      style={{ objectFit: 'cover', objectPosition: position }}
    >
      {sources.map((s) => <source key={s.src} src={s.src} type="video/mp4" media={s.media} />)}
    </video>
  );
}
