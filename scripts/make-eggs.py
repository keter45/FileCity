"""Desenha os 4 ovos do começo do jogo (16 px). Depois rode make-stickers.py, que põe os contornos.
Uso: python scripts/make-eggs.py"""
from pathlib import Path
from PIL import Image

OUT = Path(__file__).resolve().parent.parent / 'public' / 'assets' / 'digimon'
# Largura de cada linha do ovo, de cima para baixo.
WIDTHS = [4, 6, 8, 10, 10, 12, 12, 14, 14, 14, 14, 14, 12, 10, 8, 4]
SPOTS = {'green': [(6, 3), (11, 5), (4, 8), (10, 11)], 'pink': [(9, 2), (5, 6), (12, 8), (7, 12)]}
COLORS = {'green': (47, 158, 68), 'blue': (47, 127, 214), 'orange': (239, 138, 23), 'pink': (230, 106, 168)}
inside = lambda x, y: 0 <= y < 16 and 8 - WIDTHS[y] // 2 <= x < 8 + WIDTHS[y] // 2

def marked(egg, x, y):
    if egg == 'orange': return y in (3, 4, 9, 10)
    if egg == 'blue': return y - (0 if x % 4 < 2 else 1) in (7, 8)
    return any(abs(x - a) + abs(y - b) <= 1 or (x - a, y - b) == (1, 1) for a, b in SPOTS[egg])

for egg, color in COLORS.items():
    im = Image.new('RGBA', (16, 16))
    for y in range(16):
        for x in range(16):
            if inside(x, y):
                shade = not (inside(x + 1, y) and inside(x, y + 1) and inside(x + 2, y + 1))
                im.putpixel((x, y), (color if marked(egg, x, y) else (207, 214, 221) if shade else (255, 253, 246)) + (255,))
    im.save(OUT / f'egg-{egg}.png', optimize=True)
