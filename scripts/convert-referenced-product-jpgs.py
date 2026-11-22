#!/usr/bin/env python3
"""Convert only committed JPEGs referenced by the static set catalogue."""

import hashlib
import json
from pathlib import Path
import subprocess

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
QUERY = """
import { loadCatalogueData } from './scripts/catalogue-assets.mjs';
const { fullCatalogue } = await loadCatalogueData('app/catalogue-bootstrap.ts');
console.log(JSON.stringify(fullCatalogue().products.map(({ set, image }) => [set, image])));
"""


def git_files(*args):
    output = subprocess.check_output(["git", "ls-files", "-z", *args], cwd=ROOT, text=True)
    return set(output.strip("\0").split("\0"))


def main():
    manifest = ROOT / "data/product-image-jpg-conversions.json"
    previous = json.loads(manifest.read_text()) if manifest.exists() else {}
    originals = {webp: jpg for jpg, webp in previous.items()}
    tracked = git_files("--", "public/product-images/*.jpg")
    products = json.loads(subprocess.check_output(
        ["node", "--input-type=module", "-e", QUERY], cwd=ROOT, text=True,
    ))
    sources = set()
    for number, image in products:
        source = originals.get(image, image) or f"/product-images/{number}.jpg"
        if f"public{source}" in tracked:
            sources.add(source)

    converted = {}
    for source in sorted(sources):
        jpg = ROOT / f"public{source}"
        suffix = hashlib.sha256(b"catalogue-jpg:" + jpg.read_bytes()).hexdigest()[:12]
        target = f"{source[:-4]}-{suffix}.webp"
        output = ROOT / f"public{target}"
        temporary = output.with_suffix(".webp.tmp")
        with Image.open(jpg) as original:
            image = ImageOps.exif_transpose(original).convert("RGB")
        image.thumbnail((400, 400), Image.Resampling.LANCZOS)
        image.save(temporary, "WEBP", quality=80, method=6)
        temporary.replace(output)
        converted[source] = target

    temporary = manifest.with_suffix(".json.tmp")
    temporary.write_text(json.dumps(converted, indent=2) + "\n", encoding="utf-8")
    temporary.replace(manifest)
    print(f"Converted {len(converted)} referenced JPEGs")


if __name__ == "__main__":
    main()
