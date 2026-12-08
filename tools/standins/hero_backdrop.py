#!/usr/bin/env python3
"""Hero backdrop (designed, not a photo): the mascot video's grey studio light melting into the brand burgundy, so the
scroll fade from the video to this layer reads as the camera pulling back. 2048x2048 like the slot; shown through
object-position 49.5% 28.4% (wide screens see ~rows 11–73 %, phones the full height of a centre strip).
Usage: python3 tools/standins/hero_backdrop.py [out.jpg]   (default public/standins/hero-backdrop.jpg)"""
import sys
import numpy as np
from PIL import Image

N = 2048
out = sys.argv[1] if len(sys.argv) > 1 else 'public/standins/hero-backdrop.jpg'
y, x = np.mgrid[0:N, 0:N] / (N - 1)

# vertical profile: dark studio ceiling → grey wall (as in the video) → soft horizon glow → burgundy floor
stops = [(0.00, (30, 26, 28)), (0.12, (46, 42, 44)), (0.36, (74, 69, 71)), (0.55, (88, 78, 81)),
         (0.66, (128, 104, 110)), (0.75, (104, 58, 70)), (0.86, (76, 29, 43)), (1.00, (52, 17, 28))]
pos = np.array([s[0] for s in stops]); col = np.array([s[1] for s in stops], float)
img = np.stack([np.interp(y, pos, col[:, c]) for c in range(3)], -1)

# key light where the mascot stands in the video (centre, slightly above the horizon), warm-neutral
d = np.hypot((x - 0.53) / 0.34, (y - 0.42) / 0.30)
img += np.exp(-d ** 2)[..., None] * np.array([30, 26, 27])
# horizon sheen: a thin lit band, brighter in the middle
img += (np.exp(-((y - 0.655) / 0.035) ** 2) * np.exp(-((x - 0.52) / 0.42) ** 2))[..., None] * np.array([26, 18, 20])
# brand tint everywhere (keeps the greys from reading cold next to the burgundy UI)
img = img * 0.86 + np.array([75, 23, 36]) * 0.14 * (0.6 + 0.4 * y[..., None])
# studio vignette: edges and corners fall off
v = np.clip(1 - 0.38 * (np.hypot((x - 0.52) / 0.62, (y - 0.45) / 0.75) ** 2.2), 0.45, 1)
img *= v[..., None]
# fine dither so the long gradients don't band (the site adds its own grain overlay on top)
img += np.random.default_rng(3).normal(0, 0.8, img.shape)
Image.fromarray(np.clip(img + 0.5, 0, 255).astype(np.uint8)).save(out, quality=88, optimize=True, progressive=True)
print('wrote', out)
