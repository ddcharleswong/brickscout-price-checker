#!/usr/bin/env python3
"""Convert repository JPGs for catalogue images disallowed by robots.txt."""

import hashlib
import json
from pathlib import Path
import re
import subprocess

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
QUERY = """
import { loadCatalogueData } from './scripts/catalogue-assets.mjs';
const { products } = await loadCatalogueData();
console.log(JSON.stringify(products.map(({ set, image }) => [set, image])));
"""


def main():
    remote_rows = json.loads((ROOT / "data/product-image-manifest.json").read_text())
    blocked = {
        (row["setNumber"], row["sourceUrl"]) for row in remote_rows
        if row["status"] == "robots-disallowed"
    }
    reserved = {row["localPath"] for row in remote_rows if row["localPath"]}
    primaries = json.loads(subprocess.check_output(
        ["node", "--input-type=module", "-e", QUERY], cwd=ROOT, text=True,
    ))
    converted = []
    for number, url in primaries:
        if (number, url) not in blocked or not re.fullmatch(r"\d+", number):
            continue

        source = f"/product-images/{number}.jpg"
        jpg = ROOT / "public" / source.lstrip("/")
        if not jpg.is_file():
            continue

        # Keep these conversions distinct from downloads for the same set.
        suffix = hashlib.sha256(f"repo-jpg:{url}".encode()).hexdigest()[:12]
        local = f"/product-images/{number}-{suffix}.webp"
        if local in reserved:
            raise ValueError(f"Local output collides with a downloaded asset: {local}")
        output = ROOT / "public" / local.lstrip("/")
        temporary = output.with_suffix(".webp.tmp")
        with Image.open(jpg) as original:
            image = ImageOps.exif_transpose(original).convert("RGB")
        image.thumbnail((400, 400), Image.Resampling.LANCZOS)
        image.save(temporary, "WEBP", quality=80, method=6)
        temporary.replace(output)
        converted.append({
            "setNumber": number,
            "sourceUrl": url,
            "externalStatus": "robots-disallowed",
            "sourceLocalPath": source,
            "localPath": local,
            "status": "local-jpg",
            "width": image.width,
            "height": image.height,
            "bytes": output.stat().st_size,
        })

    manifest = ROOT / "data/product-image-local-sources.json"
    temporary = manifest.with_suffix(".json.tmp")
    temporary.write_text(json.dumps(converted, indent=2) + "\n", encoding="utf-8")
    temporary.replace(manifest)
    print(f"Converted {len(converted)} JPGs ({sum(row['bytes'] for row in converted):,} bytes)")


if __name__ == "__main__":
    main()
