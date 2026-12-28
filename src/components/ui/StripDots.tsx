'use client';

import styles from './StripDots.module.css';

/** Position dots under a phone swipe strip; tapping one centres that slide. */
export function StripDots({ count, active, onSelect, label, tone = 'dark' }: {
  count: number; active: number; onSelect: (i: number) => void; label: string; tone?: 'dark' | 'light';
}) {
  return (
    <div className={`${styles.dots} ${tone === 'light' ? styles.light : ''}`} role="group" aria-label={label}>
      {Array.from({ length: count }, (_, i) => (
        <button key={i} type="button" className={`${styles.dot} ${i === active ? styles.on : ''}`} aria-label={`${i + 1} of ${count}`} aria-current={i === active || undefined} onClick={() => onSelect(i)} />
      ))}
    </div>
  );
}
