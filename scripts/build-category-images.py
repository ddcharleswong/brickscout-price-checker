#!/usr/bin/env python3
"""Build category thumbnails and their audit notes from checked-in set photos."""

import io
import json
import re
import subprocess
import unicodedata
from collections import Counter
from pathlib import Path

from PIL import Image, ImageOps


ROOT = Path(__file__).resolve().parents[1]
MAX_BYTES = 30_000
REPRESENTATIVES = {"Art": "31218"}
QUERY = """
import { loadCatalogueData } from './scripts/catalogue-assets.mjs';
const [{ products }, { f1MatchedTerm }] = await Promise.all([
  loadCatalogueData(),
  loadCatalogueData('app/catalogue-categories.ts'),
]);
console.log(JSON.stringify(products.map(({ set, name, theme, pieces }) =>
  ({ set, name, theme, pieces, term: f1MatchedTerm(name) }))));
"""


def slugify(name):
    name = unicodedata.normalize("NFKD", name).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")


def thumbnail(source, destination):
    with Image.open(source) as original:
        image = ImageOps.exif_transpose(original).convert("RGB")
    image.thumbnail((320, 200), Image.Resampling.LANCZOS)
    while True:
        for quality in (82, 74, 65, 55):
            output = io.BytesIO()
            image.save(output, "WEBP", quality=quality, method=6)
            if output.tell() <= MAX_BYTES:
                destination.write_bytes(output.getvalue())
                return image.size
        image.thumbnail((max(1, image.width * 4 // 5), max(1, image.height * 4 // 5)))


def main():
    products = json.loads(subprocess.check_output(
        ["node", "--input-type=module", "-e", QUERY], cwd=ROOT, text=True,
    ))
    themes = ["All themes", *sorted({p["theme"] for p in products}), "F1"]
    slugs = Counter(map(slugify, themes))
    source = ROOT / "public/product-images"
    output = ROOT / "public/category-images"
    output.mkdir(exist_ok=True)
    images = {}
    counts = {}
    for theme in themes:
        members = [
            p for p in products
            if theme == "All themes" or (p.get("term") if theme == "F1" else p["theme"] == theme)
        ]
        counts[theme] = len(members)
        product = max(
            (p for p in members if (source / f"{p['set']}.jpg").is_file()
             and p["set"] == REPRESENTATIVES.get(theme, p["set"])),
            key=lambda p: (p["pieces"] or 0, int(p["set"])),
        )
        number = product["set"]
        slug = slugify(theme)
        if slugs[slug] > 1:
            # Preserve distinct catalogue labels that normalize to the same slug.
            slug += "-" + number
        filename = f"{slug}.webp"
        width, height = thumbnail(source / f"{number}.jpg", output / filename)
        images[theme] = {
            "path": f"/category-images/{filename}",
            "set": number,
            "name": product["name"],
            "width": width,
            "height": height,
        }
    (ROOT / "data/category-images.json").write_text(
        json.dumps(images, ensure_ascii=False, indent=2) + "\n", encoding="utf-8",
    )

    lines = [
        "# F1 category sets, 21 November 2026", "",
        "The filter uses the recorded product names. It matches an explicit F1 or Formula 1/One reference,",
        "plus exact team and model terms for F1 cars, a pit stop and team helmets.",
        "The McLaren F1 LM is a road car and Formula E is a separate series.",
        "", "| Set | Recorded product name | Matched term |", "| --- | --- | --- |",
    ]
    for p in sorted(products, key=lambda product: int(product["set"])):
        if p.get("term"):
            lines.append(f"| {p['set']} | {p['name']} | {p['term']} |")
    lines.extend([
        "", "## Category images", "",
        "Each tile uses the existing local JPG with the highest recorded piece count in its category.",
        "For ties or missing piece counts, the generator uses the highest set number.",
        "Art uses set 31218 to keep the tile caption free of personal names.",
        "", "| Category | Sets | Image set | Recorded product name |", "| --- | ---: | --- | --- |",
    ])
    for theme, image in images.items():
        lines.append(f"| {theme} | {counts[theme]} | {image['set']} | {image['name']} |")
    (ROOT / "docs/f1-category-sets-2026-11-21.md").write_text("\n".join(lines) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
