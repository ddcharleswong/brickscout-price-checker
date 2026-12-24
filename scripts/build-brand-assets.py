#!/usr/bin/env python3
"""Regenerate the ZoeBrick logo assets with Pillow 13."""

from pathlib import Path

from PIL import Image, ImageChops, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"
SOURCE = ROOT / "docs/brand/zoebrick-logo-source.jpg"
RESAMPLE = Image.Resampling.LANCZOS

# Coordinates in the supplied 1280×720 source. The icon crop excludes the arrow.
LOGO_BOX = (172, 223, 1143, 513)
BRICK_BOX = (173, 225, 404, 429)


def clean_white_background(image):
    red, green, blue = image.split()
    darkest = ImageChops.darker(ImageChops.darker(red, green), blue)
    mask = darkest.point([
        round(255 * min(1, max(0, (252 - value) / 18))) for value in range(256)
    ])
    return Image.composite(image, Image.new("RGB", image.size, "white"), mask)


def white_edge(image, radius=4):
    """Make the background transparent, keeping a white edge for dark pages."""
    red, green, blue = image.split()
    darkest = ImageChops.darker(ImageChops.darker(red, green), blue)
    ink = darkest.point([255 if value < 235 else 0 for value in range(256)])
    alpha = ink.filter(ImageFilter.MaxFilter(radius * 2 + 1)).filter(ImageFilter.GaussianBlur(1))
    result = image.convert("RGBA")
    result.putalpha(ImageChops.lighter(alpha, ink))
    return result


def save_png(image, filename):
    image.quantize(colors=192, dither=Image.Dither.NONE).save(
        PUBLIC / filename, optimize=True
    )


def main():
    with Image.open(SOURCE) as source:
        artwork = clean_white_background(source.convert("RGB"))

    logo = artwork.crop(LOGO_BOX)
    white_edge(logo.resize((288, 86), RESAMPLE)).save(
        PUBLIC / "zoebrick-logo.png", optimize=True
    )

    brick = artwork.crop(BRICK_BOX)
    for size in (32, 180, 192, 512):
        inset = round(size * 0.82)
        artwork_size = ImageOps.contain(brick, (inset, inset), RESAMPLE)
        icon = Image.new("RGB", (size, size), "white")
        icon.paste(artwork_size, ((size - artwork_size.width) // 2,
                                  (size - artwork_size.height) // 2))
        name = "apple-touch-icon.png" if size == 180 else f"zoebrick-icon-{size}.png"
        save_png(icon, name)
        if size == 512:
            icon.save(PUBLIC / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])

    og = Image.new("RGB", (1200, 630), "white")
    og.paste(logo.resize((960, 287), RESAMPLE), (120, 171))
    save_png(og, "og-zoebrick.png")


if __name__ == "__main__":
    main()
