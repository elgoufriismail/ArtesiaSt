# Regenerates waveA / waveB in src/components/decor/paths.ts (run from the repo root: python3 tools/waves/generate.py).
import math, re, sys
W, H = 6000, 680
def wave(x, phase, scale):
    # three gently overlapping sines: one long swell, one medium, one slow drift (all smooth, no straight runs)
    t = x / W * 2 * math.pi
    return H / 2 + scale * (205 * math.sin(4.3 * t + phase) + 22 * math.sin(9.1 * t + 1.7 * phase + 0.6) + 30 * math.sin(1.6 * t + 0.4 + phase))
def path(phase, scale, step=40):
    pts = [(x, wave(x, phase, scale)) for x in range(0, W + step, step)]
    d = f"M {pts[0][0]:.1f} {pts[0][1]:.1f}"
    # Catmull-Rom → cubic Bézier: tangent-continuous at every joint (no kinks)
    for i in range(len(pts) - 1):
        p0 = pts[max(i - 1, 0)]; p1 = pts[i]; p2 = pts[i + 1]; p3 = pts[min(i + 2, len(pts) - 1)]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += f" C {c1[0]:.1f} {c1[1]:.1f} {c2[0]:.1f} {c2[1]:.1f} {p2[0]:.1f} {p2[1]:.1f}"
    ys = [p[1] for p in pts]
    print(f'phase {phase}: y {min(ys):.0f}–{max(ys):.0f}', file=sys.stderr)
    return d
p = 'src/components/decor/paths.ts'; s = open(p).read()
for key, phase, scale in (('waveA', 0.35, 1.0), ('waveB', 1.25, 0.92)):
    s, n = re.subn(rf'(  {key}: {{ viewBox: \'0 0 6000 680\', d: ")[^"]*(")', lambda m: m.group(1) + path(phase, scale) + m.group(2), s)
    assert n == 1, key
open(p, 'w').write(s)
