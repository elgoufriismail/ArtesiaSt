'use client';

import { useEffect, useRef, type RefObject } from 'react';

export interface LoopVideoSource { src: string; media?: string }
export interface LoopPoster { src: string; media?: string }

/**
 * Muted, looping, inline background video (client hero). Browsers only autoplay muted inline video; React does not
 * render the `muted` attribute, so it is set on the element and play() is called after mount (the poster shows
 * until then). Paused for prefers-reduced-motion (the poster stays) and while `pauseWhenOutside` is off screen.
 * Sources are tried in order: a source's `media` query picks the file per screen (e.g. a vertical cut on phones).
 * Posters work the same way: they are a <picture> under the video (the video's own poster attribute can't vary by
 * media), visible until the first frame paints. object-position is `--loop-pos` when the className sets it, else
 * `position`, so CSS can re-frame a differently shaped source per breakpoint.
 */
export function LoopVideo({ sources, posters, className, position, pauseWhenOutside }: {
  sources: readonly LoopVideoSource[]; posters: readonly LoopPoster[]; className?: string; position: string;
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
  const fit = { objectFit: 'cover', objectPosition: `var(--loop-pos, ${position})` } as const;
  const fallback = posters[posters.length - 1];
  return (
    <>
      <picture>
        {posters.slice(0, -1).map((p) => <source key={p.src} srcSet={p.src} media={p.media} />)}
        <img className={className} src={fallback.src} alt="" aria-hidden="true" decoding="async" fetchPriority="high" style={fit} />
      </picture>
      <video
        ref={ref}
        className={className}
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden="true"
        data-standin="photo"
        style={fit}
      >
        {sources.map((s) => <source key={s.src} src={s.src} type="video/mp4" media={s.media} />)}
      </video>
    </>
  );
}
