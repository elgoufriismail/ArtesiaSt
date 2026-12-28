'use client';

import { useEffect, useRef, useState, type RefObject } from 'react';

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
export function LoopVideo({ sources, posters, animated, className, position, pauseWhenOutside }: {
  sources: readonly LoopVideoSource[]; posters: readonly LoopPoster[]; animated?: readonly LoopPoster[]; className?: string; position: string;
  pauseWhenOutside?: RefObject<HTMLElement | null>;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  // client change 2026-12-28: some phones refuse to autoplay any video (iPhone Low Power Mode, data savers, some
  // browsers) or can't decode it. Then the same loop is shown as an animated image (`animated`), which no phone blocks.
  const [blocked, setBlocked] = useState(false);
  useEffect(() => {
    const v = ref.current;
    if (!v || blocked) return;
    v.muted = true;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = true;
    v.defaultMuted = true;
    const fallBack = () => { if (animated?.length && !reduce.matches) setBlocked(true); };
    const sync = () => {
      if (reduce.matches || !visible || document.hidden) { v.pause(); return; }
      v.play().catch((e: DOMException) => { if (e?.name === 'NotAllowedError') fallBack(); });
    };
    const target = pauseWhenOutside?.current;
    const io = target ? new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }) : null;
    if (io && target) io.observe(target);
    reduce.addEventListener('change', sync);
    // retry once data is ready, when the tab comes back and on taps; a browser that silently keeps the video paused
    // although it has data (no error) gets the animated image after `watchdog` ms
    const kick = () => { if (v.paused) sync(); };
    const gestures = ['touchend', 'click', 'keydown'] as const;
    const watchdog = window.setTimeout(() => {
      if (!visible || document.hidden || !v.paused) return;
      // has data but stays paused (silent block), or could not load / decode any source
      if (v.readyState >= 2 || v.error || v.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) fallBack();
    }, 3000);
    // a video the phone can't decode: the last <source> (or the element) fires 'error' → animated image
    const lastSource = v.querySelector('source:last-of-type');
    v.addEventListener('error', fallBack);
    lastSource?.addEventListener('error', fallBack);
    v.addEventListener('canplay', kick);
    document.addEventListener('visibilitychange', sync);
    gestures.forEach((g) => window.addEventListener(g, kick, { passive: true }));
    sync();
    return () => {
      clearTimeout(watchdog); v.removeEventListener('error', fallBack); lastSource?.removeEventListener('error', fallBack); io?.disconnect(); reduce.removeEventListener('change', sync); v.removeEventListener('canplay', kick);
      document.removeEventListener('visibilitychange', sync); gestures.forEach((g) => window.removeEventListener(g, kick));
      v.pause();
    };
  }, [pauseWhenOutside, animated, blocked]);
  const fit = { objectFit: 'cover', objectPosition: `var(--loop-pos, ${position})` } as const;
  const fallback = posters[posters.length - 1];
  return (
    <>
      <picture>
        {posters.slice(0, -1).map((p) => <source key={p.src} srcSet={p.src} media={p.media} />)}
        <img className={className} src={fallback.src} alt="" aria-hidden="true" decoding="async" fetchPriority="high" style={fit} />
      </picture>
      {blocked && animated && (
        <picture>
          {animated.slice(0, -1).map((p) => <source key={p.src} srcSet={p.src} media={p.media} type="image/webp" />)}
          <img className={className} src={animated[animated.length - 1].src} alt="" aria-hidden="true" decoding="async" style={fit} />
        </picture>
      )}
      <video
        hidden={blocked}
        ref={ref}
        className={className}
        muted
        autoPlay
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
