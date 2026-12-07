# Regenerates quoteA / quoteB (Big Quote lines) in src/components/decor/paths.ts.
# NOTE (2026-12-07): no longer applied, the site now uses the original template's exact Big Quote paths (paths.ts).
# Run from the repo root: python3 tools/quote-lines/generate.py [--preview out.json]
# A calligraphic stroke: a point travels down the 6000-unit path (y -4000 → 2000, only y 0–2000 is on screen) while
# swinging left and right; where its vertical swing exceeds the descent it draws a smooth loop. Loop size, swing width
# and rhythm change slowly along the stroke so it reads hand-drawn, not mechanical. Line B is a close "shadow" of A.
import json, math, re, sys

Y0, Y1, N = -4000.0, 2000.0, 360

def bump(t, c, w):
    return math.exp(-((t - c) / w) ** 2)

# loops: (centre t, half-width in t, radius, turn direction +1 clockwise / -1 counter-clockwise, x/y aspect)
LOOPS = [(0.17, 0.055, 170, 1, 1.45), (0.395, 0.055, 185, -1, 1.45), (0.55, 0.055, 165, 1, 1.4),
         (0.735, 0.055, 200, -1, 1.5), (0.885, 0.05, 175, 1, 1.45)]

def stroke(dx=0.0, dphase=0.0, dscale=1.0):
    pts = []
    for i in range(N + 1):
        t = i / N
        ph = 2 * math.pi * 5.4 * t + 0.6 + dphase + 0.4 * math.sin(2 * math.pi * 1.1 * t)
        ease = (1 - bump(t, 0.0, 0.06)) * (1 - bump(t, 1.0, 0.05))  # straight-in start, calm final hook
        a = (160 + 30 * math.sin(2 * math.pi * 0.8 * t + 0.3)) * dscale
        x = 335 + dx + 25 * math.sin(2 * math.pi * 0.5 * t + 1.1) + a * math.sin(ph) * (0.4 + 0.6 * ease)
        y = Y0 + (Y1 - Y0) * t
        # each loop: one full, eased turn added on top of the moving point → always round, never a pointed tip
        for tc, w, r, d, k in LOOPS:
            u = (t - tc) / w
            if -1 < u < 1:
                env = 0.5 * (1 + math.cos(math.pi * u))            # 0 at both ends, 1 in the middle
                th = math.pi * (u + 1)                             # 0 → 2π across the window
                x += d * r * k * math.sin(th) * env * dscale
                y -= r * (1 - math.cos(th)) * env * dscale
        pts.append((x, y))
    return pts

def to_path(pts):
    d = f"M {pts[0][0]:.1f} {pts[0][1]:.1f}"
    for i in range(len(pts) - 1):                                   # Catmull-Rom → cubic Bézier (tangent-continuous)
        p0, p1, p2, p3 = pts[max(i - 1, 0)], pts[i], pts[i + 1], pts[min(i + 2, len(pts) - 1)]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += f" C {c1[0]:.1f} {c1[1]:.1f} {c2[0]:.1f} {c2[1]:.1f} {p2[0]:.1f} {p2[1]:.1f}"
    return d

a = stroke()
b = stroke(dx=9, dphase=0.05, dscale=1.04)
# fit both lines (same transform, so B stays a shadow of A) inside the 680-wide box with a 30-unit margin
lo = min(q[0] for q in a + b); hi = max(q[0] for q in a + b); f = min(1.0, 620 / (hi - lo))
fit = lambda p: [(30 + (q[0] - lo) * f + (620 - (hi - lo) * f) / 2, q[1]) for q in p]
a, b = fit(a), fit(b)
for name, p in (('A', a), ('B', b)):
    xs = [q[0] for q in p]; print(f'line {name}: x {min(xs):.0f}–{max(xs):.0f}', file=sys.stderr)
da, db = to_path(a), to_path(b)
if '--preview' in sys.argv:
    json.dump({'A': da, 'B': db}, open(sys.argv[sys.argv.index('--preview') + 1], 'w'))
else:
    p = 'src/components/decor/paths.ts'; s = open(p).read()
    for key, d in (('quoteA', da), ('quoteB', db)):
        s, n = re.subn(rf'(  {key}: {{ viewBox: \'0 0 680 2000\', d: ")[^"]*(")', lambda m: m.group(1) + d + m.group(2), s)
        assert n == 1, key
    open(p, 'w').write(s)
