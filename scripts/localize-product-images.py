#!/usr/bin/env python3
"""Localize recorded catalogue photos. Run with Node.js and Pillow installed."""

import argparse
from collections import Counter
from datetime import datetime
from hashlib import sha256
import io
import json
from pathlib import Path
import re
import shutil
import subprocess
import time
from urllib.error import HTTPError, URLError
from urllib.parse import urljoin, urlsplit
from urllib.request import HTTPRedirectHandler, build_opener, __version__ as urllib_version
from urllib.robotparser import RobotFileParser
from zoneinfo import ZoneInfo

from PIL import Image, ImageOps, UnidentifiedImageError


ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / "data/product-image-manifest.json"
USER_AGENT = f"Python-urllib/{urllib_version}"
MAX_BODY = 20 * 1024 * 1024
SCAN = r"""
import { readdirSync, readFileSync } from 'node:fs';
import ts from 'typescript';
const entries = [];
for (const name of readdirSync('app').filter((file) => /\.tsx?$/.test(file))) {
  const file = ts.createSourceFile(name, readFileSync('app/' + name, 'utf8'), ts.ScriptTarget.Latest, true);
  function visit(node) {
    if (ts.isObjectLiteralExpression(node)) {
      const literal = (key) => {
        const prop = node.properties.find((p) => ts.isPropertyAssignment(p) &&
          (ts.isIdentifier(p.name) || ts.isStringLiteral(p.name)) && p.name.text === key);
        return prop && ts.isStringLiteralLike(prop.initializer) ? prop.initializer.text : undefined;
      };
      const url = literal('image');
      if (/^https?:\/\//i.test(url ?? '')) {
        const set = literal('set');
        if (!/^\d+$/.test(set ?? '')) throw new Error('External image without a set in ' + name);
        entries.push([set, url]);
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(file);
}
console.log(JSON.stringify(entries));
"""


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        # The fetcher checks robots.txt and throttles the destination itself.
        return None


class Downloader:
    def __init__(self):
        self.opener = build_opener(NoRedirect())
        self.robots = {}
        self.last_request = {}
        self.delays = {}
        self.stopped = set()
        self.responses = {}

    @staticmethod
    def validate(url):
        parts = urlsplit(url)
        return parts.scheme in ("https", "http") and parts.hostname and not (
            parts.username or parts.password
        )

    def request(self, url):
        host = urlsplit(url).hostname
        delay = self.delays.get(host, 0.5)
        time.sleep(max(0, delay - (time.monotonic() - self.last_request.get(host, 0))))
        try:
            try:
                response = self.opener.open(url, timeout=15)
            except HTTPError as error:
                response = error
            with response:
                code = response.code
                content = response.read(MAX_BODY + 1)
                if len(content) > MAX_BODY:
                    return "too-large", b"", None
                prefix = content[:65536].lower()
                challenge = response.headers.get("cf-mitigated", "").lower() == "challenge" or (
                    (response.headers.get_content_type() == "text/html" or b"<html" in prefix)
                    and re.search(rb"challenge-platform|captcha|verify (?:that )?you are human|"
                                  rb"just a moment|access denied|unusual traffic", prefix)
                )
                if code == 429 or challenge:
                    self.stopped.add(host)
                    return "http-429" if code == 429 else "challenge", b"", None
                return code, content, response.headers.get("Location")
        except (URLError, OSError, ValueError):
            return "request-error", b"", None
        finally:
            self.last_request[host] = time.monotonic()

    def allowed(self, url):
        parts = urlsplit(url)
        origin = f"{parts.scheme}://{parts.netloc}"
        if origin not in self.robots:
            robots_url = origin + "/robots.txt"
            detector = RobotFileParser(robots_url)
            # Follow only same-origin robots redirects and bound the redirect chain.
            for _ in range(6):
                code, content, location = self.request(robots_url)
                target = urljoin(robots_url, location) if location else ""
                if code not in (301, 302, 303, 307, 308) or not target.startswith(origin + "/"):
                    break
                robots_url = target
            if code == 200:
                detector.parse(content.decode("utf-8-sig", errors="replace").splitlines())
                # Honor a larger crawl delay when the host publishes one.
                delay = detector.crawl_delay(USER_AGENT) or 0
                self.delays[parts.hostname] = max(self.delays.get(parts.hostname, 0.5), delay)
            elif code in (404, 410):
                detector.allow_all = True
            else:
                detector.disallow_all = True
            self.robots[origin] = detector
        return self.robots[origin].can_fetch(USER_AGENT, url)

    def get(self, url, redirects=()):
        if not self.validate(url) or len(redirects) > 5 or url in redirects:
            return "invalid-redirect", None
        host = urlsplit(url).hostname
        if url in self.responses:
            return self.responses[url]
        if host in self.stopped:
            return "host-stopped", None
        if not self.allowed(url):
            return ("host-stopped" if host in self.stopped else "robots-disallowed"), None
        code, content, location = self.request(url)
        if code in (301, 302, 303, 307, 308) and location:
            result = self.get(urljoin(url, location), (*redirects, url))
        elif code == 200:
            try:
                with Image.open(io.BytesIO(content)) as original:
                    image = ImageOps.exif_transpose(original)
                    image = image.convert("RGBA" if "A" in image.getbands() or "transparency" in image.info else "RGB")
                image.thumbnail((400, 400), Image.Resampling.LANCZOS)
                buffer = io.BytesIO()
                image.save(buffer, "WEBP", quality=80, method=6)
                result = "downloaded", (buffer.getvalue(), *image.size)
            except (UnidentifiedImageError, Image.DecompressionBombError, OSError, ValueError):
                result = "invalid-image", None
        else:
            result = (f"http-{code}" if isinstance(code, int) else code), None
        self.responses[url] = result
        return result


def save_manifest(entries):
    temporary = MANIFEST.with_suffix(".json.tmp")
    temporary.write_text(json.dumps(list(entries.values()), indent=2) + "\n", encoding="utf-8")
    temporary.replace(MANIFEST)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dry-run", action="store_true", help="List candidates without network or writes")
    args = parser.parse_args()
    pairs = json.loads(subprocess.check_output(
        ["node", "--input-type=module", "-e", SCAN], cwd=ROOT, text=True,
    ))
    pairs = sorted(set(map(tuple, pairs)), key=lambda pair: (urlsplit(pair[1]).hostname, *pair))
    existing = json.loads(MANIFEST.read_text(encoding="utf-8")) if MANIFEST.exists() else []
    entries = {(row["setNumber"], row["sourceUrl"]): row for row in existing}
    saved = {
        row["sourceUrl"]: row for row in existing
        if row["status"] == "downloaded" and (ROOT / "public" / row["localPath"].lstrip("/")).is_file()
    }
    terminal = {"http-403", "http-429", "challenge"}
    paths = {row["localPath"]: key for key, row in entries.items() if row["localPath"]}
    downloader = Downloader()

    if args.dry_run:
        counts = Counter(urlsplit(url).hostname for _, url in pairs)
        print(f"{len(pairs)} set/image pairs and {len({url for _, url in pairs})} unique URLs")
        for host, count in sorted(counts.items()):
            print(f"{host}: {count}")
        for number, url in pairs:
            print(f"{number}\t{entries.get((number, url), {}).get('status', 'pending')}\t{url}")
        return

    (ROOT / "public/product-images").mkdir(parents=True, exist_ok=True)
    try:
        for number, url in pairs:
            key = number, url
            previous = entries.get(key, {})
            if previous.get("status") in terminal:
                continue
            if previous.get("status") == "downloaded" and (ROOT / "public" / previous["localPath"].lstrip("/")).is_file():
                continue

            source = saved.get(url)
            status, result = ("downloaded", None) if source else downloader.get(url)
            row = dict(setNumber=number, sourceUrl=url, localPath=None, width=None,
                       height=None, bytes=None, fetchedDate=None, status=status)
            if status == "downloaded":
                local = f"/product-images/{number}.webp"
                if local in paths and paths[local] != key:
                    suffix = sha256(url.encode()).hexdigest()[:12]
                    local = f"/product-images/{number}-{suffix}.webp"
                output = ROOT / "public" / local.lstrip("/")
                temporary = output.with_suffix(".webp.tmp")
                if source:
                    shutil.copyfile(ROOT / "public" / source["localPath"].lstrip("/"), temporary)
                    for field in ("width", "height", "bytes", "fetchedDate"):
                        row[field] = source[field]
                else:
                    content, width, height = result
                    temporary.write_bytes(content)
                    row.update(width=width, height=height, bytes=len(content),
                               fetchedDate=datetime.now(ZoneInfo("Europe/London")).date().isoformat())
                temporary.replace(output)
                row["localPath"] = local
                paths[local] = key
                saved[url] = row
            entries[key] = row
            if status != "host-stopped":
                save_manifest(entries)
        save_manifest(entries)
    except KeyboardInterrupt:
        save_manifest(entries)
        raise SystemExit(130)
    print(dict(Counter(entries[key]["status"] for key in pairs)))


if __name__ == "__main__":
    main()
