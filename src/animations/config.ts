/**
 * THE tuning surface for every animation. Keys are the IDs of docs/reconnaissance/ANIMATIONS.md §B
 * (B1…B17) and the interaction IDs of INTERACTIONS.md. Sections never contain numbers — animation
 * modules read them from here, so any animation can be re-tuned without touching a section.
 *
 * Per-breakpoint values use { desktop, tablet, phone }; `null` = effect disabled on that breakpoint
 * (RESPONSIVE.md §4). Durations are seconds, distances px, scroll positions use scroll markers.
 */
import type { Breakpoint } from '@/lib/breakpoints';
import type { EaseName } from './core/eases';

export type PerBp<T> = Record<Breakpoint, T>;
export interface Tween { duration: number; ease: EaseName | 'none'; delay?: number }
export interface Spring { spring: true; duration: number; bounce: number; delay?: number }
export type Transition = Tween | Spring;

export const ANIM = {
  /* ── B1 load sequence ─────────────────────────────────────────────── */
  B1: {
    backdrop: { from: { opacity: 0.001 }, to: { opacity: 1 }, t: { duration: 2, ease: 'hero' } as Tween },
    waves: { from: { opacity: 0.001 }, to: { opacity: 1 }, t: { duration: 2, ease: 'hero' } as Tween },
    heroLines: [
      { to: { opacity: 0.5 }, t: { duration: 2, ease: 'hero', delay: 0.4 } as Tween },
      { to: { opacity: 1 }, t: { duration: 2, ease: 'hero', delay: 0.4 } as Tween },
    ],
    /** Hero H1 word reveal (first-class #1), DESKTOP ONLY (tablet/phone: static headline, verified). Read from the original's WAAPI animations: 1.6 s framer ease,
     *  delay 0.2 s + stagger 0.1 s per word, mounted `mountLag` s after the appear start (median of 15
     *  loads; range 1.21–1.57 s, depends on hydration). See load/heroWords.ts and core/loadClock.ts. */
    heroWords: { from: { opacity: 0.001, y: 10, filter: 'blur(10px)' }, duration: 1.6, ease: 'framer' as EaseName, mountLag: 1.345, delay: 0.2, stagger: 0.1, waitForFonts: true },
    /** Entrance y/opacity (desktop only for hero text; nav on all where shown) */
    entrance: { duration: 1, ease: 'entrance' as EaseName, distance: 20 },
    entranceDelays: {
      navLogo: 0.2, navLinks: [0.4, 0.5, 0.6, 0.7], navCta: 0.8,
      heroParagraph: 0.4, heroCta: 0.4, howItWorksIntro: 0.6, pathRating: 0.8,
      bookTitle: 0.4, bookHeadline: 0.4, bookIntro: 0.6, bookRating: 0.8, bookForm: 0.6,
    },
    heroTextEntranceEnabled: { desktop: true, tablet: false, phone: false } as PerBp<boolean>,
  },

  /* ── B2 hero exit (first-class #2) ───────────────────────────────── */
  B2: {
    portraitFade: { threshold: 0, from: 1, to: 0 },               // onScrollTarget(Hero, 0)
    textParallaxFactor: { desktop: 0.3, tablet: 0, phone: 0 } as PerBp<number>, // speed 70
    // client change: the hero lines start drawing at scrollY 0 (nothing drawn on load) instead of the shared 'top 50%'
    linesDrawStart: 'top top',
    // fading out = Framer "exit" (0.8 s), fading back in = "animate" (1.2 s) — verified frame-by-frame
    linesFadeOut: { marker: 'toggle-start-animation', line: 0.5, edge: 'bottom' as const, startFrames: 2, t: { duration: 0.8, ease: 'strong' } as Tween, back: { duration: 1.2, ease: 'strong' } as Tween },
    introFadeOut: { marker: 'toggle-on-animation', line: 0.5, edge: 'bottom' as const, startFrames: 1, t: { spring: true, duration: 1.2, bounce: 0 } as Spring, back: { spring: true, duration: 0.8, bounce: 0 } as Spring },
  },

  /* ── B3 balance switch (first-class #3) ──────────────────────────── */
  /** Measured frame by frame at 1440×900 (rAF-timestamped, backdrop-filter off; fits in docs/architecture
   *  and tools/compare/balance-timing.mjs). Framer rule: the TARGET variant's transition applies. */
  B3: {
    startMarker: 'toggle-start-animation',   // crosses `line` → Start → Off
    onMarker: 'toggle-on-animation',         // crosses `line` → Off → On
    line: 0.5,
    edge: 'top' as const,                    // trigger edge (lib/scroll-math markerPassed): switch = "some"
    startFrames: 1,                          // Framer variant start phase (see scroll/markerState)
    /** Extra frames after the (startFrames-deferred) state change, calibrated with the best-time-shift fits
     *  of tools/compare/balance-timing.mjs: the switch boxes first move ≈2 frames, and colours, label opacity
     *  and text ≈3 frames after the crossing is seen (Framer: layout projection before variant animations). */
    lagFrames: { layout: 2, variant: 2 },
    /** In-view appear of the switch: any intersection, replays, instant reset on exit (either direction). */
    appear: { from: 0.001, t: { duration: 0.8, ease: 'framer' } as Tween },
    /** Switch transitions by target state. Layout moves are linear box interpolations (Framer FLIP). */
    toStart: { spring: true, duration: 1.2, bounce: 0 } as Spring,
    toOff: { spring: true, duration: 1.2, bounce: 0 } as Spring,
    toOn: { spring: true, duration: 0.8, bounce: 0 } as Spring,
    /** Switch boxes in px, relative to the 139×32 switch box. Label x uses left% + xPercent (centred at Start). */
    boxes: {
      start: { label: { left: '50%', xPercent: -50, top: 7.6, opacity: 0 }, base: { left: 68.5, top: 15, width: 2, height: 2 }, knob: { left: 57.5, top: 4 } },
      off: { label: { left: '0%', xPercent: 0, top: 7.2, opacity: 1 }, base: { left: 83, top: 0, width: 56, height: 32 }, knob: { left: 87, top: 4 } },
      on: { label: { left: '0%', xPercent: 0, top: 7.2, opacity: 1 }, base: { left: 83, top: 0, width: 56, height: 32 }, knob: { left: 111, top: 4 } },
    },
    colors: {
      /** tokens are resolved at runtime (balanceSequence); on = brand accent */
      track: { start: 'var(--c-track-off)', off: 'var(--c-track-off)', on: 'var(--c-accent)' },
      label: { start: 'var(--c-white)', off: 'var(--c-white)', on: 'var(--c-body)' },
    },
    /** Headline pair swap (both directions): outgoing pair out, incoming H2 / P in after a delay. */
    text: {
      out: { duration: 0.3, ease: 'framer' } as Tween,
      inH2: { duration: 0.6, ease: 'framer', delay: 0.4 } as Tween,
      inP: { duration: 0.8, ease: 'framer', delay: 0.4 } as Tween,
    },
  },

  /* ── B4 image parallax (first-class #4) ──────────────────────────── */
  B4: {
    services: { desktop: 200, tablet: 200, phone: 0 } as PerBp<number>,
    storyLarge: { desktop: 300, tablet: 300, phone: 0 } as PerBp<number>,
    storySmall: { desktop: 100, tablet: 100, phone: 0 } as PerBp<number>,
    quote: { desktop: 500, tablet: 300, phone: 0 } as PerBp<number>,
    gallery: { desktop: 80, tablet: 60, phone: 0 } as PerBp<number>, // Story gallery photos (client change)
    noiseOpacity: { default: 0.15, quote: 0.1 },
  },

  /* ── B18 service card cursor proximity (found in Step 4; missing from the recon notes) ─── */
  /** Each desktop card's height follows the cursor's HORIZONTAL distance to the card centre (window
   *  mousemove; vertical position irrelevant): h = max(min, max − k·|dx|). Exact at 1920/1440/1280
   *  (error ≤ 0.03 px). Cards stay at `max` until the first mousemove. The height chases its target
   *  with motion useSpring(stiffness 150, damping 25) (fit rmse 0.0012; retargets keep velocity).
   *  The card box shrinks symmetrically about its centre; image, description and noise stay fixed.
   *  Hover (pointer inside the card): "read more" label opacity 0 → 1, spring 0.6 s bounce 0.
   *  Tablet/phone (Touch variant): static 400 px cards, no proximity, no hover label. */
  B18: {
    enabled: { desktop: true, tablet: false, phone: false } as PerBp<boolean>,
    max: 560, min: 440, k: 0.1875,
    spring: { stiffness: 150, damping: 25, mass: 1 },
    startFrames: 1,                          // motion applies the new target / hover variant next frame
    label: { spring: true, duration: 0.6, bounce: 0 } as Spring,
  },

  /* ── B5 waves background ─────────────────────────────────────────── */
  B5: { values: [0, 1, 0], targets: ['how-it-works', 'big-quote'], threshold: 1, enabled: { desktop: true, tablet: false, phone: false } as PerBp<boolean> },

  /* ── B6 / B14 / hero lines — decorative SVG drawing (first-class #13) ─ */
  draw: { start: 'top 50%', end: 'bottom 50%', scrub: 0.5, ease: 'none' as const },

  /* ── B7 pinned How It Works + odometer (first-class #5, #6) ─────── */
  B7: {
    markers: ['step-2-trigger', 'step-3-trigger'],
    line: 0.5,
    /** measured flip: layoutTop − scrollY ≤ 0.5·vh + c; c ∈ [1.89, 1.94) from 1 px sweeps at 6 viewports
     *  (tablet included), same position both directions (no hysteresis) */
    tolerance: 1.9,
    /** digit strip `top` (% of the digit box height) per variant 01 … 05 (original CSS) */
    tops: [623, 481, 337, 195, 51],
    /** strip slide and layer cross-fade: cubic-bezier(.6,0,.4,1) 0.8 s both ways (fit rmse ≤ 0.0017) */
    t: { duration: 0.8, ease: 'strong' } as Tween,
    /** variant start phase: the slide starts ≈ 36 ms, the cross-fade ≈ 50 ms after the scroll (one frame apart) */
    lagFrames: { layout: 2, opacity: 3 },
    enabled: { desktop: true, tablet: true, phone: false } as PerBp<boolean>,
  },

  /* ── B8 counters ─────────────────────────────────────────────────── */
  /** Live original (bundle + rAF recordings, 2026-09-28): number wrapper y −40 → 0 and label wrapper y +40 → 0 with
   *  opacity 0 → 1, tween 1 s cubic-bezier(.2,0,.2,1), delays 0 / .2 / .4 / .6 s per counter, plays ONCE, triggered
   *  when the (untransformed) counter row touches the viewport; desktop only. The count-up runs on every breakpoint:
   *  1.2 s linear tween start → end, shown as toFixed(0), triggered once by its own (visible) text entering view. */
  B8: {
    numberFromY: -40, labelFromY: 40, stagger: 0.2,
    /** the slide fires with the row's top up to this many px below the fold (live: fires at 901.8, not 902.8 @900) */
    edge: 2,
    t: { duration: 1, ease: 'entrance' } as Tween,
    /** count-up starts ≈ 2 frames after the in-view callback in the original (state → effect → animate) */
    count: { duration: 1.2, ease: 'none', delay: 0.032 } as Tween,
    enabled: { desktop: true, tablet: false, phone: false } as PerBp<boolean>,
  },

  /* ── B9 generic in-view fade ─────────────────────────────────────── */
  B9: { t: { duration: 0.8, ease: 'framer' } as Tween, resetOnExit: true, threshold: 0 },

  /* ── B10 navigation colour transitions (first-class #10) ─────────── */
  B10: {
    t: { duration: 0.3, ease: 'framer' } as Tween,
    enabled: { desktop: true, tablet: false, phone: false } as PerBp<boolean>,
    /** Viewport y (px) at which a boundary takes over (re-measured 2026-09-29 on the live original with instant scroll
     *  positions, 4 px steps, both directions — no hysteresis): section roots with [data-nav-theme] switch when their
     *  top reaches the nav's centre line (y 40: Big Quote top / bottom at 1440 flip between 36 and 40 px); scroll
     *  markers switch when their top reaches the viewport top (dark-nav-1 and footer-menu flip at 0). The first
     *  calibration (line −80 for everything) switched 100–150 px of scroll late, and never at the footer at 1920. */
    sectionLine: 40,
    markerLine: 0,
    /** Scroll markers that are theme boundaries without carrying [data-nav-theme] themselves. */
    markers: [{ marker: 'footer-menu', theme: 'light' as const }],
  },

  /* ── B11 big quote 3D arc fold (first-class #7) ──────────────────── */
  B11: { marker: 'big-quote', threshold: 1, rotateXTo: -90, transformOrigin: '50% 50%', perspective: null as number | null },

  /* ── B12 story frame drift ───────────────────────────────────────── */
  B12: { threshold: 1, image1Y: -16, image2Y: 120 },

  /* ── Story gallery (client change 2026-10-23: Story A shows 6 photos, Option A) ─────────────────── */
  /** Reveal (once per photo, when 10 % of it is in view): the frame unmasks upwards while the photo settles
   *  from a slight zoom; the caption follows. Photos entering together are staggered.
   *  Hover (fine pointers only): photo zooms + leans toward the cursor, the frame tightens into an inset mat
   *  (CSS), a "View" badge follows the cursor, the other photos dim (CSS). */
  storyGallery: {
    reveal: {
      rootMargin: '0px 0px -10% 0px',
      stagger: 0.12,
      frame: { duration: 1.3, ease: 'reveal' } as Tween,
      zoomFrom: 1.12,
      zoom: { duration: 1.6, ease: 'reveal' } as Tween,
      caption: { delay: 0.35, y: 12, duration: 0.9, ease: 'reveal' } as Tween & { delay: number; y: number },
    },
    hover: {
      scale: 1.07,
      lean: 12,                                            // px toward the cursor at the frame edge
      enter: { duration: 1.1, ease: 'reveal' } as Tween,
      leave: { duration: 0.9, ease: 'reveal' } as Tween,
      follow: { duration: 0.6, ease: 'power3.out' },       // badge + lean smoothing
      badgeIn: { duration: 0.5, ease: 'reveal' } as Tween,
      badgeOut: { duration: 0.35, ease: 'power2.out' },
    },
  },

  /* ── Join section (client addition 2026-12-19) ───────────────────── */
  /** Entrance (CSS transitions, toggled by `in`): plays when `enterRatio` of the section is in view, resets once it
   *  is fully out (replays like B9). Backdrop: scrubbed zoom `zoom[0]` → `zoom[1]` and drift ± `drift` px over the
   *  section's pass through the viewport. Spotlight: a brightened copy of the backdrop masked to a circle that
   *  follows the cursor (`follow` = lerp per frame); after `idleAfter` s without pointer moves (and always on touch)
   *  it wanders on a slow Lissajous path (`wander` rad/s per axis, `span` of the section per axis). */
  join: {
    enterRatio: 0.25,
    zoom: [1.07, 1] as const,
    drift: 20,
    follow: 0.08,
    idleAfter: 2.5,
    wander: { x: 0.23, y: 0.37, spanX: 0.4, spanY: 0.32 },
  },

  /* ── Phone motion (client change 2026-12-28: phone-only touches, film themed) ─────────────── */
  /** Phones only, skipped for prefers-reduced-motion. letterbox: two black bars cover the hero video and slide off
   *  (once per visit, sessionStorage), the headline words rise out of a blur behind them. focus: photos start soft
   *  and slightly zoomed and pull into focus once any part is in view above `focus.margin` (once; side cards of
   *  the swipe deck count as soon as they peek in). titles: section titles
   *  rise from behind a bottom mask when they enter (replays after leaving, like B9). strip: swipe galleries scale
   *  the off-centre slides down to `strip.minScale` and dim them to `strip.minOpacity` (mirrored in the Services CSS). */
  phone: {
    letterbox: { hold: 0.35, open: { duration: 1.3, ease: 'reveal' } as Tween, words: { from: { opacity: 0.001, y: 18, filter: 'blur(8px)' }, duration: 1.2, stagger: 0.08, delay: 0.55, ease: 'reveal' as EaseName } },
    focus: { margin: '0px 0px -12% 0px', from: { filter: 'blur(14px)', scale: 1.08 }, t: { duration: 1.5, ease: 'reveal' } as Tween },
    /** Services cards: the curtain reveal plays once when `ratio` of the deck is in view: each card unmasks from the
     *  bottom while its photo settles from `zoomFrom`, staggered. */
    curtain: { ratio: 0.25, stagger: 0.14, zoomFrom: 1.18, t: { duration: 1.5, ease: 'reveal' } as Tween },
    titles: { y: 36, t: { duration: 1.1, ease: 'reveal' } as Tween },
    /** velocity: swipe speed in px/frame that counts as full lean (--v = ±1), and the per-frame chase factor */
    strip: { minScale: 0.9, minOpacity: 0.5, velocity: { speedFull: 38, ease: 0.18 } },
  },

  /* ── B13 footer background ───────────────────────────────────────── */
  /** Footer background sits `offset` px above the footer and travels 0 → offset as it scrolls in
   *  (linear, from its top entering the viewport to the page end) — recon: 320 @1440, 160 @1024. */
  B13: { offset: { desktop: 320, tablet: 160, phone: 0 } as PerBp<number> },

  /* ── B15 philosophy word reveal ──────────────────────────────────── */
  B15: { start: 1, end: 0.25, min: 0.2, max: 1, smoothing: { stiffness: 500, damping: 60, mass: 1 } },

  /* ── B16 spinner ─────────────────────────────────────────────────── */
  B16: { period: 1 },

  /* ── B17 mobile menu (first-class #11) ───────────────────────────── */
  /** Frame-measured on the original (390×844): the white panel SLIDES DOWN from y −150 % to 0 with a
   *  critically damped spring (~0.6 s; remaining distance halves every ~50 ms); links stay in place and
   *  only fade in (from ~0.25 s, spring-like). */
  B17: {
    panel: { spring: true, duration: 0.6, bounce: 0 } as Spring,
    panelFrom: '-150%',
    items: { spring: true, duration: 0.55, bounce: 0, delay: 0.25 } as Spring,
    /** close (measured): links fade out ≈0.25 s, then the panel slides back up to −150 % with an S-curve
     *  (≈0.6 s 'framer'), overlay removed at ≈0.85 s */
    closeItems: { duration: 0.25, ease: 'framer' } as Tween,
    close: { duration: 0.6, ease: 'framer', delay: 0.25 } as Tween,
  },

  /* ── Interactions ────────────────────────────────────────────────── */
  /** FAQ items (live original 2026-09-28, bundle + rAF): variant transition spring 0.8 s bounce 0 for height, answer
   *  opacity and icon rotation (0 → −135°, counter-clockwise); values start one frame after the height; independent
   *  items (several can be open); item 1 open initially. */
  faq: { t: { spring: true, duration: 0.8, bounce: 0 } as Spring, iconRotate: -135, heightLagFrames: 1, valueLagFrames: 1, exclusive: false },   // first-class #12
  pricing: {
    /** switch (Framer toggle variants, measured Step 9): entering Yearly = spring 0.8 s, entering Monthly =
     *  spring 1.2 s, bounce 0 (knob left 4 → 28, track rgba(0,0,0,.2) → green, "Monthly" label ink → body) */
    toYearly: { spring: true, duration: 0.8, bounce: 0 } as Spring,
    toMonthly: { spring: true, duration: 1.2, bounce: 0 } as Spring,
    knob: { off: 4, on: 28 },
    /** start phase after the tap (frames), tuned against rAF recordings of the live original (re-measured
     *  2026-09-28, after it dropped NumberFlow: knob + price swap together ≈ 15–28 ms, colours 2 frames later) */
    lagFrames: { knob: 2, colors: 3, prices: 1 },
    /** card hover: data-border overlay colour transparent → green, spring 0.6 s bounce 0 both ways */
    cardHover: { spring: true, duration: 0.6, bounce: 0 } as Spring,
  }, // #8
  serviceCard: { lift: 60, t: { spring: true, duration: 0.6, bounce: 0 } as Spring },                               // #9 (CSS)
  pill: { slide: 30, t: { spring: true, duration: 0.3, bounce: 0 } as Spring },                                    // CSS
  /** Form submit pills (components/ui/SubmitPill: "Button Book a Session Form", "Button Subscription Form"): every
   *  variant change — hover, Loading, Success — is one
   *  spring 0.6 s bounce 0 (CSS), starting `lag` s (≈ one frame) after the state change like the original's layout
 *  animation (`lagLoading`: the Book A Session form shows Loading a frame later than its hover (two frames), the
 *  footer newsletter form one frame — measured per form); the loading ring turns 360° per `spin` s, linear, looping. `stubLatency` (s) stands in
   *  for the form backend's response time (the clone has no backend; the original's Loading lasts as long as its POST). */
  formButton: { t: { spring: true, duration: 0.6, bounce: 0 } as Spring, lag: 0.016, lagLoading: { booking: 0.033, footer: 0.016 }, spin: 1, stubLatency: 1.2 },                   // CSS
} as const;

export type AnimConfig = typeof ANIM;
