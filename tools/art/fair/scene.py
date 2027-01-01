# The fair's background without what was left of the old carousel behind the turning one: a piece of its roof, the feet of its poles and of its column.
import cv2, numpy as np
from PIL import Image
im = np.array(Image.open('/home/claude/old-bg/b66-scene-3.webp').convert('RGB')); X = 3160   # the left edge of the part looked at
k = np.zeros(im.shape[:2], 'uint8')
cv2.fillPoly(k, [np.array([[X + 594, 638], [X + 614, 640], [X + 750, 704], [X + 752, 740], [X + 722, 760], [X + 594, 742]])], 255)
out = cv2.inpaint(im, k, 5, cv2.INPAINT_TELEA); soft = cv2.GaussianBlur(out, (0, 0), 7); m = cv2.GaussianBlur((cv2.erode(k, np.ones((9, 9))) / 255.).astype('float32'), (0, 0), 3)[..., None]
out = (out * (1 - m) + soft * m).astype('uint8')
for a, b, s in ((200, 226, 240), (586, 610, 560), (348, 480, 250)):
    for y in range(984, 1000): out[y, X + a:X + b] = im[y, X + s]
# The top edge had a dark line, seen on phones, where more sky lies above it: the first rows become the sky above.
sky = np.array([32, 34, 130.]); fine = out[5:45].mean(0)
for y in range(0, 60): w = max(0, 1 - y / 60); out[y] = np.clip(np.where(y < 4, cv2.GaussianBlur(out[6:7].astype('float32'), (0, 0), 4)[0], out[y]) * (1 - w) + sky * w + np.random.default_rng(y).normal(0, .6, (out.shape[1], 1)), 0, 255)
Image.fromarray(out).save('/tmp/v/fr/scene.png'); Image.fromarray(out[560:1120, X:]).save('/tmp/v/o.png')
