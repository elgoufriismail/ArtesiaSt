'use client';

import { useRef } from 'react';
import { useGsap } from '@/hooks/useGsap';
import { useStrip, goToSlide } from '@/hooks/useStrip';
import { StripDots } from '@/components/ui/StripDots';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { ParallaxImage } from '@/components/media/ParallaxImage';
import { cardProximity } from '@/animations/hover/cardProximity';
import { curtainReveal } from '@/animations/phone/phoneMotion';
import { SERVICES } from '@/content/site';
import { externalProps } from '@/lib/links';
import styles from './Services.module.css';

/**
 * Services: original layer "Our Services" (recon Step 4: docs/IMPLEMENTATION_PLAN.md §Step 4).
 *
 * Our Services (padding-top 80, overflow hidden) → Cards (max 1600, padding 0 56/32/8) → Container
 * (padding 0 8, gap 16: row / 2-col grid / column) → 4 × Card Container (560 / 400 tall) → card link.
 * Desktop card: 560² parallax square (P 200) centred in the card, so it stays fixed while the card box
 * shrinks with cursor proximity (B18). The title is pinned 24 px from the card top, "Read More" 24 px from
 * the bottom, and the description is centred (fixed). Tablet/phone ("Touch" variant): 400 px cards, card-sized
 * parallax frame (P 200 tablet, 0 phone), description bottom 80.
 */
export function Services() {
  const root = useRef<HTMLDivElement>(null);
  const deck = useRef<HTMLDivElement>(null);
  const bp = useBreakpoint();
  const variant = bp === 'desktop' ? 'Desktop' : 'Touch';
  // phone (client change 2026-12-28): the cards are a swipe deck (CSS scroll-snap + useStrip) with dots
  const active = useStrip(deck, bp === 'phone');

  useGsap(root, (bp) => {
    if (!root.current) return;
    // phone (client change 2026-12-28): curtain reveal of the deck; drift + window parallax are CSS (useStrip vars)
    if (bp === 'phone') {
      if (!deck.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const cards = [...deck.current.querySelectorAll<HTMLElement>('[data-card-box]')];
      return curtainReveal(deck.current, cards, cards.map((c) => c.querySelector<HTMLElement>('[data-ref$="/Image"] > img')!).filter(Boolean));
    }
    if (bp !== 'desktop') return;
    const cards = [...root.current.querySelectorAll<HTMLElement>('[data-card]')].map((slot) => ({
      slot,
      box: slot.querySelector<HTMLElement>('[data-card-box]')!,
      label: slot.querySelector<HTMLElement>('[data-card-label]')!,
    }));
    return cardProximity(cards);
  });

  const C = 'Our Services/Cards/Container';
  return (
    <div ref={root} id="services" className={styles.root} data-ref="Our Services" data-nav-theme="dark">
      <div className={styles.cards} data-ref="Our Services/Cards">
        <div ref={deck} className={styles.container} data-ref={C}>
          {SERVICES.cards.map((c, i) => {
            const card = `${C}/Card ${c.key} Container`, link = `${card}/${variant}`;
            return (
              <div key={c.key} className={styles.slot} data-card="" data-ref={card}>
                <a className={styles.card} href={SERVICES.href} {...externalProps(SERVICES.href)} aria-label={`${c.name} project`} data-card-box="" data-ref={link}>
                  <ParallaxImage slot={c.slot} intensity="services" className={styles.image} dataRef={`${link}/Image`} />
                  {/* phone: project number + name, revealed when the card lands in the centre (CSS) */}
                  <div className={styles.caption} aria-hidden="true">
                    <span className={styles.capNum}><span>{String(i + 1).padStart(2, '0')}</span> / {String(SERVICES.cards.length).padStart(2, '0')}</span>
                    <span className={styles.capName}>
                      {c.name.split('').map((ch, k) => <span key={k} style={{ '--i': k } as React.CSSProperties}>{ch === ' ' ? '\u00a0' : ch}</span>)}
                    </span>
                  </div>
                  <div className={styles.readMore} data-ref={`${link}/Read More`}>
                    <span className={styles.dot} data-ref={`${link}/Read More/Circle A`} />
                    <span className={`t-eyebrow ${styles.label}`} data-card-label="">{SERVICES.readMore}</span>
                  </div>
                </a>
              </div>
            );
          })}
        </div>
        {bp === 'phone' && <StripDots count={SERVICES.cards.length} active={active} onSelect={(n) => goToSlide(deck.current, n)} label="Projects" />}
      </div>
    </div>
  );
}
