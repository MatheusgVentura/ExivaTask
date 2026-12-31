"""Gera os ícones do app a partir de design/logo.jpg. Precisa do Pillow (pip install pillow).

Uso: npm run icons
"""

from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "icons"
BACKGROUND = (35, 35, 34)


def cut_shield(logo):
    """Tira o fundo escuro em volta do escudo, partindo dos cantos."""
    mark = (255, 0, 255)
    smooth = logo.filter(ImageFilter.MedianFilter(5))
    w, h = smooth.size
    for corner in ((0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)):
        ImageDraw.floodfill(smooth, corner, mark, thresh=36)
    difference = ImageChops.difference(smooth, Image.new("RGB", smooth.size, mark)).convert("L")
    mask = difference.point(lambda v: 255 if v else 0)
    # O lado direito se mistura com a sombra. O escudo é simétrico: espelha o contorno esquerdo.
    left = mask.crop((0, 0, w // 2, h))
    mask.paste(ImageOps.mirror(left), (w - w // 2, 0))
    # Fecha falhas e tira o serrilhado da borda.
    mask = mask.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.MinFilter(13)).filter(ImageFilter.GaussianBlur(1.5))
    shield = logo.convert("RGBA")
    shield.putalpha(mask)
    return shield.crop(mask.point(lambda v: 255 if v > 128 else 0).getbbox())


def icon(shield, size, height, background=None):
    """Escudo centralizado, ocupando `height` da altura do ícone."""
    h = round(size * height)
    w = round(shield.width * h / shield.height)
    canvas = Image.new("RGBA", (size, size), (*background, 255) if background else (0, 0, 0, 0))
    canvas.alpha_composite(shield.resize((w, h), Image.LANCZOS), ((size - w) // 2, (size - h) // 2))
    return canvas.convert("RGB") if background else canvas


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    shield = cut_shield(Image.open(ROOT / "design" / "logo.jpg").convert("RGB"))
    for name, size, height, background in [
        ("favicon-32", 32, 1, None),
        ("logo-64", 64, 1, None),
        ("icon-192", 192, 0.96, None),
        ("icon-512", 512, 0.96, None),
        # O sistema corta as bordas destes dois, então o escudo fica menor.
        ("maskable-512", 512, 0.72, BACKGROUND),
        ("apple-touch-180", 180, 0.82, BACKGROUND),
    ]:
        icon(shield, size, height, background).save(OUT / f"{name}.png", optimize=True)
    print("Ícones gravados em public/icons")


if __name__ == "__main__":
    main()
