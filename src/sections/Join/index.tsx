'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useGsap } from '@/hooks/useGsap';
import { PillButton } from '@/components/ui/PillButton';
import { NoiseOverlay } from '@/components/media/NoiseOverlay';
import { joinSection } from '@/animations/join/joinSection';
import { JOIN_BACKDROP } from '@/content/assets';
import { JOIN } from '@/content/site';
import { ApplyDialog } from './ApplyDialog';
import styles from './Join.module.css';

/**
 * Join (client addition 2026-12-19): recruitment section between the Journal and the FAQ.
 * Full-bleed dark section on the client's doodle backdrop, centred column (max 860, gap 32): eyebrow, serif display
 * title (site's .t-display sizes), a short drawn rule, the body in .t-body-lg, the site's white pill and a .t-small
 * meta line. Layers: backdrop · brightened backdrop copy masked to the spotlight · breathing aura · grain.
 * Motion (animations/join/joinSection + CSS): letters rise out of a blur, the rule draws, sentences fade in one by
 * one, then pill and meta; the pill pulses softly while in view. Backdrop zooms out / drifts with scroll; a cursor
 * spotlight lights up the doodles (wanders by itself on touch or when idle).
 * The pill opens the application panel (ApplyDialog), also opened by a link to #apply.
 */
export function Join() {
  const root = useRef<HTMLElement>(null);
  const bg = useRef<HTMLDivElement>(null);
  const lit = useRef<HTMLDivElement>(null);
  const c = JOIN;
  const [apply, setApply] = useState(false);

  // a shared link to …/#apply opens the form directly
  useEffect(() => { if (window.location.hash === c.cta.href) setApply(true); }, [c.cta.href]);

  useGsap(root, () => {
    if (!root.current || !bg.current || !lit.current) return;
    return joinSection(root.current, { bg: bg.current, lit: lit.current });
  });

  const backdrop = { '--join-bg': `url(${JOIN_BACKDROP.src})` } as CSSProperties;
  let n = 0; // letter index for the stagger
  const words = c.title.split(' ');

  return (
    <section ref={root} id="join" className={styles.root} style={backdrop} data-ref="Join" data-nav-theme="light" aria-labelledby="join-title">
      <div ref={bg} className={styles.bg} aria-hidden="true" />
      <div ref={lit} className={styles.lit} aria-hidden="true" />
      <div className={styles.aura} aria-hidden="true" />
      <NoiseOverlay tile="a" opacity={0.12} dataRef="Join/Noise" />

      <div className={styles.content}>
        <p className={`t-eyebrow ${styles.eyebrow} ${styles.rv}`} style={{ '--d': '0.05s' } as CSSProperties}>{c.eyebrow}</p>
        <h2 id="join-title" className={`t-display ${styles.title}`} aria-label={c.title}>
          {words.map((w, wi) => (
            <span key={wi} aria-hidden="true">
              <span className={styles.word}>
                {[...w].map((ch, ci) => (
                  <span key={ci} className={styles.ch} style={{ '--d': `${(0.2 + n++ * 0.045).toFixed(3)}s` } as CSSProperties}>{ch}</span>
                ))}
              </span>
              {wi < words.length - 1 ? ' ' : null}
            </span>
          ))}
        </h2>
        <div className={styles.rule} aria-hidden="true" />
        <p className={`t-body-lg ${styles.body}`}>
          {c.body.map((s, i) => (
            <span key={i} className={styles.sentence} style={{ '--d': `${(0.75 + i * 0.3).toFixed(2)}s` } as CSSProperties}>{s}{i < c.body.length - 1 ? ' ' : ''}</span>
          ))}
        </p>
        <div className={`${styles.pillWrap} ${styles.rv}`} style={{ '--d': '1.35s' } as CSSProperties}>
          <PillButton as="button" label={c.cta.label} variant="white" onClick={() => setApply(true)} ariaExpanded={apply} dataRef="Join/Apply" />
        </div>
        <p className={`t-small ${styles.meta}`}>
          {c.meta.map((m, i) => (
            <span key={m} className={styles.rv} style={{ '--d': `${(1.55 + i * 0.1).toFixed(2)}s` } as CSSProperties}>{m}</span>
          ))}
        </p>
      </div>
      <ApplyDialog open={apply} onClose={() => setApply(false)} />
    </section>
  );
}
