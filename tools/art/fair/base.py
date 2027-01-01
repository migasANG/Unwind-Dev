# The carousel without its roof (that turns, and is drawn by src/carousel.js): the column with the ball, its collar and the platform. python3 tools/art/fair/base.py
from PIL import Image
import numpy as np
im = Image.open('src/bg/fair-carousel.webp').convert('RGBA'); a = np.array(im)
yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]
roof = (yy < 246) & ~((yy < 60) & (abs(xx - 347) < 26))
a[roof] = 0
a[(yy >= 246) & (yy < 274) & ((xx < 268) | (xx > 423))] = 0
for y in range(190, 274):                                                      # the collar, going on up under the roof, without the roof's own shadow on it
    k = min(1, max(0, (y - 236) / 38)); a[y, 268:424] = (112 - 26 * (1 - k), 48 - 14 * (1 - k), 62 - 12 * (1 - k), 255)
a[272:274, 268:424, :3] = (78, 30, 44)
ball = yy < 60; purple = ball & (a[..., 2].astype(int) > a[..., 0].astype(int) - 20); a[purple, 3] = 0
# The platform: clean corners, and no feet of poles that are no longer there.
mid = a[:, 250].copy(); plat = (yy >= 489)
W = (38, 647); H = (492, 560); R = 15
x0, x1 = W; y0, y1 = H
cx = np.clip(xx, x0 + R, x1 - R); cy = np.clip(yy, y0 + R * .5, y1 - R)
d = np.hypot(xx - cx, (yy - cy) * np.where(yy < y0 + R, 1.6, 1)); al = np.clip(R + .5 - d, 0, 1) * ((yy >= y0) & (yy <= y1)) 
for y in range(489, a.shape[0]):
    c = a[min(max(y, 494), 556), 200].astype(float)
    a[y, :, :3] = c[:3]; a[y, :, 3] = (al[y] * 255)
col = np.array(im); inner = (yy >= 489) & (yy < 498) & (xx >= 294) & (xx <= 402); a[inner] = col[inner]
Image.fromarray(a).save('/tmp/v/fr/base.png')
