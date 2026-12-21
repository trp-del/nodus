# One picture with a title, a line of words above it and outlines, for a finding with nothing to propose in the picture.
# python3 single.py --title T --label L --pic P --crop x,y,w,h --out O [--mark x,y,w,h ...]   (page points; picture at 2x)
import argparse
from PIL import Image, ImageDraw, ImageFont
BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; RED = (200, 30, 30)
ap = argparse.ArgumentParser(); [ap.add_argument(x) for x in ('--title', '--label', '--pic', '--crop', '--out')]; ap.add_argument('--mark', action='append', default=[])
a = ap.parse_args(); k = 2
cx, cy, cw, ch = map(float, a.crop.split(',')); im = Image.open(a.pic).crop((int(cx * k), int(cy * k), int((cx + cw) * k), int((cy + ch) * k)))
F, f = ImageFont.truetype(BOLD, 40), ImageFont.truetype(BOLD, 30)
W, H = im.width + 40, 85 + 46 + im.height + 30
out = Image.new('RGB', (W, H), 'white'); d = ImageDraw.Draw(out)
d.text((20, 14), a.title, fill='black', font=F); d.text((20, 85), a.label, fill=RED, font=f)
y = 131; out.paste(im, (20, y)); d.rectangle([18, y - 2, 21 + im.width, y + im.height + 1], outline=(120, 120, 120), width=3)
for m in a.mark:
    x, yy, w, h = map(float, m.split(',')); x0, y0 = 20 + (x - cx) * k, y + (yy - cy) * k
    d.rounded_rectangle([x0, y0, x0 + w * k, y0 + h * k], radius=18, outline=RED, width=5)
out.save(a.out); print(a.out, out.size)
