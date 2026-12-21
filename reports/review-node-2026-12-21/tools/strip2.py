# python3 strip2.py <out.png> "<title>" <dir> <name> <x,y,w,h> "<row label>" [<name> <x,y,w,h> "<row label>" ...]
# Like the skill's strip.py, for the report: each recording's frames (at most 6, first and last kept) in rows that fit
# about 1900 pixels, each tile 1.25 times its size with its time after the press written above it ("before the press"
# for the frame before). PICK="<recording>:0,2,5;..." chooses the frames. MARK="<recording>:<from tile>:x,y,w,h:words;..." outlines a place (crop points) on those tiles.
import sys, json, glob, os, textwrap
from PIL import Image, ImageDraw, ImageFont
out, title, D = sys.argv[1], sys.argv[2], sys.argv[3].rstrip('/') + '/'
groups = [sys.argv[i:i + 3] for i in range(4, len(sys.argv), 3)]
B = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
F, f, ft = ImageFont.truetype(B, 34), ImageFont.truetype(B, 24), ImageFont.truetype(B, 24)
K = float(os.environ.get('KSCALE', 1.25)); RED = (200, 40, 40)
marks = {}
for spec in filter(None, os.environ.get('MARK', '').split(';')):
    n, frm, box, words = spec.split(':', 3); marks.setdefault(n, []).append((frm, [float(v) for v in box.split(',')], words))
rows = []
for name, box, label in groups:
    x, y, w, h = [int(v) for v in box.split(',')]
    meta = json.load(open(D + name + '.json')); files = sorted(glob.glob(D + name + '-[0-9][0-9][0-9].jpg'))
    pick = list(range(len(files)))
    want = dict(e.split(':', 1) for e in filter(None, os.environ.get('PICK', '').split(';')))
    if name in want: pick = [int(v) for v in want[name].split(',')]
    elif len(pick) > 6: pick = sorted(set([0, len(files) - 1] + [round(i * (len(files) - 1) / 5) for i in range(6)]))[:6]
    tiles = []
    for j, i in enumerate(pick):
        im = Image.open(files[i]).convert('RGB'); sx = im.width / 1280
        t = im.crop((int(x * sx), int(y * sx), int((x + w) * sx), int((y + h) * sx))).resize((int(w * K), int(h * K)), Image.LANCZOS)
        d = ImageDraw.Draw(t)
        for frm, (mx, my, mw, mh), words in marks.get(name, []):
            if (frm.startswith('=') and j == int(frm[1:])) or (not frm.startswith('=') and j >= int(frm)):
                d.rounded_rectangle([mx * K - 6, my * K - 4, (mx + mw) * K + 6, (my + mh) * K + 4], radius=12, outline=RED, width=4)
                if words:
                    tx = (mx + mw) * K + 16; d.rounded_rectangle([tx - 6, my * K, tx + d.textlength(words, font=ft) + 6, my * K + 32], radius=8, fill='white'); d.text((tx, my * K + 3), words, fill=RED, font=ft)
        ms = meta['times'][i]
        EV = os.environ.get('EVENT', 'the press'); tiles.append((f'before {EV}' if ms < 0 else f'{ms} ms after {EV}', t))
    rows.append((label, tiles))
tw = max(t[0][1].width for _, t in rows); th = max(t[0][1].height for _, t in rows)
cols = max(1, min(max(len(t) for _, t in rows), 1900 // (tw + 14)))
nrows = lambda t: (len(t) + cols - 1) // cols
W = max(40 + cols * (tw + 14), 900)
tl = textwrap.wrap(title, width=max(30, int(W / 21)))
rowlabel = lambda s: textwrap.wrap(s, width=max(30, int(W / 15)))
H = 30 + 44 * len(tl) + sum(36 * len(rowlabel(l)) + 14 + nrows(t) * (th + 50) + 20 for l, t in rows)
sheet = Image.new('RGB', (W, H), 'white'); d = ImageDraw.Draw(sheet)
yy = 18
for line in tl: d.text((20, yy), line, fill='black', font=F); yy += 44
yy += 6
for label, tiles in rows:
    for line in rowlabel(label): d.text((20, yy), line, fill=(60, 60, 60), font=f); yy += 36
    yy += 8
    for k, (txt, t) in enumerate(tiles):
        xx = 20 + (k % cols) * (tw + 14); y2 = yy + (k // cols) * (th + 50)
        d.text((xx, y2), txt, fill=RED, font=ft)
        sheet.paste(t, (xx, y2 + 36)); d.rectangle([xx - 2, y2 + 34, xx + t.width + 1, y2 + 36 + t.height + 1], outline=(150, 150, 150), width=2)
    yy += nrows(tiles) * (th + 50) + 20
sheet.save(out); print(out, sheet.size, [len(t) for _, t in rows])
