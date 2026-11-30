"""Ek gıda görsel rehberlerini (ChatGPT ile üretildi) uygulamaya JPEG olarak kopyalar.

Kaynak: /mnt/project-files/ek-gida/infografik/<ad>.png → assets/images/food-guides/<ad>.jpg
"""
import sys
from pathlib import Path

from PIL import Image

SRC = Path('/mnt/project-files/ek-gida/infografik')
DST = Path(__file__).resolve().parent.parent / 'assets/images/food-guides'

for name in sys.argv[1:]:
    im = Image.open(SRC / f'{name}.png').convert('RGB')
    DST.mkdir(parents=True, exist_ok=True)
    im.save(DST / f'{name}.jpg', quality=88, optimize=True, progressive=True)
    print(name, im.size, (DST / f'{name}.jpg').stat().st_size // 1024, 'KB')
