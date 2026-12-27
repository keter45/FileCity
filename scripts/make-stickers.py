"""Gera public/assets/stickers: cada sprite de 16 px com contorno branco e borda escura (20 px).
Uso: python scripts/make-stickers.py [pasta com .gif novos e arquivo missing.txt com os nomes]"""
import sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent / 'public' / 'assets'
if len(sys.argv) > 1:
    src = Path(sys.argv[1])
    for name in (src / 'missing.txt').read_text().split('\n'):
        name = name.strip()
        gif = src / 'gifs' / (name.lower().replace(' ', '').replace('-', '') + '.gif')
        try:
            Image.open(gif).convert('RGBA').save(ROOT / 'digimon' / f'{name}.png')
        except Exception as e:
            print('sem sprite:', name, type(e).__name__)

def ring(px, size, color, diagonal):
    solid = {(x, y) for x in range(size) for y in range(size) if px[x, y][3] > 40}
    near = [(1, 0), (-1, 0), (0, 1), (0, -1)] + ([(1, 1), (1, -1), (-1, 1), (-1, -1)] if diagonal else [])
    for x, y in solid:
        for dx, dy in near:
            p = (x + dx, y + dy)
            if p not in solid and 0 <= p[0] < size and 0 <= p[1] < size:
                px[p] = color

for kind in ('digimon', 'items'):
    out = ROOT / 'stickers' / kind
    out.mkdir(parents=True, exist_ok=True)
    for f in (ROOT / kind).glob('*.png'):
        im = Image.open(f).convert('RGBA')
        if im.size != (16, 16):
            im.thumbnail((16, 16), Image.NEAREST)
        canvas = Image.new('RGBA', (20, 20))
        canvas.paste(im, ((20 - im.width) // 2, (20 - im.height) // 2))
        px = canvas.load()
        ring(px, 20, (255, 255, 255, 255), True)
        ring(px, 20, (16, 19, 31, 255), False)
        canvas.save(out / f.name, optimize=True)
    print(kind, len(list(out.glob('*.png'))))
