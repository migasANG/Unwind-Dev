# The ponies of the fair's carousel, step 1: one clean pony (his cream one, without the bits of pole in it) in four coats. Then: node tools/art/fair/ride.js
from PIL import Image
import numpy as np, sys
out = sys.argv[1]
a = np.array(Image.open('src/bg/fair-pony-a.webp').convert('RGBA')).astype(float)
yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]
a[(xx > 105) & (xx < 125) & ((yy < 66) | (yy > 127.5)), 3] = 0
r, g, b = a[..., 0], a[..., 1], a[..., 2]
sat = (a[..., :3].max(2) - a[..., :3].min(2)) / np.maximum(a[..., :3].max(2), 1)
saddle = (xx > 78) & (xx < 136) & (yy > 62) & (yy < 102) & (sat > .36)
mane = (xx > 130) & (xx < 193) & (yy < 76) & (sat > .36) & (g > 120)
eye = (xx - 196) ** 2 + (yy - 41) ** 2 < 49
keep = saddle | mane | eye
ref = np.array([254., 230., 205.])
for name, coat, cloth in (('cream', None, None), ('blue', (156, 214, 252), (239, 70, 104)), ('lilac', (214, 190, 250), (64, 178, 200)), ('mint', (168, 232, 204), (255, 140, 60))):
    c = a.copy()
    if coat:
        k = np.clip(c[..., :3] / ref, 0, 1.06) * np.array(coat, float)
        c[..., :3] = np.where(keep[..., None], c[..., :3], k)
        red = np.array([255., 62., 62.]); s = np.clip(c[..., :3].max(2) / 255, 0, 1)[..., None] * np.array(cloth, float)
        c[..., :3] = np.where(saddle[..., None], s, c[..., :3])
    Image.fromarray(np.clip(c, 0, 255).astype('uint8')).save(f'{out}/pony-{name}.png')
