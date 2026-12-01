"""Gera os PNGs do manifesto. Requer Pillow apenas para regenerar os ícones."""
from pathlib import Path
from PIL import Image, ImageDraw

out = Path(__file__).resolve().parents[1] / "public" / "icons"
out.mkdir(parents=True, exist_ok=True)
for size in (192, 512):
    image = Image.new("RGBA", (size, size), "#145c46")
    d = ImageDraw.Draw(image)
    s = size / 512
    def box(values): return tuple(round(v * s) for v in values)
    d.rounded_rectangle(box((36, 36, 476, 476)), radius=round(120*s), fill="#1c7254")
    d.ellipse(box((112, 112, 400, 400)), fill="#d5ebaa")
    d.ellipse(box((175, 175, 337, 337)), fill="#145c46")
    d.polygon([box((256, 175))[:2], box((320, 250))[:2], box((256, 337))[:2], box((192, 250))[:2]], fill="#d5ebaa")
    d.line([box((205, 307))[:2], box((311, 205))[:2]], fill="#145c46", width=round(13*s))
    image.save(out / f"icon-{size}.png")
