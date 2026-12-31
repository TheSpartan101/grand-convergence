import sys, glob
from PIL import Image
kind, ids, out = sys.argv[1], sys.argv[2].split(','), sys.argv[3]
cols = int(sys.argv[4]) if len(sys.argv) > 4 else 6; W = int(sys.argv[5]) if len(sys.argv) > 5 else 250
ims = [Image.open(f'assets/{kind}/{i}.webp') for i in ids]; h = int(W * ims[0].height / ims[0].width)
S = Image.new('RGB', (cols * W, -(-len(ims) // cols) * h))
for k, im in enumerate(ims): S.paste(im.resize((W, h)), (k % cols * W, k // cols * h))
S.save(out, quality=88)
