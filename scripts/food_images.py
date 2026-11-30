"""Ek gıda besin simgelerini (ChatGPT ile üretildi, mavi zemin silindi) uygulamaya alır.

Kaynak: /mnt/project-files/ek-gida/gorseller/besin/*.png (256 px, şeffaf).
Çıktı: assets/images/food/<id>.png (192 px) ve src/content/food/images.ts.
Kullanım: python3 scripts/food_images.py <kaynak klasör>
"""
import os
import sys

from PIL import Image

src = sys.argv[1]
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out_dir = os.path.join(root, 'assets/images/food')
os.makedirs(out_dir, exist_ok=True)
ids = sorted(f[:-4] for f in os.listdir(src) if f.endswith('.png') and not f.startswith('_'))
for i in ids:
    im = Image.open(os.path.join(src, i + '.png')).convert('RGBA').resize((192, 192), Image.LANCZOS)
    im.save(os.path.join(out_dir, i + '.png'), optimize=True)
lines = [
    '/* Bu dosya scripts/food_images.py ile üretilir; elle düzenleme. */',
    '',
    '/** Besin simgeleri (ChatGPT ile üretildi). Yumurta sarısı yumurta simgesini kullanır. */',
    'export const FOOD_IMAGES: Record<string, number> = {',
]
for i in ids:
    lines.append(f"  '{i}': require('../../../assets/images/food/{i}.png'),")
lines.append('};')
lines.append('')
open(os.path.join(root, 'src/content/food/images.ts'), 'w').write('\n'.join(lines))
print(len(ids), 'simge')
