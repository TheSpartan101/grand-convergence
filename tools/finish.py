"""Print finish: paper grain, ink mottling, soft bloom and a vignette, so flat vector plates read as printed plates."""
import json, sys, os
import numpy as np
from PIL import Image, ImageFilter
from concurrent.futures import ProcessPoolExecutor
root = sys.argv[1]

def finish(job):
    kind, name = job
    im = Image.open(f'{root}.cache/{kind}/{name}.png').convert('RGB')
    w, h = im.size
    rng = np.random.default_rng(sum(map(ord, name)) * 97)
    a = np.asarray(im).astype(np.float32) / 255
    blur = np.asarray(im.filter(ImageFilter.GaussianBlur(9))).astype(np.float32) / 255
    glow = np.clip(blur - 0.62, 0, 1) * 0.55                       # bloom from bright areas only
    a = 1 - (1 - a) * (1 - glow)
    fine = rng.normal(0, 1, (h, w))
    coarse = np.asarray(Image.fromarray((rng.random((h // 5 + 1, w // 5 + 1)) * 255).astype('uint8')).resize((w, h), Image.BICUBIC)).astype(np.float32) / 255 - 0.5
    fibre = np.asarray(Image.fromarray((rng.random((h, w // 14 + 1)) * 255).astype('uint8')).resize((w, h), Image.BICUBIC)).astype(np.float32) / 255 - 0.5
    lum = a.mean(axis=2)
    amp = 0.022 + 0.05 * (1 - np.abs(lum - 0.45) * 1.6).clip(0, 1)
    a += (fine * amp * 0.5 + coarse * 0.04 + fibre * 0.015)[..., None]
    y, x = np.mgrid[0:h, 0:w]
    d = np.sqrt(((x / w - 0.5) * 1.15) ** 2 + ((y / h - 0.47)) ** 2)
    a *= (1 - np.clip(d - 0.4, 0, 1) * 0.8)[..., None]
    out = Image.fromarray((a.clip(0, 1) * 255).astype('uint8'))
    os.makedirs(f'{root}assets/{kind}', exist_ok=True)
    out.save(f'{root}assets/{kind}/{name}.webp', quality=74, method=6)

if __name__ == '__main__':
    with ProcessPoolExecutor() as ex:
        list(ex.map(finish, json.load(open(root + '.cache/list.json'))))
