'use client';

import { useEffect, useRef, useState, type RefObject } from 'react';

export interface LoopVideoSource { src: string; media?: string }
export interface LoopPoster { src: string; media?: string }

/**
 * Muted, looping, inline background video (client hero). Browsers only autoplay muted inline video; React does not
 * render the `muted` attribute, so it is set on the element and play() is called after mount (the poster shows
 * until then). Paused while `pauseWhenOutside` is off screen, and for prefers-reduced-motion unless `ignoreReducedMotion`
 * (client change 2026-12-28: the hero character keeps looping for Reduce Motion users; it is a slow, calm loop).
 * Sources are tried in order: a source's `media` query picks the file per screen (e.g. a vertical cut on phones).
 * Posters work the same way: they are a <picture> under the video (the video's own poster attribute can't vary by
 * media), visible until the first frame paints. object-position is `--loop-pos` when the className sets it, else
 * `position`, so CSS can re-frame a differently shaped source per breakpoint.
 */
export function LoopVideo({ sources, posters, animated, className, position, pauseWhenOutside, ignoreReducedMotion }: {
  sources: readonly LoopVideoSource[]; posters: readonly LoopPoster[]; animated?: readonly LoopPoster[]; className?: string; position: string;
  pauseWhenOutside?: RefObject<HTMLElement | null>; ignoreReducedMotion?: boolean;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  // client change 2026-12-28: some phones refuse to autoplay any video (iPhone Low Power Mode, data savers, some
  // browsers) or can't decode it. Then the same loop is shown as an animated image (`animated`), which no phone blocks.
  const [blocked, setBlocked] = useState(false);
  // `?videodebug` in the address: a small readout of what the browser reports (for diagnosing a phone remotely)
  const [debug, setDebug] = useState<string | null>(null);
  useEffect(() => {
    if (!/[?&]videodebug\b/.test(window.location.search)) return;
    const id = window.setInterval(() => {
      const v = ref.current;
      if (!v) return;
      setDebug([
        `src ${v.currentSrc.split('/').pop() || '-'}`, `paused ${v.paused} · t ${v.currentTime.toFixed(1)}`,
        `ready ${v.readyState} · net ${v.networkState} · err ${v.error ? v.error.code : '-'}`,
        `muted ${v.muted} · fallback ${blocked}`, `screen ${window.innerWidth}×${window.innerHeight} @${window.devicePixelRatio}`,
        `reduce ${window.matchMedia('(prefers-reduced-motion: reduce)').matches}`, navigator.userAgent,
      ].join('\n'));
    }, 500);
    return () => clearInterval(id);
  }, [blocked]);
  useEffect(() => {
    const v = ref.current;
    if (!v || blocked) return;
    v.muted = true;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const reduce = { get matches() { return !ignoreReducedMotion && mq.matches; } };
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
    mq.addEventListener('change', sync);
    // retry once data is ready, when the tab comes back and on taps; a browser that silently keeps the video paused
    // although it has data (no error) gets the animated image after `watchdog` ms
    const kick = () => { if (v.paused) sync(); };
    const gestures = ['touchend', 'click', 'keydown'] as const;
    // still not moving after 4 s for any reason (blocked, can't decode, stuck loading) → animated image
    const watchdog = window.setTimeout(() => {
      if (visible && !document.hidden && (v.paused || v.currentTime === 0)) fallBack();
    }, 4000);
    // a video the phone can't decode: the last <source> (or the element) fires 'error' → animated image
    const lastSource = v.querySelector('source:last-of-type');
    v.addEventListener('error', fallBack);
    lastSource?.addEventListener('error', fallBack);
    v.addEventListener('canplay', kick);
    document.addEventListener('visibilitychange', sync);
    gestures.forEach((g) => window.addEventListener(g, kick, { passive: true }));
    sync();
    return () => {
      clearTimeout(watchdog); v.removeEventListener('error', fallBack); lastSource?.removeEventListener('error', fallBack); io?.disconnect(); mq.removeEventListener('change', sync); v.removeEventListener('canplay', kick);
      document.removeEventListener('visibilitychange', sync); gestures.forEach((g) => window.removeEventListener(g, kick));
      v.pause();
    };
  }, [pauseWhenOutside, animated, blocked, ignoreReducedMotion]);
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
      {debug && (
        <pre style={{ position: 'fixed', left: 8, right: 8, bottom: 8, zIndex: 99, margin: 0, padding: 10, borderRadius: 8, background: 'rgba(0,0,0,.8)', color: '#fff', font: '11px/1.4 monospace', whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>{debug}</pre>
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
